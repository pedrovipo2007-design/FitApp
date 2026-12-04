import { buildSearchText } from './search';
import type { Food, FoodCategory, FoodTag, NutrientId, UserProfile } from './types';

type NV = Partial<Record<NutrientId, number | null>>;

export function food(
  id: string,
  name: string,
  category: FoodCategory,
  tags: FoodTag[],
  values: NV,
  portions: Food['portions'] = [],
  extra: Partial<Food> = {},
): Food {
  const nutrients: Food['nutrients'] = {};
  for (const [k, v] of Object.entries(values)) nutrients[k as NutrientId] = { v: v ?? null, q: 'measured' };
  return {
    id,
    name,
    searchText: buildSearchText(name),
    category,
    tags,
    state: 'raw',
    base: '100g',
    sourceId: 'test',
    origin: 'catalog',
    nutrients,
    portions,
    completeness: 0.8,
    ...extra,
  };
}

export const LENTILS = food('t:lentejas', 'Lentejas cocidas', 'legumes', [], {
  energy_kcal: 116, protein: 9, carbs: 20, fiber: 7.9, fat: 0.4, iron: 3.3, magnesium: 36, zinc: 1.3, vit_b9: 181, potassium: 369, vit_c: 1.5,
}, [{ name: '1 plato', grams: 200 }]);

export const ALMONDS = food('t:almendras', 'Almendras', 'nuts_seeds', ['nuts'], {
  energy_kcal: 579, protein: 21, carbs: 22, fiber: 12.5, fat: 50, magnesium: 270, vit_e: 25.6, calcium: 269, iron: 3.7,
}, [{ name: '1 puñado', grams: 30 }]);

export const SALMON = food('t:salmon', 'Salmón', 'fish_seafood', ['animal', 'fish'], {
  energy_kcal: 208, protein: 20, fat: 13, epa_dha: 2200, vit_d: 11, vit_b12: 3.2, selenium: 24, iodine: null,
}, [{ name: '1 filete', grams: 150 }]);

export const MILK = food('t:leche', 'Leche semidesnatada', 'dairy', ['animal', 'dairy', 'lactose'], {
  energy_kcal: 46, protein: 3.3, carbs: 4.8, fat: 1.6, calcium: 120, iodine: 20, vit_b12: 0.4, vit_b2: 0.18,
}, [{ name: '1 vaso', grams: 250 }], { base: '100ml', densityGPerMl: 1.03 });

export const ORANGE = food('t:naranja', 'Naranja', 'fruits', [], {
  energy_kcal: 47, carbs: 9, fiber: 2.4, vit_c: 53, potassium: 181, vit_b9: 30,
}, [{ name: '1 naranja mediana', grams: 130 }]);

export const BREAD = food('t:pan', 'Pan integral', 'cereals', ['whole_grain', 'gluten'], {
  energy_kcal: 247, protein: 13, carbs: 41, fiber: 7, fat: 3.4, iron: 2.5, sodium: 450, vit_b1: 0.4,
}, [{ name: '1 rebanada', grams: 40 }]);

export const SPINACH = food('t:espinaca', 'Espinacas', 'vegetables', [], {
  energy_kcal: 23, protein: 2.9, carbs: 1.4, fiber: 2.2, iron: 2.7, vit_k: 483, vit_a: 469, vit_b9: 194, magnesium: 79,
});

export const OLIVE_OIL = food('t:aceite', 'Aceite de oliva virgen extra', 'fats_oils', ['olive_oil'], {
  energy_kcal: 884, fat: 100, vit_e: 14, sfa: 14,
}, [{ name: '1 cucharada', grams: 10 }]);

export const EGG = food('t:huevo', 'Huevo', 'eggs', ['animal', 'egg'], {
  energy_kcal: 143, protein: 12.6, fat: 9.5, vit_b12: 0.9, vit_d: 2, choline: 294, selenium: 31,
}, [{ name: '1 huevo mediano', grams: 55 }]);

export const CHICKEN = food('t:pollo', 'Pechuga de pollo', 'meat', ['animal', 'meat'], {
  energy_kcal: 120, protein: 22.5, fat: 2.6, vit_b3: 9.6, vit_b6: 0.8, selenium: 22,
});

export const ALL_FOODS = [LENTILS, ALMONDS, SALMON, MILK, ORANGE, BREAD, SPINACH, OLIVE_OIL, EGG, CHICKEN];

export const ADULT_MALE: UserProfile = {
  sex: 'male',
  birthDate: '1996-05-10',
  heightCm: 175,
  weightKg: 70,
  activity: 'moderate',
};

export const ADULT_FEMALE: UserProfile = {
  sex: 'female',
  birthDate: '2001-01-15',
  heightCm: 165,
  weightKg: 60,
  activity: 'low',
};

export const ON = new Date('2026-11-30T12:00:00');
