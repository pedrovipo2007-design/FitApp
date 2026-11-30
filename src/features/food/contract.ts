/**
 * Contrato PROVISIONAL de la UI con el dominio nutricional.
 * El modelo definitivo vive en `src/domain/nutrition/` (rama feat/nutrition-data).
 * Cuando se fusione, este archivo se sustituye por re-exportaciones de esos tipos.
 */
export type MealSlotId = 'desayuno' | 'comida' | 'merienda' | 'cena' | 'otros';

export const MEAL_SLOTS: { id: MealSlotId; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'comida', label: 'Comida' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'cena', label: 'Cena' },
  { id: 'otros', label: 'Otros' },
];

/** Entrada del diario. Guarda copia de nutrientes (D9) para que el historial no cambie al actualizar datos. */
export interface FoodLogEntry {
  id: string;
  /** Fecha local YYYY-MM-DD */
  date: string;
  mealSlot: MealSlotId;
  foodId: string;
  foodName: string;
  quantity: number;
  unit: string;
  grams: number;
  /** nutrientId → cantidad total de la entrada; null = dato desconocido (≠ 0) */
  nutrientSnapshot: Record<string, number | null>;
  createdAt: number;
}

export type NutrientStatus = 'below' | 'near' | 'in_range' | 'above_max' | 'no_data';

/** Resumen por nutriente que devolverá el dominio nutricional (acordado con ese thread). */
export interface DailyNutrientSummaryItem {
  nutrientId: string;
  label: string;
  unit: string;
  group: 'macro' | 'vitamin' | 'mineral' | 'other';
  total: number;
  target?: number;
  min?: number;
  max?: number;
  /** 0–1: fracción de gramos del día con dato conocido. < 0,8 se muestra como "al menos X" (D10). */
  coverage: number;
  status: NutrientStatus;
}
