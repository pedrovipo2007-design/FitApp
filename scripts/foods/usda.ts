/**
 * Lector de USDA FoodData Central (CSV): SR Legacy y Foundation Foods.
 * Licencia de los datos: dominio público (CC0 1.0). https://fdc.nal.usda.gov/
 *
 * Uso: readUsda('/ruta/al/csv/descomprimido', 'usda-sr-legacy-2018-04')
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';
import { toCanonical } from '../../src/domain/nutrition/units';
import type { NutrientId, NutrientValue, Portion } from '../../src/domain/nutrition/types';

export interface SourceFood {
  sourceId: string;
  sourceFoodId: string;
  name: string;
  category: string;
  nutrients: Partial<Record<NutrientId, NutrientValue>>;
  portions: Portion[];
}

/** Id de nutriente de FDC -> nutriente de FitApp. Los primeros de cada lista tienen prioridad. */
const MAP: Partial<Record<NutrientId, number[]>> = {
  energy_kcal: [1008, 2048, 2047],
  protein: [1003],
  carbs: [1005, 1050],
  sugars: [2000, 1063],
  fiber: [1079],
  fat: [1004, 1085],
  sfa: [1258],
  mufa: [1292],
  pufa: [1293],
  trans_fat: [1257],
  la: [1316, 1269],
  ala: [1404, 1270],
  cholesterol: [1253],
  sodium: [1093],
  water: [1051],
  alcohol: [1018],
  vit_a: [1106],
  vit_d: [1114, 1110],
  vit_e: [1109],
  vit_k: [1185],
  vit_c: [1162],
  vit_b1: [1165],
  vit_b2: [1166],
  vit_b3: [1167],
  vit_b5: [1170],
  vit_b6: [1175],
  vit_b7: [1176],
  vit_b9: [1190, 1177],
  vit_b12: [1178],
  choline: [1180],
  calcium: [1087],
  iron: [1089],
  magnesium: [1090],
  phosphorus: [1091],
  potassium: [1092],
  zinc: [1095],
  copper: [1098],
  selenium: [1103],
  iodine: [1100],
  manganese: [1101],
};
const EPA = 1278;
const DHA = 1272;

function csv(dir: string, file: string): Record<string, string>[] {
  const p = join(dir, file);
  if (!existsSync(p)) return [];
  return parse(readFileSync(p), { columns: true, skip_empty_lines: true, bom: true });
}

export function readUsda(dir: string, sourceId: string): Map<string, SourceFood> {
  const units = new Map(csv(dir, 'nutrient.csv').map((r) => [Number(r.id), r.unit_name]));
  const cats = new Map(csv(dir, 'food_category.csv').map((r) => [r.id, r.description]));
  const measure = new Map(csv(dir, 'measure_unit.csv').map((r) => [r.id, r.name]));
  const foods = new Map<string, SourceFood>();
  const allowedTypes = new Set(['sr_legacy_food', 'foundation_food']);
  for (const r of csv(dir, 'food.csv')) {
    if (!allowedTypes.has(r.data_type)) continue;
    foods.set(r.fdc_id, {
      sourceId,
      sourceFoodId: r.fdc_id,
      name: r.description,
      category: cats.get(r.food_category_id) ?? '',
      nutrients: {},
      portions: [],
    });
  }
  // Valores brutos por alimento: nutrientId FDC -> cantidad
  const raw = new Map<string, Map<number, number>>();
  for (const r of csv(dir, 'food_nutrient.csv')) {
    if (!foods.has(r.fdc_id) || r.amount === '') continue;
    let m = raw.get(r.fdc_id);
    if (!m) raw.set(r.fdc_id, (m = new Map()));
    m.set(Number(r.nutrient_id), Number(r.amount));
  }
  for (const [fdc, m] of raw) {
    const f = foods.get(fdc)!;
    for (const [id, candidates] of Object.entries(MAP) as [NutrientId, number[]][]) {
      const nid = candidates.find((c) => m.has(c));
      if (nid === undefined) continue;
      const unit = units.get(nid) ?? '';
      f.nutrients[id] = { v: round(toCanonical(m.get(nid)!, unit === 'IU' ? 'IU' : unit, id)), q: 'measured' };
    }
    if (m.has(EPA) || m.has(DHA)) {
      // EPA y DHA vienen en g; si falta uno de los dos, el total es un mínimo y se marca como estimado.
      const both = m.has(EPA) && m.has(DHA);
      f.nutrients.epa_dha = { v: round(((m.get(EPA) ?? 0) + (m.get(DHA) ?? 0)) * 1000), q: both ? 'measured' : 'estimated' };
    }
  }
  for (const r of csv(dir, 'food_portion.csv')) {
    const f = foods.get(r.fdc_id);
    const g = Number(r.gram_weight);
    if (!f || !(g > 0)) continue;
    const unit = r.measure_unit_id && measure.get(r.measure_unit_id) !== 'undetermined' ? measure.get(r.measure_unit_id) : '';
    const desc = [r.amount, unit, r.portion_description, r.modifier].filter((x) => x && x !== 'undetermined').join(' ').trim();
    if (desc) f.portions.push({ name: desc, grams: g, source: sourceId });
  }
  return foods;
}

export function round(v: number): number {
  return Math.round(v * 1000) / 1000;
}
