import { NUTRIENT_BY_ID } from './nutrients';
import type { Food, NutrientId, QuantityUnit, Recipe } from './types';

const MASS_FACTORS: Record<string, number> = {
  kg: 1000,
  g: 1,
  mg: 1e-3,
  µg: 1e-6,
  ug: 1e-6,
  mcg: 1e-6,
};

export const KJ_PER_KCAL = 4.184;
export const SALT_PER_SODIUM = 2.5;
export const IU_PER_UG_VITAMIN_D = 40;

/**
 * Convierte un valor de una unidad de origen a la unidad canónica del nutriente.
 * Admite masas (kg, g, mg, µg), energía (kJ, kcal) y UI de vitamina D.
 * Lanza un error si la conversión no es posible, para no guardar valores incorrectos en silencio.
 */
export function toCanonical(value: number, fromUnit: string, nutrientId: NutrientId): number {
  const target = NUTRIENT_BY_ID[nutrientId].unit;
  const u = fromUnit.trim().toLowerCase().replace('μ', 'µ');
  if (target === 'kcal') {
    if (u === 'kcal') return value;
    if (u === 'kj') return value / KJ_PER_KCAL;
    throw new Error(`Unidad de energía no soportada: ${fromUnit}`);
  }
  if (u === 'iu' || u === 'ui') {
    if (nutrientId === 'vit_d') return toCanonical(value / IU_PER_UG_VITAMIN_D, 'µg', nutrientId);
    throw new Error(`UI no soportada para ${nutrientId}`);
  }
  const from = MASS_FACTORS[u];
  const to = MASS_FACTORS[target];
  if (from === undefined || to === undefined) {
    throw new Error(`Unidad no soportada: ${fromUnit} -> ${target} (${nutrientId})`);
  }
  return (value * from) / to;
}

export function sodiumMgToSaltG(sodiumMg: number): number {
  return (sodiumMg * SALT_PER_SODIUM) / 1000;
}

export function saltGToSodiumMg(saltG: number): number {
  return (saltG / SALT_PER_SODIUM) * 1000;
}

export interface ResolvedGrams {
  grams: number;
  approximate: boolean;
}

/**
 * Traduce una cantidad registrada por el usuario a gramos.
 * - g: tal cual.
 * - ml: densidad del alimento; si no se conoce, 1 g/ml y se marca como aproximado.
 * - portion: gramos de la porción indicada.
 */
export function resolveGrams(
  food: Pick<Food, 'densityGPerMl' | 'portions'>,
  quantity: number,
  unit: QuantityUnit,
  portionName?: string,
): ResolvedGrams {
  if (!(quantity >= 0)) throw new Error('La cantidad debe ser un número >= 0');
  switch (unit) {
    case 'g':
      return { grams: quantity, approximate: false };
    case 'ml': {
      const d = food.densityGPerMl;
      return d ? { grams: quantity * d, approximate: false } : { grams: quantity, approximate: true };
    }
    case 'portion': {
      const p = food.portions.find((x) => x.name === portionName);
      if (!p) throw new Error(`Porción desconocida: ${portionName}`);
      return { grams: quantity * p.grams, approximate: false };
    }
    case 'serving':
      throw new Error('Las raciones solo aplican a recetas: usa resolveRecipeGrams');
  }
}

export function recipeTotalGrams(recipe: Recipe): number {
  return recipe.cookedWeightG ?? recipe.ingredients.reduce((s, i) => s + i.grams, 0);
}

export function resolveRecipeGrams(recipe: Recipe, servings: number): number {
  return (recipeTotalGrams(recipe) / recipe.servings) * servings;
}

/** Nutrientes de una cantidad concreta (no por 100 g). Los desconocidos siguen siendo null. */
export function scaleFood(food: Food, grams: number): Partial<Record<NutrientId, number | null>> {
  const out: Partial<Record<NutrientId, number | null>> = {};
  for (const [id, nv] of Object.entries(food.nutrients) as [NutrientId, { v: number | null }][]) {
    out[id] = nv.v === null ? null : (nv.v * grams) / 100;
  }
  return out;
}

/**
 * Nutrientes por 100 g de una receta, a partir de sus ingredientes.
 * Si un ingrediente no tiene el nutriente, el resultado de ese nutriente es null:
 * un total parcial por 100 g engañaría al usuario.
 */
export function recipePer100g(recipe: Recipe, foods: Map<string, Food>): Partial<Record<NutrientId, number | null>> {
  const totals: Partial<Record<NutrientId, number | null>> = {};
  const ids = new Set<NutrientId>();
  const ingredients = recipe.ingredients.map((i) => {
    const f = foods.get(i.foodId);
    if (!f) throw new Error(`Ingrediente desconocido: ${i.foodId}`);
    Object.keys(f.nutrients).forEach((k) => ids.add(k as NutrientId));
    return { f, grams: i.grams };
  });
  for (const id of ids) {
    let sum = 0;
    let unknown = false;
    for (const { f, grams } of ingredients) {
      const v = f.nutrients[id]?.v;
      if (v === null || v === undefined) {
        if (grams > 0) unknown = true;
      } else sum += (v * grams) / 100;
    }
    totals[id] = unknown ? null : (sum * 100) / recipeTotalGrams(recipe);
  }
  return totals;
}
