import type { Nutrient, NutrientId } from './types';

/**
 * Catálogo fijo de nutrientes seguidos por FitApp, con su unidad canónica.
 * Vitamina A en µg de equivalentes de retinol (RE), folato en µg DFE si la fuente lo da
 * (si no, folato total), niacina en mg (niacina preformada), sodio en mg.
 * La sal (g) se deriva del sodio: sal = sodio × 2,5 / 1000.
 */
export const NUTRIENTS: Nutrient[] = [
  { id: 'energy_kcal', name: 'Energía', unit: 'kcal', group: 'energy', order: 1, goalKind: 'goal' },
  { id: 'protein', name: 'Proteínas', unit: 'g', group: 'macro', order: 2, goalKind: 'goal' },
  { id: 'carbs', name: 'Hidratos de carbono', unit: 'g', group: 'macro', order: 3, goalKind: 'range' },
  { id: 'sugars', name: 'Azúcares', unit: 'g', group: 'macro', order: 4, goalKind: 'info' },
  { id: 'fiber', name: 'Fibra', unit: 'g', group: 'macro', order: 5, goalKind: 'goal' },
  { id: 'fat', name: 'Grasas', unit: 'g', group: 'macro', order: 6, goalKind: 'range' },
  { id: 'sfa', name: 'Grasas saturadas', unit: 'g', group: 'fat_detail', order: 7, goalKind: 'info' },
  { id: 'mufa', name: 'Grasas monoinsaturadas', unit: 'g', group: 'fat_detail', order: 8, goalKind: 'info' },
  { id: 'pufa', name: 'Grasas poliinsaturadas', unit: 'g', group: 'fat_detail', order: 9, goalKind: 'info' },
  { id: 'trans_fat', name: 'Grasas trans', unit: 'g', group: 'fat_detail', order: 10, goalKind: 'info' },
  { id: 'la', name: 'Ácido linoleico (omega-6)', unit: 'g', group: 'fat_detail', order: 11, goalKind: 'goal' },
  { id: 'ala', name: 'Ácido alfa-linolénico (omega-3)', unit: 'g', group: 'fat_detail', order: 12, goalKind: 'goal' },
  { id: 'epa_dha', name: 'EPA + DHA (omega-3)', unit: 'mg', group: 'fat_detail', order: 13, goalKind: 'goal' },
  { id: 'cholesterol', name: 'Colesterol', unit: 'mg', group: 'other', order: 14, goalKind: 'info' },
  { id: 'sodium', name: 'Sodio', unit: 'mg', group: 'mineral', order: 15, goalKind: 'limit' },
  { id: 'salt', name: 'Sal', unit: 'g', group: 'other', order: 16, goalKind: 'info' },
  { id: 'water', name: 'Agua (de los alimentos)', unit: 'g', group: 'other', order: 17, goalKind: 'info' },
  { id: 'alcohol', name: 'Alcohol', unit: 'g', group: 'other', order: 18, goalKind: 'info' },
  { id: 'vit_a', name: 'Vitamina A', unit: 'µg', group: 'vitamin', order: 20, goalKind: 'goal' },
  { id: 'vit_d', name: 'Vitamina D', unit: 'µg', group: 'vitamin', order: 21, goalKind: 'goal' },
  { id: 'vit_e', name: 'Vitamina E', unit: 'mg', group: 'vitamin', order: 22, goalKind: 'goal' },
  { id: 'vit_k', name: 'Vitamina K', unit: 'µg', group: 'vitamin', order: 23, goalKind: 'goal' },
  { id: 'vit_c', name: 'Vitamina C', unit: 'mg', group: 'vitamin', order: 24, goalKind: 'goal' },
  { id: 'vit_b1', name: 'Tiamina (B1)', unit: 'mg', group: 'vitamin', order: 25, goalKind: 'goal' },
  { id: 'vit_b2', name: 'Riboflavina (B2)', unit: 'mg', group: 'vitamin', order: 26, goalKind: 'goal' },
  { id: 'vit_b3', name: 'Niacina (B3)', unit: 'mg', group: 'vitamin', order: 27, goalKind: 'goal' },
  { id: 'vit_b5', name: 'Ácido pantoténico (B5)', unit: 'mg', group: 'vitamin', order: 28, goalKind: 'goal' },
  { id: 'vit_b6', name: 'Vitamina B6', unit: 'mg', group: 'vitamin', order: 29, goalKind: 'goal' },
  { id: 'vit_b7', name: 'Biotina (B7)', unit: 'µg', group: 'vitamin', order: 30, goalKind: 'goal' },
  { id: 'vit_b9', name: 'Folato (B9)', unit: 'µg', group: 'vitamin', order: 31, goalKind: 'goal' },
  { id: 'vit_b12', name: 'Vitamina B12', unit: 'µg', group: 'vitamin', order: 32, goalKind: 'goal' },
  { id: 'choline', name: 'Colina', unit: 'mg', group: 'vitamin', order: 33, goalKind: 'goal' },
  { id: 'calcium', name: 'Calcio', unit: 'mg', group: 'mineral', order: 40, goalKind: 'goal' },
  { id: 'iron', name: 'Hierro', unit: 'mg', group: 'mineral', order: 41, goalKind: 'goal' },
  { id: 'magnesium', name: 'Magnesio', unit: 'mg', group: 'mineral', order: 42, goalKind: 'goal' },
  { id: 'phosphorus', name: 'Fósforo', unit: 'mg', group: 'mineral', order: 43, goalKind: 'goal' },
  { id: 'potassium', name: 'Potasio', unit: 'mg', group: 'mineral', order: 44, goalKind: 'goal' },
  { id: 'zinc', name: 'Zinc', unit: 'mg', group: 'mineral', order: 45, goalKind: 'goal' },
  { id: 'copper', name: 'Cobre', unit: 'mg', group: 'mineral', order: 46, goalKind: 'goal' },
  { id: 'selenium', name: 'Selenio', unit: 'µg', group: 'mineral', order: 47, goalKind: 'goal' },
  { id: 'iodine', name: 'Yodo', unit: 'µg', group: 'mineral', order: 48, goalKind: 'goal' },
  { id: 'manganese', name: 'Manganeso', unit: 'mg', group: 'mineral', order: 49, goalKind: 'goal' },
];

export const NUTRIENT_BY_ID: Record<NutrientId, Nutrient> = Object.fromEntries(
  NUTRIENTS.map((n) => [n.id, n]),
) as Record<NutrientId, Nutrient>;

/** Nutrientes que cuentan para la completitud de un alimento (los informativos derivados no). */
export const TRACKED_FOR_COMPLETENESS: NutrientId[] = NUTRIENTS.filter(
  (n) => n.id !== 'salt' && n.id !== 'alcohol' && n.id !== 'trans_fat',
).map((n) => n.id);
