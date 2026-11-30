export type BodyMetricType = 'weight' | 'waist' | 'hip' | 'chest' | 'arm' | 'thigh' | 'neck' | 'body_fat';

export interface BodyMetric {
  id: string;
  /** Fecha local YYYY-MM-DD */
  date: string;
  type: BodyMetricType;
  value: number;
  unit: 'kg' | 'cm' | '%';
  createdAt: number;
}

export const BODY_METRICS: Record<BodyMetricType, { label: string; unit: BodyMetric['unit']; min: number; max: number }> = {
  weight: { label: 'Peso', unit: 'kg', min: 25, max: 350 },
  waist: { label: 'Cintura', unit: 'cm', min: 30, max: 250 },
  hip: { label: 'Cadera', unit: 'cm', min: 30, max: 250 },
  chest: { label: 'Pecho', unit: 'cm', min: 30, max: 250 },
  arm: { label: 'Brazo', unit: 'cm', min: 10, max: 100 },
  thigh: { label: 'Muslo', unit: 'cm', min: 20, max: 150 },
  neck: { label: 'Cuello', unit: 'cm', min: 20, max: 80 },
  body_fat: { label: '% grasa corporal', unit: '%', min: 2, max: 70 },
};
