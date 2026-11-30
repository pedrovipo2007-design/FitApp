/**
 * Modelo de datos nutricional de FitApp.
 *
 * Convenciones:
 * - Los valores de los alimentos son por 100 g (o 100 ml si `base` es "100ml").
 * - Cada nutriente tiene una unidad canónica (ver `nutrients.ts`); todo se guarda en esa unidad.
 * - `null` significa "desconocido". 0 significa "medido y es cero". Nunca se confunden.
 */

export type NutrientId =
  | 'energy_kcal'
  | 'protein'
  | 'carbs'
  | 'sugars'
  | 'fiber'
  | 'fat'
  | 'sfa'
  | 'mufa'
  | 'pufa'
  | 'trans_fat'
  | 'la'
  | 'ala'
  | 'epa_dha'
  | 'cholesterol'
  | 'salt'
  | 'sodium'
  | 'water'
  | 'alcohol'
  | 'vit_a'
  | 'vit_d'
  | 'vit_e'
  | 'vit_k'
  | 'vit_c'
  | 'vit_b1'
  | 'vit_b2'
  | 'vit_b3'
  | 'vit_b5'
  | 'vit_b6'
  | 'vit_b7'
  | 'vit_b9'
  | 'vit_b12'
  | 'choline'
  | 'calcium'
  | 'iron'
  | 'magnesium'
  | 'phosphorus'
  | 'potassium'
  | 'zinc'
  | 'copper'
  | 'selenium'
  | 'iodine'
  | 'manganese';

export type CanonicalUnit = 'kcal' | 'g' | 'mg' | 'µg';
export type NutrientGroup = 'energy' | 'macro' | 'fat_detail' | 'vitamin' | 'mineral' | 'other';

export interface Nutrient {
  id: NutrientId;
  name: string; // nombre visible en español
  unit: CanonicalUnit;
  group: NutrientGroup;
  order: number;
  /** "goal": hay que alcanzarlo; "limit": no superarlo; "range": intervalo; "info": solo informativo. */
  goalKind: 'goal' | 'limit' | 'range' | 'info';
}

export type DataQuality =
  | 'measured' // valor analítico de la fuente
  | 'calculated' // calculado por la fuente (p. ej. por diferencia o receta)
  | 'estimated' // imputado o estimado (p. ej. "< LOQ" convertido a LOQ/2)
  | 'trace' // la fuente indica "trazas"
  | 'label' // etiqueta de un producto envasado
  | 'user'; // introducido por el usuario

export interface DataSource {
  id: string; // p. ej. "ciqual-2020", "usda-sr-legacy-2018-04"
  name: string;
  version: string;
  license: string;
  url: string;
  importedAt: string; // ISO date
}

export interface NutrientValue {
  /** Valor por 100 g/ml en la unidad canónica, o null si es desconocido. */
  v: number | null;
  q?: DataQuality;
  /** Fuente del valor si difiere de la fuente principal del alimento (fusión de fuentes). */
  src?: string;
  /**
   * Solo en recetas: proporción (0-1) del peso de los ingredientes con este dato conocido.
   * Si es < 1, `v` es un mínimo ("al menos X").
   */
  coverage?: number;
}

export interface Portion {
  name: string; // "1 huevo mediano", "1 cucharada"
  grams: number;
  source?: string;
}

export type FoodCategory =
  | 'cereals' // cereales, pan, pasta, arroz
  | 'legumes'
  | 'vegetables'
  | 'fruits'
  | 'nuts_seeds'
  | 'dairy'
  | 'eggs'
  | 'meat'
  | 'fish_seafood'
  | 'fats_oils'
  | 'sweets'
  | 'beverages'
  | 'prepared' // platos preparados
  | 'other';

export type FoodTag =
  | 'animal' // cualquier producto de origen animal
  | 'meat'
  | 'red_meat'
  | 'processed_meat'
  | 'fish'
  | 'seafood'
  | 'dairy'
  | 'egg'
  | 'honey'
  | 'whole_grain'
  | 'refined_grain'
  | 'olive_oil'
  | 'ultra_processed'
  | 'gluten'
  | 'lactose'
  | 'nuts'
  | 'peanut'
  | 'soy'
  | 'alcoholic';

export type FoodState = 'raw' | 'cooked' | 'processed' | 'unknown';

export interface Food {
  id: string; // "ciq:20047", "usda:171705", "user:<uuid>"
  name: string; // nombre en español (o el original si no hay traducción)
  originalName?: string;
  synonyms?: string[];
  /** Nombre + sinónimos sin tildes y en minúsculas, para buscar. */
  searchText: string;
  category: FoodCategory;
  /** Etiquetas para filtrar por tipo de dieta y alergias. */
  tags: FoodTag[];
  state: FoodState;
  base: '100g' | '100ml';
  densityGPerMl?: number;
  barcode?: string;
  sourceId: string;
  sourceFoodId?: string;
  origin: 'catalog' | 'user';
  /** Nutrientes por 100 g/ml. Un nutriente ausente equivale a null (desconocido). */
  nutrients: Partial<Record<NutrientId, NutrientValue>>;
  portions: Portion[];
  /** Proporción (0-1) de nutrientes seguidos con valor conocido. */
  completeness: number;
}

export interface RecipeIngredient {
  foodId: string;
  /** Copia del nombre, para mostrar la receta aunque el alimento cambie o desaparezca del catálogo. */
  foodName: string;
  /** Cantidad tal como la escribió el usuario. */
  quantity: number;
  unit: 'g' | 'ml' | 'portion';
  portionName?: string;
  /** Gramos resueltos (lo que se usa en los cálculos). */
  grams: number;
}

/** Estado de sincronización, preparado para cuando las recetas se suban a la nube. */
export type SyncState = 'local' | 'pending' | 'synced';

export interface Recipe {
  id: string;
  name: string;
  description?: string;
  ingredients: RecipeIngredient[];
  /** Raciones que salen de la receta (>= 1). */
  servings: number;
  /** Peso final cocinado en gramos; si falta se usa la suma de ingredientes. */
  cookedWeightG?: number;
  /** Nutrientes por 100 g de receta cocinada, calculados al guardar (mismo formato que un alimento). */
  nutrients: Partial<Record<NutrientId, NutrientValue>>;
  tags: FoodTag[];
  completeness: number;
  createdAt: number;
  updatedAt: number;
  /** Borrado lógico, para poder propagar el borrado a la nube más adelante. */
  deletedAt?: number;
  syncState: SyncState;
  /** Se incrementa en cada cambio; sirve para resolver conflictos al sincronizar. */
  rev: number;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type QuantityUnit = 'g' | 'ml' | 'portion' | 'serving';

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD (hora local)
  mealSlot: MealSlot;
  foodId?: string;
  recipeId?: string;
  name: string;
  quantity: number;
  unit: QuantityUnit;
  portionName?: string;
  grams: number;
  gramsApproximate?: boolean;
  /** Copia de los nutrientes de la cantidad consumida (no por 100 g). El historial no cambia al actualizar el dataset. */
  nutrients: Partial<Record<NutrientId, number | null>>;
}

export type Sex = 'male' | 'female';
/** Niveles de actividad física (PAL) usados por EFSA: 1,4 / 1,6 / 1,8 / 2,0. */
export type ActivityLevel = 'low' | 'moderate' | 'high' | 'very_high';

export interface UserProfile {
  sex: Sex;
  birthDate: string; // YYYY-MM-DD
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  /** Solo mujeres: afecta al hierro (EFSA distingue pre y posmenopausia). Si falta, se estima por edad (>= 50 años). */
  postmenopausal?: boolean;
  energyTargetKcal?: number; // si el usuario lo fija a mano
  dietType?: DietTypeId;
  excludedFoodIds?: string[];
  excludedCategories?: string[];
}

export type TargetType = 'PRI' | 'AI' | 'RI' | 'SSI' | 'UL' | 'user' | 'estimate';

export interface NutrientTarget {
  nutrientId: NutrientId;
  /** Valor mínimo deseable (p. ej. límite inferior de un RI en % de energía). */
  min?: number;
  /** Objetivo a alcanzar. */
  target?: number;
  /** Máximo que no conviene superar (UL o límite superior de un rango). */
  max?: number;
  type: TargetType;
  origin: 'efsa' | 'user' | 'estimate';
  reference?: string; // URL de la opinión científica
  note?: string;
}

export type NutrientStatus = 'below' | 'near' | 'in_range' | 'above_max' | 'no_data' | 'no_target';

export interface DailyNutrientSummary {
  nutrientId: NutrientId;
  total: number; // suma de valores conocidos
  /** Proporción de gramos consumidos con valor conocido (0-1). */
  coverage: number;
  atLeast: boolean; // true si la cobertura < 0.8 y el total puede estar subestimado
  target?: NutrientTarget;
  status: NutrientStatus;
  /** total / target.target (o min), si aplica. */
  fractionOfTarget?: number;
}

export interface SourceConflict {
  key: string; // "<foodA>|<foodB>|<nutrient>"
  foodIds: string[];
  nutrientId: NutrientId;
  values: { sourceId: string; value: number }[];
  relativeDiff: number;
  status: 'pending' | 'resolved';
  decision?: { sourceId: string } | { method: 'mean' } | { value: number };
  note?: string;
}

export type DietTypeId =
  | 'omnivore'
  | 'mediterranean'
  | 'vegetarian'
  | 'vegan'
  | 'high_protein'
  | 'custom';

export interface MealPlanItem {
  foodId: string;
  grams: number;
}

export interface MealPlanDay {
  meals: Record<MealSlot, MealPlanItem[]>;
}

export interface MealPlan {
  id: string;
  name: string;
  dietType: DietTypeId;
  energyKcal: number;
  days: MealPlanDay[];
  createdAt: string;
}
