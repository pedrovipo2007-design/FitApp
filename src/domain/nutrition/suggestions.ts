import { allowedFoods, preferenceWeight, type DietOptions } from './diets';
import { NUTRIENT_BY_ID } from './nutrients';
import { remainingNeeds } from './summary';
import type { DailyNutrientSummary, Food, NutrientId } from './types';

export interface Suggestion {
  food: Food;
  grams: number;
  portionName?: string;
  score: number;
  /** Aporte de la porción a lo que falta, en % del objetivo de cada nutriente (ordenado de mayor a menor). */
  contributions: { nutrientId: NutrientId; percentOfTarget: number }[];
  /** Texto basado solo en datos, sin afirmaciones de salud. */
  reason: string;
}

export interface SuggestOptions extends Partial<DietOptions> {
  limit?: number;
  /** Alimentos registrados por el usuario antes (se prefieren). */
  familiarFoodIds?: string[];
}

const DEFAULT_PORTION_G = 100;

function portionOf(f: Food): { grams: number; name?: string } {
  const p = f.portions[0];
  return p ? { grams: p.grams, name: p.name } : { grams: DEFAULT_PORTION_G };
}

function fmt(n: number): string {
  return n.toLocaleString('es-ES', { maximumFractionDigits: 0 });
}

/**
 * Sugiere alimentos para completar los nutrientes que faltan hoy.
 * Puntuación = suma, para cada nutriente que falta, de min(aporte, lo que falta)/objetivo, ponderada
 * por lo lejos que está ese nutriente de su objetivo. Penaliza pasar la energía restante o algún máximo.
 */
export function suggestFoods(summary: DailyNutrientSummary[], foods: Food[], opts: SuggestOptions = {}): Suggestion[] {
  const needs = remainingNeeds(summary);
  const byId = new Map(summary.map((s) => [s.nutrientId, s]));
  const needIds = (Object.keys(needs) as NutrientId[]).filter((id) => id !== 'energy_kcal');
  if (!needIds.length) return [];
  const energy = byId.get('energy_kcal');
  const energyLeft =
    energy?.target?.target !== undefined ? Math.max(energy.target.target - energy.total, 0) : Number.POSITIVE_INFINITY;
  const familiar = new Set(opts.familiarFoodIds ?? []);
  const pool = opts.dietType ? allowedFoods(foods, opts as DietOptions) : foods;

  const out: Suggestion[] = [];
  for (const f of pool) {
    const { grams, name } = portionOf(f);
    let score = 0;
    const contributions: Suggestion['contributions'] = [];
    for (const id of needIds) {
      const v = f.nutrients[id]?.v;
      if (v == null) continue;
      const amount = (v * grams) / 100;
      const s = byId.get(id)!;
      const goal = (s.target!.target ?? s.target!.min)!;
      const useful = Math.min(amount, needs[id]!);
      const gapWeight = needs[id]! / goal; // 1 si falta todo, 0 si casi está
      score += (useful / goal) * (0.5 + gapWeight);
      if (amount / goal >= 0.05) contributions.push({ nutrientId: id, percentOfTarget: (amount / goal) * 100 });
    }
    if (score <= 0) continue;
    const kcal = ((f.nutrients.energy_kcal?.v ?? 0) * grams) / 100;
    if (kcal > energyLeft) score *= Math.max(0.1, energyLeft / kcal);
    for (const s of summary) {
      const max = s.target?.max;
      const v = f.nutrients[s.nutrientId]?.v;
      if (max !== undefined && v != null && s.total + (v * grams) / 100 > max) score *= 0.3;
    }
    if (opts.dietType) score *= preferenceWeight(f, opts.dietType);
    if (familiar.has(f.id)) score *= 1.3;
    score *= 0.6 + 0.4 * f.completeness;
    contributions.sort((a, b) => b.percentOfTarget - a.percentOfTarget);
    const top = contributions.slice(0, 3);
    const reason =
      `${name ?? `${fmt(grams)} g`}: ` +
      top.map((c) => `+${fmt(c.percentOfTarget)} % de ${NUTRIENT_BY_ID[c.nutrientId].name.toLowerCase()}`).join(', ');
    out.push({ food: f, grams, portionName: name, score, contributions: top, reason });
  }
  out.sort((a, b) => b.score - a.score);
  // Diversidad: como mucho 2 sugerencias por categoría.
  const perCat = new Map<string, number>();
  const result: Suggestion[] = [];
  for (const s of out) {
    const c = perCat.get(s.food.category) ?? 0;
    if (c >= 2) continue;
    perCat.set(s.food.category, c + 1);
    result.push(s);
    if (result.length >= (opts.limit ?? 5)) break;
  }
  return result;
}
