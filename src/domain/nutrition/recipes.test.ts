import { describe, expect, it } from 'vitest';
import {
  buildRecipe,
  computeRecipeNutrition,
  makeIngredient,
  recipeAsFood,
  recipeServingNutrients,
  servingGrams,
  validateRecipe,
} from './recipes';
import { searchFoods } from './search';
import { allowedFoods } from './diets';
import { BREAD, EGG, LENTILS, OLIVE_OIL, SALMON, SPINACH } from './test-fixtures';

const foods = new Map([LENTILS, BREAD, OLIVE_OIL, SALMON, SPINACH, EGG].map((f) => [f.id, f]));

describe('recetas', () => {
  const ingredients = [makeIngredient(LENTILS, 300, 'g'), makeIngredient(OLIVE_OIL, 1, 'portion', '1 cucharada'), makeIngredient(SPINACH, 100, 'g')];

  it('resuelve los gramos de cada ingrediente', () => {
    expect(ingredients.map((i) => i.grams)).toEqual([300, 10, 100]);
  });

  it('calcula los nutrientes por 100 g y en total', () => {
    const n = computeRecipeNutrition({ ingredients }, foods);
    expect(n.total.energy_kcal).toBeCloseTo(116 * 3 + 88.4 + 23);
    expect(n.per100g.energy_kcal!.v).toBeCloseTo(((116 * 3 + 88.4 + 23) * 100) / 410, 2);
    expect(n.per100g.energy_kcal!.coverage).toBeUndefined();
  });

  it('marca la cobertura parcial y deja null si nadie tiene el dato', () => {
    const n = computeRecipeNutrition({ ingredients }, foods);
    // La vitamina K solo la tienen las espinacas (100 de 410 g).
    expect(n.per100g.vit_k!.coverage).toBeCloseTo(100 / 410, 3);
    expect(n.total.vit_k).toBeCloseTo(483);
    const onlyLentils = computeRecipeNutrition({ ingredients: [ingredients[0]] }, foods);
    expect(onlyLentils.per100g.vit_k).toBeUndefined();
    const salmon = computeRecipeNutrition({ ingredients: [makeIngredient(SALMON, 150, 'g')] }, foods);
    expect(salmon.per100g.iodine).toEqual({ v: null });
  });

  it('usa el peso cocinado para la concentración por 100 g', () => {
    const raw = computeRecipeNutrition({ ingredients }, foods);
    const cooked = computeRecipeNutrition({ ingredients, cookedWeightG: 205 }, foods);
    expect(cooked.per100g.protein!.v).toBeCloseTo(raw.per100g.protein!.v! * 2, 2);
    expect(cooked.total.protein).toBeCloseTo(raw.total.protein!);
  });

  it('valida el borrador', () => {
    expect(validateRecipe({ name: ' ', ingredients: [], servings: 0 })).toHaveLength(3);
    expect(validateRecipe({ name: 'Lentejas', ingredients, servings: 2 })).toEqual([]);
  });

  it('construye la receta, calcula raciones e incrementa la revisión', () => {
    const r1 = buildRecipe({ name: ' Lentejas con espinacas ', ingredients, servings: 2 }, foods, 'r1', 1000);
    expect(r1).toMatchObject({ name: 'Lentejas con espinacas', rev: 1, createdAt: 1000, syncState: 'pending' });
    expect(servingGrams(r1)).toBe(205);
    expect(recipeServingNutrients(r1).energy_kcal).toBeCloseTo((116 * 3 + 88.4 + 23) / 2, 1);
    const r2 = buildRecipe({ name: 'Lentejas', ingredients, servings: 4 }, foods, 'r1', 2000, r1);
    expect(r2).toMatchObject({ rev: 2, createdAt: 1000, updatedAt: 2000 });
    expect(() => buildRecipe({ name: '', ingredients, servings: 1 }, foods, 'x', 1)).toThrow();
  });

  it('se comporta como un alimento: búsqueda y tipos de dieta', () => {
    const veg = buildRecipe({ name: 'Lentejas con espinacas', ingredients, servings: 2 }, foods, 'veg', 1);
    const withEgg = buildRecipe({ name: 'Tostada con huevo', ingredients: [makeIngredient(BREAD, 60, 'g'), makeIngredient(EGG, 1, 'portion', '1 huevo mediano')], servings: 1 }, foods, 'egg', 1);
    const asFoods = [recipeAsFood(veg), recipeAsFood(withEgg)];
    expect(asFoods[0]).toMatchObject({ id: 'recipe:veg', origin: 'user', category: 'prepared' });
    expect(asFoods[0].portions[0].grams).toBe(205);
    expect(searchFoods(asFoods, 'espinaca')[0].id).toBe('recipe:veg');
    expect(allowedFoods(asFoods, { dietType: 'vegan' }).map((f) => f.id)).toEqual(['recipe:veg']);
  });
});
