/**
 * Recetas: se calculan a partir de sus ingredientes y se comportan como un alimento más
 * (mismos nutrientes: energía, macros, vitaminas, minerales...), para poder registrarlas,
 * buscarlas, usarlas en sugerencias y en dietas.
 *
 * Valores desconocidos: si algún ingrediente no tiene un nutriente, el total de ese nutriente
 * es la suma de lo conocido y se guarda su cobertura (< 1). La interfaz lo muestra como "al menos X".
 * Si ningún ingrediente lo tiene, el valor es null (desconocido), nunca 0.
 */
import { TRACKED_FOR_COMPLETENESS } from './nutrients';
import { buildSearchText } from './search';
import type { Food, FoodTag, NutrientId, NutrientValue, Recipe, RecipeIngredient } from './types';
import { resolveGrams } from './units';

export const RECIPE_FOOD_PREFIX = 'recipe:';

export function recipeRawWeight(ingredients: Pick<RecipeIngredient, 'grams'>[]): number {
  return ingredients.reduce((s, i) => s + i.grams, 0);
}

/** Peso final de la receta: el cocinado si se conoce, si no la suma de ingredientes. */
export function recipeWeight(r: Pick<Recipe, 'ingredients' | 'cookedWeightG'>): number {
  return r.cookedWeightG && r.cookedWeightG > 0 ? r.cookedWeightG : recipeRawWeight(r.ingredients);
}

export function servingGrams(r: Pick<Recipe, 'ingredients' | 'cookedWeightG' | 'servings'>): number {
  return recipeWeight(r) / Math.max(r.servings, 1);
}

export interface RecipeNutrition {
  /** Por 100 g de receta (cocinada si hay peso cocinado). */
  per100g: Partial<Record<NutrientId, NutrientValue>>;
  /** Totales de la receta entera. */
  total: Partial<Record<NutrientId, number | null>>;
  tags: FoodTag[];
  completeness: number;
  /** Ingredientes que ya no existen en el catálogo (no se cuentan). */
  missingFoods: string[];
}

/**
 * Calcula los nutrientes de una receta. Si se indica el peso cocinado, los valores por 100 g se
 * reparten sobre ese peso (el agua que se pierde o se gana al cocinar cambia la concentración).
 */
export function computeRecipeNutrition(
  r: Pick<Recipe, 'ingredients' | 'cookedWeightG'>,
  foods: Map<string, Food>,
): RecipeNutrition {
  const rawWeight = recipeRawWeight(r.ingredients);
  const weight = recipeWeight(r);
  const ids = new Set<NutrientId>();
  const missingFoods: string[] = [];
  const parts: { food: Food; grams: number }[] = [];
  const tags = new Set<FoodTag>();
  for (const ing of r.ingredients) {
    const food = foods.get(ing.foodId);
    if (!food) {
      missingFoods.push(ing.foodName);
      continue;
    }
    parts.push({ food, grams: ing.grams });
    food.tags.forEach((t) => tags.add(t));
    (Object.keys(food.nutrients) as NutrientId[]).forEach((k) => ids.add(k));
  }
  const per100g: RecipeNutrition['per100g'] = {};
  const total: RecipeNutrition['total'] = {};
  for (const id of ids) {
    let sum = 0;
    let knownGrams = 0;
    for (const { food, grams } of parts) {
      const v = food.nutrients[id]?.v;
      if (v === null || v === undefined) continue;
      sum += (v * grams) / 100;
      knownGrams += grams;
    }
    if (knownGrams === 0 && rawWeight > 0) {
      per100g[id] = { v: null };
      total[id] = null;
      continue;
    }
    const coverage = rawWeight > 0 ? knownGrams / rawWeight : 1;
    total[id] = round(sum);
    per100g[id] = {
      v: weight > 0 ? round((sum * 100) / weight) : 0,
      q: 'calculated',
      ...(coverage < 1 ? { coverage: round(coverage) } : {}),
    };
  }
  const known = TRACKED_FOR_COMPLETENESS.filter((id) => per100g[id]?.v != null && (per100g[id]?.coverage ?? 1) >= 0.8).length;
  return {
    per100g,
    total,
    tags: [...tags],
    completeness: round(known / TRACKED_FOR_COMPLETENESS.length),
    missingFoods,
  };
}

/** Nutrientes de una ración (o de n raciones). */
export function recipeServingNutrients(r: Recipe, servings = 1): Partial<Record<NutrientId, number | null>> {
  const grams = servingGrams(r) * servings;
  const out: Partial<Record<NutrientId, number | null>> = {};
  for (const [id, nv] of Object.entries(r.nutrients) as [NutrientId, NutrientValue][]) {
    out[id] = nv.v === null ? null : round((nv.v * grams) / 100);
  }
  return out;
}

/** Convierte una receta en un alimento para buscarla, registrarla o usarla en dietas. */
export function recipeAsFood(r: Recipe): Food {
  return {
    id: RECIPE_FOOD_PREFIX + r.id,
    name: r.name,
    searchText: buildSearchText(r.name, r.ingredients.map((i) => i.foodName)),
    category: 'prepared',
    tags: r.tags,
    state: 'cooked',
    base: '100g',
    sourceId: 'user-recipe',
    sourceFoodId: r.id,
    origin: 'user',
    nutrients: r.nutrients,
    portions: [{ name: r.servings === 1 ? '1 ración' : `1 ración (de ${r.servings})`, grams: round(servingGrams(r)) }],
    completeness: r.completeness,
  };
}

/** Crea un ingrediente a partir de un alimento y una cantidad, resolviendo los gramos. */
export function makeIngredient(food: Food, quantity: number, unit: RecipeIngredient['unit'], portionName?: string): RecipeIngredient {
  const { grams } = resolveGrams(food, quantity, unit, portionName);
  return { foodId: food.id, foodName: food.name, quantity, unit, portionName, grams: round(grams) };
}

export interface RecipeDraft {
  id?: string;
  name: string;
  description?: string;
  ingredients: RecipeIngredient[];
  servings: number;
  cookedWeightG?: number;
}

export function validateRecipe(d: RecipeDraft): string[] {
  const errors: string[] = [];
  if (!d.name.trim()) errors.push('La receta necesita un nombre.');
  if (!d.ingredients.length) errors.push('Añade al menos un ingrediente.');
  if (d.ingredients.some((i) => !(i.grams > 0))) errors.push('Todos los ingredientes deben tener una cantidad mayor que 0.');
  if (!(d.servings >= 1) || !Number.isFinite(d.servings)) errors.push('Las raciones deben ser 1 o más.');
  if (d.cookedWeightG !== undefined && !(d.cookedWeightG > 0)) errors.push('El peso cocinado debe ser mayor que 0.');
  return errors;
}

/**
 * Construye la receta lista para guardar a partir de un borrador, recalculando sus nutrientes.
 * `previous` conserva la fecha de creación e incrementa la revisión.
 */
export function buildRecipe(d: RecipeDraft, foods: Map<string, Food>, id: string, now: number, previous?: Recipe): Recipe {
  const errors = validateRecipe(d);
  if (errors.length) throw new Error(errors.join(' '));
  const n = computeRecipeNutrition(d, foods);
  return {
    id,
    name: d.name.trim(),
    description: d.description?.trim() || undefined,
    ingredients: d.ingredients,
    servings: d.servings,
    cookedWeightG: d.cookedWeightG,
    nutrients: n.per100g,
    tags: n.tags,
    completeness: n.completeness,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    syncState: 'pending',
    rev: (previous?.rev ?? 0) + 1,
  };
}

function round(v: number): number {
  return Math.round(v * 1000) / 1000;
}
