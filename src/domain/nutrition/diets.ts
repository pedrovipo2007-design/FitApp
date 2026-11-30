/**
 * Tipos de dieta y generador sencillo de planes de comidas.
 *
 * Cada tipo de dieta es un perfil de reglas (exclusiones, preferencias y ajustes de objetivos) sobre
 * el mismo motor. Son patrones de alimentación generales para adultos sanos; FitApp no genera
 * dietas terapéuticas.
 */
import { NUTRIENT_BY_ID } from './nutrients';
import { scaleFood } from './units';
import type {
  DietTypeId,
  Food,
  FoodCategory,
  FoodTag,
  MealPlan,
  MealPlanDay,
  MealPlanItem,
  MealSlot,
  NutrientId,
  NutrientTarget,
} from './types';

export interface DietType {
  id: DietTypeId;
  name: string;
  description: string;
  excludeTags: FoodTag[];
  /** Multiplicador de preferencia por categoría (1 = neutro, > 1 favorece, < 1 penaliza). */
  categoryWeights: Partial<Record<FoodCategory, number>>;
  tagWeights: Partial<Record<FoodTag, number>>;
  /** Ajustes sobre los objetivos EFSA. */
  adjustTargets?: (targets: NutrientTarget[], weightKg: number) => NutrientTarget[];
  /** Nutrientes a vigilar especialmente en este patrón, con el aviso a mostrar. */
  watch: { nutrientId: NutrientId; note: string }[];
}

export const DIET_TYPES: Record<DietTypeId, DietType> = {
  omnivore: {
    id: 'omnivore',
    name: 'Omnívora equilibrada',
    description: 'Objetivos de EFSA sin exclusiones.',
    excludeTags: [],
    categoryWeights: {},
    tagWeights: { ultra_processed: 0.5 },
    watch: [],
  },
  mediterranean: {
    id: 'mediterranean',
    name: 'Mediterránea',
    description:
      'Prioriza verduras, legumbres, fruta, cereales integrales, frutos secos, pescado y aceite de oliva; limita carne roja y procesados.',
    excludeTags: [],
    categoryWeights: { vegetables: 1.5, legumes: 1.5, fruits: 1.3, nuts_seeds: 1.2, fish_seafood: 1.3, sweets: 0.4 },
    tagWeights: { whole_grain: 1.4, olive_oil: 1.5, red_meat: 0.4, processed_meat: 0.2, ultra_processed: 0.3 },
    watch: [],
  },
  vegetarian: {
    id: 'vegetarian',
    name: 'Vegetariana (ovolactovegetariana)',
    description: 'Sin carne ni pescado. Incluye lácteos y huevos.',
    excludeTags: ['meat', 'fish', 'seafood'],
    categoryWeights: { legumes: 1.4, vegetables: 1.3, nuts_seeds: 1.2 },
    tagWeights: { whole_grain: 1.3, ultra_processed: 0.5 },
    watch: [
      { nutrientId: 'iron', note: 'El hierro de origen vegetal se absorbe peor.' },
      { nutrientId: 'zinc', note: 'Las dietas ricas en fitatos aumentan las necesidades de zinc.' },
      { nutrientId: 'vit_b12', note: 'La B12 depende de lácteos y huevos.' },
      { nutrientId: 'epa_dha', note: 'Sin pescado, EPA y DHA suelen quedarse muy por debajo.' },
    ],
  },
  vegan: {
    id: 'vegan',
    name: 'Vegana',
    description: 'Sin ningún alimento de origen animal.',
    excludeTags: ['animal', 'meat', 'fish', 'seafood', 'dairy', 'egg', 'honey'],
    categoryWeights: { legumes: 1.5, vegetables: 1.3, nuts_seeds: 1.3 },
    tagWeights: { whole_grain: 1.3, soy: 1.2, ultra_processed: 0.5 },
    watch: [
      {
        nutrientId: 'vit_b12',
        note: 'La vitamina B12 no se cubre con alimentos vegetales sin enriquecer. Consulta con un profesional sanitario.',
      },
      { nutrientId: 'iodine', note: 'El yodo puede quedarse corto sin lácteos ni pescado.' },
      { nutrientId: 'calcium', note: 'Revisa el calcio si no tomas alimentos enriquecidos.' },
      { nutrientId: 'vit_d', note: 'La vitamina D apenas está en alimentos vegetales.' },
      { nutrientId: 'epa_dha', note: 'EPA y DHA están casi ausentes en alimentos vegetales.' },
    ],
  },
  high_protein: {
    id: 'high_protein',
    name: 'Alta en proteínas',
    description:
      'Proteínas hasta 1,66 g/kg de peso (el doble de la PRI, nivel que EFSA considera seguro para adultos), dentro de los rangos de referencia.',
    excludeTags: [],
    categoryWeights: { legumes: 1.3, eggs: 1.3, fish_seafood: 1.3, dairy: 1.2, meat: 1.2, sweets: 0.4 },
    tagWeights: { processed_meat: 0.3, ultra_processed: 0.4 },
    adjustTargets: (targets, weightKg) =>
      targets.map((t) =>
        t.nutrientId === 'protein'
          ? { ...t, target: 1.66 * weightKg, note: '2 × PRI (1,66 g/kg), nivel considerado seguro por EFSA', origin: 'estimate' }
          : t,
      ),
    watch: [],
  },
  custom: {
    id: 'custom',
    name: 'Personalizada',
    description: 'El usuario elige exclusiones (alimentos, grupos o alérgenos) y preferencias.',
    excludeTags: [],
    categoryWeights: {},
    tagWeights: {},
    watch: [],
  },
};

export interface DietOptions {
  dietType: DietTypeId;
  excludeTags?: FoodTag[];
  excludeFoodIds?: string[];
  excludeCategories?: FoodCategory[];
}

export function allowedFoods(foods: Food[], o: DietOptions): Food[] {
  const d = DIET_TYPES[o.dietType];
  const tags = new Set([...d.excludeTags, ...(o.excludeTags ?? [])]);
  const ids = new Set(o.excludeFoodIds ?? []);
  const cats = new Set(o.excludeCategories ?? []);
  return foods.filter(
    (f) => !ids.has(f.id) && !cats.has(f.category) && !f.tags.some((t) => tags.has(t)) && f.nutrients.energy_kcal?.v != null,
  );
}

export function preferenceWeight(food: Food, dietType: DietTypeId): number {
  const d = DIET_TYPES[dietType];
  let w = d.categoryWeights[food.category] ?? 1;
  for (const t of food.tags) w *= d.tagWeights[t] ?? 1;
  return w;
}

/** Estructura de cada comida: qué categorías la componen y qué parte de la energía diaria aporta. */
export const MEAL_TEMPLATE: Record<MealSlot, { share: number; slots: FoodCategory[][] }> = {
  breakfast: { share: 0.25, slots: [['cereals'], ['dairy', 'nuts_seeds'], ['fruits']] },
  lunch: {
    share: 0.35,
    slots: [['legumes', 'meat', 'fish_seafood', 'eggs'], ['cereals'], ['vegetables'], ['fats_oils']],
  },
  dinner: { share: 0.3, slots: [['fish_seafood', 'eggs', 'legumes', 'meat'], ['vegetables'], ['cereals'], ['fats_oils']] },
  snack: { share: 0.1, slots: [['fruits', 'nuts_seeds', 'dairy']] },
};

/** Generador de números pseudoaleatorios con semilla, para que un plan sea reproducible. */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export interface GenerateOptions extends DietOptions {
  energyKcal: number;
  targets: NutrientTarget[];
  days?: number;
  seed?: number;
  name?: string;
}

/**
 * Generador sencillo (heurístico):
 * 1. Para cada comida y hueco de la plantilla, elige un alimento permitido de esas categorías,
 *    ponderando por la preferencia del tipo de dieta y por lo que aporta a los nutrientes con objetivo.
 * 2. Reparte la energía de la comida entre los huecos y calcula los gramos (limitados a porciones razonables).
 * 3. Ajusta todas las cantidades del día con un único factor para acercarse a la energía objetivo.
 * Más adelante se puede sustituir por un optimizador (programación lineal) con la misma interfaz.
 */
export function generateMealPlan(foods: Food[], o: GenerateOptions): MealPlan {
  const rand = seededRandom(o.seed ?? Date.now());
  const pool = allowedFoods(foods, o);
  const goals = o.targets.filter((t) => (t.target ?? t.min) !== undefined && t.nutrientId !== 'energy_kcal');
  const density = (f: Food) => {
    // Aporte de micronutrientes por cada 100 kcal, como fracción de los objetivos.
    const kcal = f.nutrients.energy_kcal?.v ?? 0;
    if (kcal <= 0) return 0;
    let s = 0;
    for (const t of goals) {
      const v = f.nutrients[t.nutrientId]?.v;
      const goal = (t.target ?? t.min)!;
      if (v != null && goal > 0) s += Math.min(1, (v / kcal) * 100 / goal);
    }
    return s / Math.max(goals.length, 1);
  };
  const pick = (cats: FoodCategory[], used: Set<string>): Food | undefined => {
    const cands = pool.filter((f) => cats.includes(f.category) && !used.has(f.id));
    if (!cands.length) return undefined;
    const weights = cands.map((f) => preferenceWeight(f, o.dietType) * (0.2 + density(f)) * (0.5 + f.completeness));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = rand() * total;
    for (let i = 0; i < cands.length; i++) {
      r -= weights[i];
      if (r <= 0) return cands[i];
    }
    return cands[cands.length - 1];
  };
  const MAX_G: Partial<Record<FoodCategory, number>> = { fats_oils: 20, nuts_seeds: 40, sweets: 30 };
  const days: MealPlanDay[] = [];
  for (let d = 0; d < (o.days ?? 1); d++) {
    const used = new Set<string>();
    const meals = {} as Record<MealSlot, MealPlanItem[]>;
    for (const [slot, tpl] of Object.entries(MEAL_TEMPLATE) as [MealSlot, (typeof MEAL_TEMPLATE)[MealSlot]][]) {
      const items: MealPlanItem[] = [];
      const kcalPerSlot = (o.energyKcal * tpl.share) / tpl.slots.length;
      for (const cats of tpl.slots) {
        const f = pick(cats, used);
        if (!f) continue;
        used.add(f.id);
        const kcal100 = f.nutrients.energy_kcal!.v!;
        const grams = Math.min((kcalPerSlot / Math.max(kcal100, 1)) * 100, MAX_G[f.category] ?? 350);
        items.push({ foodId: f.id, grams: Math.round(grams) });
      }
      meals[slot] = items;
    }
    // Ajuste global de energía.
    const byId = new Map(pool.map((f) => [f.id, f]));
    const dayKcal = Object.values(meals)
      .flat()
      .reduce((s, it) => s + ((byId.get(it.foodId)!.nutrients.energy_kcal!.v ?? 0) * it.grams) / 100, 0);
    const k = dayKcal > 0 ? o.energyKcal / dayKcal : 1;
    for (const items of Object.values(meals)) for (const it of items) it.grams = Math.max(5, Math.round(it.grams * k));
    days.push({ meals });
  }
  return {
    id: `plan-${Math.floor(rand() * 1e9).toString(36)}`,
    name: o.name ?? DIET_TYPES[o.dietType].name,
    dietType: o.dietType,
    energyKcal: o.energyKcal,
    days,
    createdAt: new Date().toISOString(),
  };
}

/** Nutrientes totales de un día de un plan, para comprobarlo con el panel de objetivos. */
export function planDayNutrients(day: MealPlanDay, foods: Map<string, Food>): Partial<Record<NutrientId, number | null>> {
  const out: Partial<Record<NutrientId, number | null>> = {};
  for (const it of Object.values(day.meals).flat()) {
    const f = foods.get(it.foodId);
    if (!f) continue;
    for (const [id, v] of Object.entries(scaleFood(f, it.grams)) as [NutrientId, number | null][]) {
      if (!(id in NUTRIENT_BY_ID)) continue;
      if (v === null) out[id] = out[id] ?? null;
      else out[id] = (out[id] ?? 0) + v;
    }
  }
  return out;
}
