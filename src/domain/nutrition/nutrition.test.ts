import { describe, expect, it } from 'vitest';
import {
  ageOn,
  allowedFoods,
  efsaTargets,
  estimateEnergyKcal,
  findConflicts,
  generateMealPlan,
  henryBmrMJ,
  normalizeText,
  planDayNutrients,
  recipePer100g,
  resolveGrams,
  resolveValue,
  scaleFood,
  searchFoods,
  suggestFoods,
  summarizeDay,
  toCanonical,
  type FoodLogEntry,
} from './index';
import {
  ADULT_FEMALE,
  ADULT_MALE,
  ALL_FOODS,
  ALMONDS,
  BREAD,
  LENTILS,
  MILK,
  ON,
  ORANGE,
  SALMON,
  food,
} from './test-fixtures';

const entry = (id: string, f: typeof LENTILS, grams: number): FoodLogEntry => ({
  id,
  date: '2026-11-30',
  mealSlot: 'lunch',
  foodId: f.id,
  name: f.name,
  quantity: grams,
  unit: 'g',
  grams,
  nutrients: scaleFood(f, grams),
});

describe('unidades', () => {
  it('convierte masas, energía y UI de vitamina D a la unidad canónica', () => {
    expect(toCanonical(1, 'g', 'calcium')).toBe(1000);
    expect(toCanonical(500, 'µg', 'iron')).toBeCloseTo(0.5);
    expect(toCanonical(418.4, 'kJ', 'energy_kcal')).toBeCloseTo(100);
    expect(toCanonical(400, 'IU', 'vit_d')).toBeCloseTo(10);
    expect(() => toCanonical(1, 'IU', 'iron')).toThrow();
  });

  it('resuelve gramos desde g, ml y porciones', () => {
    expect(resolveGrams(MILK, 200, 'ml')).toEqual({ grams: 206, approximate: false });
    expect(resolveGrams(ORANGE, 100, 'ml')).toEqual({ grams: 100, approximate: true });
    expect(resolveGrams(ALMONDS, 2, 'portion', '1 puñado').grams).toBe(60);
    expect(() => resolveGrams(ALMONDS, 1, 'portion', 'no existe')).toThrow();
  });

  it('escala nutrientes y mantiene null como desconocido', () => {
    const s = scaleFood(SALMON, 150);
    expect(s.protein).toBeCloseTo(30);
    expect(s.iodine).toBeNull();
  });

  it('calcula una receta y deja null si un ingrediente no tiene el dato', () => {
    const foods = new Map(ALL_FOODS.map((f) => [f.id, f]));
    const r = recipePer100g(
      { id: 'r', name: 'Lentejas con pan', servings: 2, ingredients: [{ foodId: LENTILS.id, grams: 300 }, { foodId: BREAD.id, grams: 100 }] },
      foods,
    );
    expect(r.energy_kcal).toBeCloseTo((116 * 3 + 247) / 4);
    expect(r.sodium).toBeNull(); // las lentejas no tienen sodio en el fixture
  });
});

describe('objetivos EFSA', () => {
  it('calcula la edad correctamente', () => {
    expect(ageOn('1996-05-10', ON)).toBe(30);
    expect(ageOn('2008-12-01', ON)).toBe(17);
  });

  it('estima la energía con Henry × PAL', () => {
    const bmr = henryBmrMJ('male', 30, 70, 1.75);
    expect(bmr).toBeCloseTo(0.0476 * 70 + 2.26 * 1.75 - 0.574, 5);
    expect(estimateEnergyKcal(ADULT_MALE, ON)).toBe(Math.round(bmr * 1.6 * 238.83));
  });

  it('ajusta los objetivos a sexo, edad y peso', () => {
    const m = efsaTargets(ADULT_MALE, { on: ON });
    const f = efsaTargets(ADULT_FEMALE, { on: ON });
    const get = (ts: typeof m, id: string) => ts.find((t) => t.nutrientId === id)!;
    expect(get(m, 'protein').target).toBeCloseTo(0.83 * 70);
    expect(get(m, 'iron').target).toBe(11);
    expect(get(f, 'iron').target).toBe(16);
    expect(get(m, 'vit_c').target).toBe(110);
    expect(get(f, 'vit_c').target).toBe(95);
    expect(get(f, 'calcium').target).toBe(950); // 25 años: PRI de 25 años en adelante
  });

  it('usa el calcio de 18-24 años y el hierro posmenopáusico', () => {
    const young = efsaTargets({ ...ADULT_FEMALE, birthDate: '2004-01-01' }, { on: ON });
    expect(young.find((t) => t.nutrientId === 'calcium')!.target).toBe(1000);
    const older = efsaTargets({ ...ADULT_FEMALE, birthDate: '1970-01-01' }, { on: ON });
    expect(older.find((t) => t.nutrientId === 'iron')!.target).toBe(11);
  });

  it('rechaza menores de edad', () => {
    expect(() => efsaTargets({ ...ADULT_MALE, birthDate: '2010-01-01' }, { on: ON })).toThrow();
  });

  it('respeta la energía fijada por el usuario', () => {
    const t = efsaTargets({ ...ADULT_MALE, energyTargetKcal: 2000 }, { on: ON });
    const fat = t.find((x) => x.nutrientId === 'fat')!;
    expect(fat.min).toBeCloseTo((2000 * 0.2) / 9);
    expect(fat.max).toBeCloseTo((2000 * 0.35) / 9);
  });
});

describe('resumen diario', () => {
  const targets = efsaTargets({ ...ADULT_MALE, energyTargetKcal: 2500 }, { on: ON });

  it('suma valores conocidos y calcula la cobertura', () => {
    const s = summarizeDay([entry('1', SALMON, 150), entry('2', MILK, 250)], targets);
    const iodine = s.find((x) => x.nutrientId === 'iodine')!;
    expect(iodine.total).toBeCloseTo(50);
    expect(iodine.coverage).toBeCloseTo(250 / 400);
    expect(iodine.atLeast).toBe(true);
    const vitK = s.find((x) => x.nutrientId === 'vit_k')!;
    expect(vitK.status).toBe('no_data');
  });

  it('marca estados por debajo, cerca, en rango y por encima del máximo', () => {
    const s = summarizeDay([entry('1', ORANGE, 260)], targets);
    expect(s.find((x) => x.nutrientId === 'vit_c')!.status).toBe('in_range');
    const salty = food('t:sal', 'Sal', 'other', [], { sodium: 39000 });
    const s2 = summarizeDay([entry('1', salty, 10)], targets);
    expect(s2.find((x) => x.nutrientId === 'sodium')!.status).toBe('above_max');
    expect(s2.find((x) => x.nutrientId === 'salt')!.total).toBeCloseTo(9.75);
  });

  it('un día vacío tiene cobertura completa y todo por debajo', () => {
    const s = summarizeDay([], targets);
    expect(s.find((x) => x.nutrientId === 'protein')!.status).toBe('below');
  });
});

describe('búsqueda', () => {
  it('ignora tildes y prioriza recientes y favoritos', () => {
    expect(normalizeText('Salmón  Ahumado')).toBe('salmon ahumado');
    const r = searchFoods(ALL_FOODS, 'salmon');
    expect(r[0].id).toBe(SALMON.id);
    const r2 = searchFoods(ALL_FOODS, '', { recentIds: [ORANGE.id], favoriteIds: [BREAD.id], limit: 3 });
    expect(r2.map((f) => f.id).slice(0, 2)).toEqual([ORANGE.id, BREAD.id]);
  });
});

describe('sugerencias', () => {
  const targets = efsaTargets({ ...ADULT_MALE, energyTargetKcal: 2500 }, { on: ON });

  it('propone alimentos que aportan lo que falta, con motivo en datos', () => {
    const s = summarizeDay([entry('1', BREAD, 80)], targets);
    const sug = suggestFoods(s, ALL_FOODS, { limit: 5 });
    expect(sug.length).toBeGreaterThan(0);
    expect(sug.length).toBeLessThanOrEqual(5);
    expect(sug[0].reason).toMatch(/\+\d+ % de/);
  });

  it('respeta el tipo de dieta', () => {
    const s = summarizeDay([], targets);
    const sug = suggestFoods(s, ALL_FOODS, { dietType: 'vegan', limit: 10 });
    expect(sug.every((x) => !x.food.tags.includes('animal'))).toBe(true);
  });
});

describe('dietas', () => {
  it('filtra alimentos por tipo de dieta', () => {
    const veg = allowedFoods(ALL_FOODS, { dietType: 'vegetarian' }).map((f) => f.id);
    expect(veg).toContain(MILK.id);
    expect(veg).not.toContain(SALMON.id);
    const vegan = allowedFoods(ALL_FOODS, { dietType: 'vegan' }).map((f) => f.id);
    expect(vegan).not.toContain(MILK.id);
  });

  it('genera un plan reproducible cercano a la energía objetivo', () => {
    const targets = efsaTargets({ ...ADULT_MALE, energyTargetKcal: 2200 }, { on: ON });
    const plan = generateMealPlan(ALL_FOODS, { dietType: 'mediterranean', energyKcal: 2200, targets, seed: 42 });
    const plan2 = generateMealPlan(ALL_FOODS, { dietType: 'mediterranean', energyKcal: 2200, targets, seed: 42 });
    expect(plan.days[0]).toEqual(plan2.days[0]);
    const n = planDayNutrients(plan.days[0], new Map(ALL_FOODS.map((f) => [f.id, f])));
    expect(n.energy_kcal!).toBeGreaterThan(2200 * 0.9);
    expect(n.energy_kcal!).toBeLessThan(2200 * 1.1);
  });
});

describe('discrepancias entre fuentes', () => {
  const targets = efsaTargets(ADULT_MALE, { on: ON });
  const a = food('ciq:1', 'Lentejas', 'legumes', [], { iron: 3.3, protein: 9, vit_c: 1.5 }, [], { sourceId: 'ciqual' });
  const b = food('usda:1', 'Lentils', 'legumes', [], { iron: 2.2, protein: 9.2, vit_c: 0.1 }, [], { sourceId: 'usda' });

  it('marca solo diferencias grandes y relevantes', () => {
    const c = findConflicts([[a, b]], { referenceTargets: targets });
    expect(c.map((x) => x.nutrientId)).toEqual(['iron']); // vit C difiere mucho pero es < 5 % del objetivo
    expect(c[0].relativeDiff).toBeCloseTo(1.1 / 3.3);
  });

  it('aplica la decisión del revisor', () => {
    const [c] = findConflicts([[a, b]], { referenceTargets: targets });
    expect(resolveValue({ ...c, status: 'resolved', decision: { sourceId: 'usda' } })).toBe(2.2);
    expect(resolveValue({ ...c, status: 'resolved', decision: { method: 'mean' } })).toBeCloseTo(2.75);
  });
});
