/**
 * Construye el dataset de alimentos de FitApp a partir de CIQUAL y USDA.
 *
 *   npx tsx scripts/foods/build.ts --ciqual <dir XML CIQUAL> --usda-sr <dir CSV SR Legacy> [--usda-fnd <dir CSV Foundation>]
 *
 * Salidas:
 * - public/data/foods-v1.json         dataset para la app (solo la lista curada, en español)
 * - data/foods/mapping.lock.json      qué alimento de cada fuente se ha elegido (para revisar)
 * - data/foods/conflicts.json         discrepancias entre fuentes, con su estado
 * - data/foods/conflicts-report.md    informe legible para que Pedro decida
 *
 * Reglas de fusión:
 * 1. Fuente principal: CIQUAL (alimentos europeos). Si CIQUAL no tiene el nutriente, se usa USDA y se anota.
 * 2. Si ambas lo tienen y difieren de forma significativa (ver conflicts.ts), se crea una discrepancia.
 *    Si Pedro ya la decidió en data/foods/decisions.json, se aplica; si no, se usa CIQUAL y queda pendiente.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORE_FOODS, type CoreFood } from './core-foods';
import { readCiqual } from './ciqual';
import { readUsda, round, type SourceFood } from './usda';
import { findConflicts, resolveValue } from '../../src/domain/nutrition/conflicts';
import { efsaTargets } from '../../src/domain/nutrition/efsa';
import { NUTRIENT_BY_ID, TRACKED_FOR_COMPLETENESS } from '../../src/domain/nutrition/nutrients';
import { buildSearchText, normalizeText } from '../../src/domain/nutrition/search';
import type { DataSource, Food, NutrientId, NutrientValue, SourceConflict } from '../../src/domain/nutrition/types';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DATASET = join(ROOT, 'public', 'data', 'foods-v1.json');
const LOCK = join(ROOT, 'data', 'foods', 'mapping.lock.json');
const CONFLICTS = join(ROOT, 'data', 'foods', 'conflicts.json');
const REPORT = join(ROOT, 'data', 'foods', 'conflicts-report.md');
const DECISIONS = join(ROOT, 'data', 'foods', 'decisions.json');

const TODAY = new Date().toISOString().slice(0, 10);

export const SOURCES: DataSource[] = [
  {
    id: 'ciqual-2020',
    name: 'ANSES-CIQUAL, Table de composition nutritionnelle des aliments',
    version: '2020-07-07',
    license: 'Licence Ouverte / Open Licence (Etalab) 2.0',
    url: 'https://ciqual.anses.fr/',
    importedAt: TODAY,
  },
  {
    id: 'usda-sr-legacy-2018-04',
    name: 'USDA FoodData Central, SR Legacy',
    version: '2018-04',
    license: 'Dominio público (CC0 1.0)',
    url: 'https://fdc.nal.usda.gov/',
    importedAt: TODAY,
  },
  {
    id: 'usda-foundation-2026-10',
    name: 'USDA FoodData Central, Foundation Foods',
    version: '2026-10-29',
    license: 'Dominio público (CC0 1.0)',
    url: 'https://fdc.nal.usda.gov/',
    importedAt: TODAY,
  },
];

type Lock = Record<string, { ciqual?: { id: string; name: string }; usda?: { id: string; name: string; sourceId: string } }>;

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function readJson<T>(p: string, fallback: T): T {
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : fallback;
}

/** Mejor coincidencia: todas las palabras clave presentes, ninguna excluida; gana el nombre más corto. */
export function bestMatch(foods: Iterable<SourceFood>, keys: string[] = [], not: string[] = []): SourceFood | undefined {
  if (!keys.length) return undefined;
  const k = keys.map(normalizeText);
  const n = not.map(normalizeText);
  let best: SourceFood | undefined;
  let bestScore = -Infinity;
  for (const f of foods) {
    const name = normalizeText(f.name);
    if (!k.every((x) => name.includes(x)) || n.some((x) => name.includes(x))) continue;
    const score = -name.length + Object.keys(f.nutrients).length * 0.5;
    if (score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  return best;
}

function toFood(core: CoreFood, primary: SourceFood | undefined, secondary: SourceFood | undefined): Food {
  const nutrients: Food['nutrients'] = {};
  const base = primary ?? secondary!;
  for (const [id, v] of Object.entries(base.nutrients) as [NutrientId, { v: number | null }][]) nutrients[id] = { ...v };
  if (primary && secondary) {
    for (const [id, v] of Object.entries(secondary.nutrients) as [NutrientId, NutrientValue][]) {
      if (nutrients[id]?.v == null && v.v != null) nutrients[id] = { ...v, src: secondary.sourceId };
    }
  }
  const known = TRACKED_FOR_COMPLETENESS.filter((id) => nutrients[id]?.v != null).length;
  const portions = (core.portions ?? []).map(([name, grams]) => ({ name, grams, source: 'FitApp (medida casera estimada)' }));
  return {
    id: `fa:${core.key}`,
    name: core.name,
    originalName: base.name,
    synonyms: core.synonyms,
    searchText: buildSearchText(core.name, core.synonyms),
    category: core.category,
    tags: core.tags,
    state: core.state,
    base: core.base ?? '100g',
    densityGPerMl: core.densityGPerMl,
    sourceId: base.sourceId,
    sourceFoodId: base.sourceFoodId,
    origin: 'catalog',
    nutrients,
    portions,
    completeness: round(known / TRACKED_FOR_COMPLETENESS.length),
  };
}

function sourceAsFood(s: SourceFood, core: CoreFood): Food {
  return { ...toFood(core, s, undefined), id: `${s.sourceId}:${s.sourceFoodId}`, sourceId: s.sourceId };
}

export function main() {
  const ciqDir = arg('--ciqual');
  const srDir = arg('--usda-sr');
  const fndDir = arg('--usda-fnd');
  if (!ciqDir || !srDir) {
    console.error('Uso: tsx scripts/foods/build.ts --ciqual <dir> --usda-sr <dir> [--usda-fnd <dir>]');
    process.exit(1);
  }
  const { foods: ciq, missing } = readCiqual(ciqDir, 'ciqual-2020');
  if (missing.length) console.warn('CIQUAL: nutrientes no encontrados:', missing.join(', '));
  const usda = new Map<string, SourceFood>([...readUsda(srDir, 'usda-sr-legacy-2018-04')]);
  if (fndDir) for (const [k, v] of readUsda(fndDir, 'usda-foundation-2026-10')) usda.set(k, v);
  console.log(`CIQUAL: ${ciq.size} alimentos. USDA: ${usda.size} alimentos.`);

  const lock = readJson<Lock>(LOCK, {});
  const decisions = readJson<Record<string, SourceConflict['decision'] & { note?: string }>>(DECISIONS, {});
  const targets = efsaTargets({ sex: 'female', birthDate: '1990-01-01', heightCm: 165, weightKg: 60, activity: 'moderate' });
  const out: Food[] = [];
  const conflicts: SourceConflict[] = [];
  const unmatched: string[] = [];

  for (const core of CORE_FOODS) {
    const l = lock[core.key] ?? {};
    const c = l.ciqual ? ciq.get(l.ciqual.id) : bestMatch(ciq.values(), core.ciqual);
    const u = l.usda ? usda.get(l.usda.id) : bestMatch(usda.values(), core.usda, core.not);
    if (!c && !u) {
      unmatched.push(core.key);
      continue;
    }
    lock[core.key] = {
      ...(c ? { ciqual: { id: c.sourceFoodId, name: c.name } } : {}),
      ...(u ? { usda: { id: u.sourceFoodId, name: u.name, sourceId: u.sourceId } } : {}),
    };
    const food = toFood(core, c, u);
    if (c && u) {
      for (const cf of findConflicts([[sourceAsFood(c, core), sourceAsFood(u, core)]], { referenceTargets: targets })) {
        const key = `${core.key}|${cf.nutrientId}`;
        const decision = decisions[key];
        const conflict: SourceConflict = { ...cf, key, foodIds: [food.id], status: decision ? 'resolved' : 'pending', decision, note: decision?.note };
        conflicts.push(conflict);
        const resolved = resolveValue(conflict);
        if (resolved !== undefined) food.nutrients[cf.nutrientId] = { v: round(resolved), q: 'calculated', src: 'decision' };
      }
    }
    out.push(food);
  }

  mkdirSync(dirname(OUT_DATASET), { recursive: true });
  mkdirSync(dirname(LOCK), { recursive: true });
  const pendingKeys = new Set(conflicts.filter((c) => c.status === 'pending').map((c) => c.key));
  writeFileSync(
    OUT_DATASET,
    JSON.stringify({ version: 1, generatedAt: TODAY, sources: SOURCES, pendingConflicts: [...pendingKeys], foods: out }) + '\n',
  );
  writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n');
  writeFileSync(CONFLICTS, JSON.stringify(conflicts, null, 2) + '\n');
  writeFileSync(REPORT, report(conflicts, out, lock));
  console.log(`Alimentos: ${out.length}. Sin coincidencia: ${unmatched.join(', ') || 'ninguno'}.`);
  console.log(`Discrepancias: ${conflicts.length} (${pendingKeys.size} pendientes).`);
}

function report(conflicts: SourceConflict[], foods: Food[], lock: Lock): string {
  const byId = new Map(foods.map((f) => [f.id, f]));
  const pending = conflicts.filter((c) => c.status === 'pending').sort((a, b) => b.relativeDiff - a.relativeDiff);
  const lines = [
    '# Discrepancias entre CIQUAL y USDA',
    '',
    `Generado el ${TODAY}. Se marca una discrepancia cuando el mismo nutriente difiere más de un 25 % entre fuentes`,
    'y el valor es relevante (al menos un 5 % del objetivo diario en 100 g). Mientras no se decida, la app usa CIQUAL.',
    '',
    'Para decidir, añade una entrada en `data/foods/decisions.json` con la clave de la tabla, por ejemplo:',
    '`"lentejas-cocidas|iron": { "sourceId": "usda-sr-legacy-2018-04" }`, `{ "method": "mean" }` o `{ "value": 3.1 }`.',
    '',
    `Pendientes: ${pending.length}. Resueltas: ${conflicts.length - pending.length}.`,
    '',
    '| Clave | Alimento | Nutriente | CIQUAL (por 100 g) | USDA (por 100 g) | Diferencia |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const c of pending) {
    const f = byId.get(c.foodIds[0])!;
    const key = c.key.split('|')[0];
    const [a, b] = c.values;
    lines.push(
      `| \`${c.key}\` | ${f.name} (${lock[key]?.ciqual?.name ?? '?'} / ${lock[key]?.usda?.name ?? '?'}) | ${NUTRIENT_BY_ID[c.nutrientId].name} | ${a.value} ${NUTRIENT_BY_ID[c.nutrientId].unit} | ${b.value} ${NUTRIENT_BY_ID[c.nutrientId].unit} | ${Math.round(c.relativeDiff * 100)} % |`,
    );
  }
  return lines.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
