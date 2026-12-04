/**
 * Valores dietéticos de referencia (DRV) de EFSA para adultos sanos (>= 18 años).
 *
 * Fuente: EFSA DRV Finder, https://multimedia.efsa.europa.eu/drvs/index.htm
 * (datos descargados el 2026-11-30 de assets/data/languages/en/data.json, población "Adults").
 * Cada valor enlaza a su opinión científica. No se incluyen embarazo, lactancia ni menores:
 * FitApp está pensada en esta fase solo para adultos sanos.
 *
 * Notas de interpretación (decisiones de FitApp, no de EFSA):
 * - Los UL de magnesio, folato (ácido fólico), niacina y vitamina A (retinol preformado) se refieren
 *   a suplementos o a formas concretas. FitApp suma alimentos y equivalentes totales, así que no
 *   los usa como máximo para no dar avisos falsos; se guardan en `ulNote`.
 * - El zinc depende del fitato de la dieta (LPI). Por defecto se usa LPI 600 mg/día.
 * - El hierro en mujeres depende de la menopausia: 16 mg (premenopausia) u 11 mg (posmenopausia).
 */
import type { NutrientId, NutrientTarget, Sex, UserProfile } from './types';

const OP = {
  carbs: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2010.1462',
  fats: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2010.1461',
  protein: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2012.2557',
  energy: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2013.3005',
  calcium: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4101',
  copper: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4253',
  iodine: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3660',
  iron: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4254',
  magnesium: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4186',
  manganese: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2013.3419',
  phosphorus: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4185',
  potassium: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2016.4592',
  selenium: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3846',
  sodium: 'https://efsa.onlinelibrary.wiley.com/doi/full/10.2903/j.efsa.2019.5778',
  zinc: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3844',
  biotin: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3580',
  choline: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2016.4484',
  b12: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4150',
  folate: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3893',
  niacin: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3759',
  pantothenic: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2014.3581',
  riboflavin: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2017.4919',
  thiamin: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2016.4653',
  vitA: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4028',
  b6: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2016.4485',
  vitC: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2013.3418',
  vitD: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2016.4547',
  vitE: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4149',
  vitK: 'https://onlinelibrary.wiley.com/doi/10.2903/j.efsa.2017.4780',
};

export const KJ_PER_MJ = 1000;
export const KCAL_PER_MJ = 238.83;

/** Valores PAL que EFSA usa para tabular las necesidades de energía de adultos. */
export const PAL: Record<UserProfile['activity'], number> = {
  low: 1.4,
  moderate: 1.6,
  high: 1.8,
  very_high: 2.0,
};

export function ageOn(birthDate: string, on: Date = new Date()): number {
  const b = new Date(birthDate + 'T00:00:00');
  let age = on.getFullYear() - b.getFullYear();
  const m = on.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < b.getDate())) age--;
  return age;
}

/**
 * Metabolismo basal (MJ/día) con las ecuaciones de Henry (2005), que EFSA usa en su opinión
 * sobre energía (2013). Peso en kg, altura en m.
 */
export function henryBmrMJ(sex: Sex, age: number, weightKg: number, heightM: number): number {
  const W = weightKg;
  const H = heightM;
  if (sex === 'male') {
    if (age < 30) return 0.06 * W + 1.31 * H + 0.473;
    if (age < 60) return 0.0476 * W + 2.26 * H - 0.574;
    return 0.0478 * W + 2.26 * H - 1.07;
  }
  if (age < 30) return 0.0433 * W + 2.57 * H - 1.18;
  if (age < 60) return 0.0342 * W + 2.1 * H - 0.0486;
  return 0.0356 * W + 1.76 * H + 0.0448;
}

/**
 * Estimación orientativa de la energía diaria (kcal) = metabolismo basal (Henry) × PAL.
 * EFSA advierte de que estos valores son medias de grupo y de uso limitado para individuos;
 * la app debe mostrarlo y permitir que el usuario (o su profesional) lo cambie.
 */
export function estimateEnergyKcal(profile: UserProfile, on: Date = new Date()): number {
  const age = ageOn(profile.birthDate, on);
  const bmr = henryBmrMJ(profile.sex, age, profile.weightKg, profile.heightCm / 100);
  return Math.round(bmr * PAL[profile.activity] * KCAL_PER_MJ);
}

export interface TargetOptions {
  on?: Date;
  /** Ingesta de fitato (mg/día) para el zinc: 300, 600, 900 o 1200. Por defecto 600. */
  phytateMgPerDay?: 300 | 600 | 900 | 1200;
}

const ZINC_PRI: Record<Sex, Record<300 | 600 | 900 | 1200, number>> = {
  male: { 300: 9.4, 600: 11.7, 900: 14, 1200: 16.3 },
  female: { 300: 7.5, 600: 9.3, 900: 11, 1200: 12.7 },
};

function t(
  nutrientId: NutrientId,
  type: NutrientTarget['type'],
  ref: string,
  v: { min?: number; target?: number; max?: number },
  note?: string,
): NutrientTarget {
  return { nutrientId, type, origin: 'efsa', reference: ref, ...v, ...(note ? { note } : {}) };
}

/**
 * Objetivos diarios por defecto para un adulto sano según EFSA, ajustados a sexo, edad y,
 * cuando procede, al peso y a la energía. Lanza un error para menores de 18 años.
 */
export function efsaTargets(profile: UserProfile, opts: TargetOptions = {}): NutrientTarget[] {
  const on = opts.on ?? new Date();
  const age = ageOn(profile.birthDate, on);
  if (age < 18) throw new Error('FitApp solo calcula objetivos para adultos (>= 18 años)');
  const male = profile.sex === 'male';
  const kcal = profile.energyTargetKcal ?? estimateEnergyKcal(profile, on);
  const mj = kcal / KCAL_PER_MJ;
  const pctToG = (pct: number, kcalPerG: number) => (kcal * pct) / 100 / kcalPerG;
  const postmeno = profile.postmenopausal ?? age >= 50;
  const lpi = opts.phytateMgPerDay ?? 600;

  const out: NutrientTarget[] = [
    {
      nutrientId: 'energy_kcal',
      target: kcal,
      type: profile.energyTargetKcal ? 'user' : 'estimate',
      origin: profile.energyTargetKcal ? 'user' : 'estimate',
      reference: OP.energy,
      note: profile.energyTargetKcal
        ? 'Fijado por el usuario'
        : 'Estimación orientativa: metabolismo basal (Henry) × nivel de actividad (PAL), como en EFSA 2013',
    },
    t('protein', 'PRI', OP.protein, { target: 0.83 * profile.weightKg }, '0,83 g por kg de peso al día'),
    t('carbs', 'RI', OP.carbs, { min: pctToG(45, 4), max: pctToG(60, 4) }, '45–60 % de la energía'),
    t('fiber', 'AI', OP.carbs, { target: 25 }),
    t('fat', 'RI', OP.fats, { min: pctToG(20, 9), max: pctToG(35, 9) }, '20–35 % de la energía'),
    t('la', 'AI', OP.fats, { target: pctToG(4, 9) }, '4 % de la energía'),
    t('ala', 'AI', OP.fats, { target: pctToG(0.5, 9) }, '0,5 % de la energía'),
    t('epa_dha', 'AI', OP.fats, { target: 250 }),
    t('sodium', 'SSI', OP.sodium, { max: 2000 }, 'Ingesta segura y adecuada: 2 g de sodio al día (5 g de sal)'),
    t('calcium', 'PRI', OP.calcium, { target: age < 25 ? 1000 : 950, max: 2500 }),
    t('copper', 'AI', OP.copper, { target: male ? 1.6 : 1.3, max: 5 }),
    t('iodine', 'AI', OP.iodine, { target: 150, max: 600 }),
    t(
      'iron',
      'PRI',
      OP.iron,
      { target: male || postmeno ? 11 : 16 },
      male ? undefined : postmeno ? 'Mujeres posmenopáusicas' : 'Mujeres premenopáusicas',
    ),
    t('magnesium', 'AI', OP.magnesium, { target: male ? 350 : 300 }, 'El UL de 250 mg solo aplica a suplementos'),
    t('manganese', 'AI', OP.manganese, { target: 3 }),
    t('phosphorus', 'AI', OP.phosphorus, { target: 550 }),
    t('potassium', 'AI', OP.potassium, { target: 3500 }),
    t('selenium', 'AI', OP.selenium, { target: 70, max: 255 }),
    t('zinc', 'PRI', OP.zinc, { target: ZINC_PRI[profile.sex][lpi], max: 25 }, `Con ingesta de fitato de ${lpi} mg/día`),
    t('vit_a', 'PRI', OP.vitA, { target: male ? 750 : 650 }, 'µg RE. El UL de 3000 µg solo aplica al retinol preformado'),
    t('vit_d', 'AI', OP.vitD, { target: 15, max: 100 }),
    t('vit_e', 'AI', OP.vitE, { target: male ? 13 : 11, max: 300 }),
    t('vit_k', 'AI', OP.vitK, { target: 70 }),
    t('vit_c', 'PRI', OP.vitC, { target: male ? 110 : 95 }),
    t('vit_b1', 'PRI', OP.thiamin, { target: 0.1 * mj }, '0,1 mg por MJ de energía'),
    t('vit_b2', 'PRI', OP.riboflavin, { target: 1.6 }),
    t(
      'vit_b3',
      'PRI',
      OP.niacin,
      { target: 1.6 * mj },
      '1,6 mg NE por MJ. Los alimentos dan niacina preformada; el triptófano no se cuenta, así que el total puede quedarse corto',
    ),
    t('vit_b5', 'AI', OP.pantothenic, { target: 5 }),
    t('vit_b6', 'PRI', OP.b6, { target: male ? 1.7 : 1.6, max: 12 }),
    t('vit_b7', 'AI', OP.biotin, { target: 40 }),
    t('vit_b9', 'PRI', OP.folate, { target: 330 }, 'µg DFE. El UL de 1000 µg solo aplica al ácido fólico añadido'),
    t('vit_b12', 'AI', OP.b12, { target: 4 }),
    t('choline', 'AI', OP.choline, { target: 400 }),
  ];
  return out;
}
