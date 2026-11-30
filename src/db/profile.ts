export type Sex = 'female' | 'male';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'lose_fat' | 'maintain' | 'gain_muscle';

export interface UserProfile {
  id: 'me';
  birthYear: number;
  sex: Sex;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  defaultRestSec: number;
  /** Aceptó el aviso de que la app no sustituye a profesionales sanitarios. */
  disclaimerAcceptedAt: number;
  createdAt: number;
  updatedAt: number;
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentario',
  light: 'Ligero (1–3 días/semana)',
  moderate: 'Moderado (3–5 días/semana)',
  active: 'Activo (6–7 días/semana)',
  very_active: 'Muy activo (trabajo físico o doble sesión)',
};

export const GOAL_LABELS: Record<Goal, string> = {
  lose_fat: 'Perder grasa',
  maintain: 'Mantener',
  gain_muscle: 'Ganar masa muscular',
};
