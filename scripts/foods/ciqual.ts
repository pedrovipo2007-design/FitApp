/**
 * Lector de la tabla CIQUAL (ANSES) en formato XML.
 * Licencia: Licence Ouverte / Open Licence (Etalab). Exige citar la fuente: "ANSES. Table de composition
 * nutritionnelle des aliments Ciqual". https://ciqual.anses.fr/
 *
 * Los constituyentes se identifican por su nombre en inglés (const_nom_eng) con expresiones regulares,
 * para no depender de códigos internos. `checkMapping()` avisa si algún nutriente no se encuentra.
 *
 * Valores especiales de CIQUAL:
 * - "-" o vacío: desconocido (null).
 * - "traces": 0 con calidad "trace".
 * - "< x": por debajo del límite de cuantificación; se guarda x/2 con calidad "estimated".
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { toCanonical } from '../../src/domain/nutrition/units';
import type { DataQuality, NutrientId } from '../../src/domain/nutrition/types';
import { round, type SourceFood } from './usda';

/** Nutriente de FitApp -> [expresión sobre const_nom_eng, unidad en la que CIQUAL da el valor]. Orden = prioridad. */
const MAP: Partial<Record<NutrientId, [RegExp, string][]>> = {
  energy_kcal: [[/^Energy, Regulation EU No 1169\/2011.*kcal/i, 'kcal'], [/^Energy, N x Jones.*kcal/i, 'kcal']],
  protein: [[/^Protein, N x Jones/i, 'g'], [/^Protein, N x 6\.25/i, 'g']],
  carbs: [[/^Carbohydrate \(g\/100 ?g\)/i, 'g']],
  sugars: [[/^Sugars \(g\/100 ?g\)/i, 'g']],
  fiber: [[/^Fibres?/i, 'g']],
  fat: [[/^Fat \(g\/100 ?g\)/i, 'g']],
  sfa: [[/^FA saturated/i, 'g']],
  mufa: [[/^FA mono/i, 'g']],
  pufa: [[/^FA poly/i, 'g']],
  la: [[/18:2.*linoleic/i, 'g']],
  ala: [[/18:3.*alpha-linolenic/i, 'g']],
  cholesterol: [[/^Cholesterol/i, 'mg']],
  water: [[/^Water/i, 'g']],
  alcohol: [[/^Alcohol/i, 'g']],
  calcium: [[/^Calcium/i, 'mg']],
  copper: [[/^Copper/i, 'mg']],
  iron: [[/^Iron/i, 'mg']],
  iodine: [[/^Iodine/i, 'µg']],
  magnesium: [[/^Magnesium/i, 'mg']],
  manganese: [[/^Manganese/i, 'mg']],
  phosphorus: [[/^Phosphorus/i, 'mg']],
  potassium: [[/^Potassium/i, 'mg']],
  selenium: [[/^Selenium/i, 'µg']],
  sodium: [[/^Sodium/i, 'mg']],
  zinc: [[/^Zinc/i, 'mg']],
  vit_d: [[/^Vitamin D \(/i, 'µg']],
  vit_e: [[/^Vitamin E/i, 'mg']],
  vit_k: [[/^Vitamin K1/i, 'µg']],
  vit_c: [[/^Vitamin C/i, 'mg']],
  vit_b1: [[/^Vitamin B1 /i, 'mg']],
  vit_b2: [[/^Vitamin B2 /i, 'mg']],
  vit_b3: [[/^Vitamin B3 /i, 'mg']],
  vit_b5: [[/^Vitamin B5 /i, 'mg']],
  vit_b6: [[/^Vitamin B6 /i, 'mg']],
  vit_b9: [[/^Vitamin B9 /i, 'µg']],
  vit_b12: [[/^Vitamin B12 /i, 'µg']],
};
const RETINOL = /^Retinol/i;
const BETA_CAROTENE = /^Beta-carotene/i;
const EPA = /20:5.*EPA/i;
const DHA = /22:6.*DHA/i;
const SALT = /^Salt/i;

export function parseCiqualValue(s: unknown): { v: number | null; q?: DataQuality } {
  if (s === undefined || s === null) return { v: null };
  const t = String(s).trim();
  if (t === '' || t === '-') return { v: null };
  if (/^traces?$/i.test(t)) return { v: 0, q: 'trace' };
  const lt = t.match(/^<\s*([\d.,]+)/);
  if (lt) return { v: Number(lt[1].replace(',', '.')) / 2, q: 'estimated' };
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? { v: n, q: 'measured' } : { v: null };
}

function readXml(dir: string, prefix: string): Record<string, unknown>[] {
  const file = readdirSync(dir).find((f) => f.toLowerCase().startsWith(prefix) && f.endsWith('.xml'));
  if (!file) throw new Error(`No se encuentra ${prefix}*.xml en ${dir}`);
  // CIQUAL publica los XML en windows-1252.
  const text = new TextDecoder('windows-1252').decode(readFileSync(join(dir, file)));
  const parser = new XMLParser({ parseTagValue: false, trimValues: true });
  const doc = parser.parse(text);
  const root = doc[Object.keys(doc).find((k) => k !== '?xml')!];
  const rows = root[Object.keys(root)[0]];
  return Array.isArray(rows) ? rows : [rows];
}

export function readCiqual(dir: string, sourceId: string): { foods: Map<string, SourceFood>; missing: NutrientId[] } {
  const consts = readXml(dir, 'const_');
  const constName = new Map(consts.map((c) => [String(c.const_code), String(c.const_nom_eng ?? '')]));
  const findCode = (re: RegExp) => [...constName].find(([, n]) => re.test(n))?.[0];
  const codeFor: Partial<Record<NutrientId, { code: string; unit: string }>> = {};
  const missing: NutrientId[] = [];
  for (const [id, cands] of Object.entries(MAP) as [NutrientId, [RegExp, string][]][]) {
    const hit = cands.map(([re, unit]) => ({ code: findCode(re), unit })).find((x) => x.code);
    if (hit?.code) codeFor[id] = { code: hit.code, unit: hit.unit };
    else missing.push(id);
  }
  const special = {
    retinol: findCode(RETINOL),
    beta: findCode(BETA_CAROTENE),
    epa: findCode(EPA),
    dha: findCode(DHA),
    salt: findCode(SALT),
  };

  const groups = new Map(
    readXml(dir, 'alim_grp_').map((g) => [String(g.alim_grp_code) + '/' + String(g.alim_ssgrp_code), String(g.alim_ssgrp_nom_eng ?? g.alim_grp_nom_eng ?? '')]),
  );
  const foods = new Map<string, SourceFood>();
  for (const a of readXml(dir, 'alim_2')) {
    const code = String(a.alim_code);
    foods.set(code, {
      sourceId,
      sourceFoodId: code,
      name: String(a.alim_nom_fr ?? a.alim_nom_eng ?? ''),
      category: groups.get(String(a.alim_grp_code) + '/' + String(a.alim_ssgrp_code)) ?? '',
      nutrients: {},
      portions: [],
    });
  }
  const values = new Map<string, Map<string, ReturnType<typeof parseCiqualValue>>>();
  for (const c of readXml(dir, 'compo_')) {
    const code = String(c.alim_code);
    let m = values.get(code);
    if (!m) values.set(code, (m = new Map()));
    m.set(String(c.const_code), parseCiqualValue(c.teneur));
  }
  for (const [code, m] of values) {
    const f = foods.get(code);
    if (!f) continue;
    for (const [id, { code: cc, unit }] of Object.entries(codeFor) as [NutrientId, { code: string; unit: string }][]) {
      const pv = m.get(cc);
      if (!pv || pv.v === null) continue;
      f.nutrients[id] = { v: round(toCanonical(pv.v, unit, id)), q: pv.q };
    }
    // Sodio desde la sal si falta.
    if (!f.nutrients.sodium && special.salt) {
      const s = m.get(special.salt);
      if (s?.v != null) f.nutrients.sodium = { v: round((s.v / 2.5) * 1000), q: 'calculated' };
    }
    // Vitamina A (µg RE) = retinol + beta-caroteno / 6 (EFSA). Solo si se conocen ambos.
    const ret = special.retinol ? m.get(special.retinol) : undefined;
    const bc = special.beta ? m.get(special.beta) : undefined;
    if (ret?.v != null && bc?.v != null) f.nutrients.vit_a = { v: round(ret.v + bc.v / 6), q: 'calculated' };
    // EPA + DHA (g -> mg).
    const epa = special.epa ? m.get(special.epa) : undefined;
    const dha = special.dha ? m.get(special.dha) : undefined;
    if (epa?.v != null && dha?.v != null) f.nutrients.epa_dha = { v: round((epa.v + dha.v) * 1000), q: 'measured' };
  }
  return { foods, missing };
}
