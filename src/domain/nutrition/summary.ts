import { NUTRIENTS } from './nutrients';
import { sodiumMgToSaltG } from './units';
import type { DailyNutrientSummary, FoodLogEntry, NutrientId, NutrientStatus, NutrientTarget } from './types';

/** Por debajo de esta cobertura el total se muestra como "al menos X". */
export const MIN_RELIABLE_COVERAGE = 0.8;
/** Por debajo de esta fracción del objetivo el estado es "por debajo". */
export const BELOW_FRACTION = 0.7;

export function statusFor(total: number, coverage: number, target?: NutrientTarget): {
  status: NutrientStatus;
  fraction?: number;
} {
  if (coverage === 0) return { status: 'no_data' };
  if (!target) return { status: 'no_target' };
  if (target.max !== undefined && total > target.max) {
    const ref = target.target ?? target.min;
    return { status: 'above_max', fraction: ref ? total / ref : total / target.max };
  }
  const goal = target.target ?? target.min;
  if (goal === undefined) {
    // Solo límite (p. ej. sodio): por debajo del máximo está en rango.
    return { status: 'in_range', fraction: target.max ? total / target.max : undefined };
  }
  const fraction = goal > 0 ? total / goal : 1;
  if (fraction < BELOW_FRACTION) return { status: 'below', fraction };
  if (fraction < 1) return { status: 'near', fraction };
  return { status: 'in_range', fraction };
}

/**
 * Resumen "nutrientes del día frente a objetivos".
 * Para cada nutriente: total conocido, cobertura (gramos con dato / gramos totales) y estado.
 * Un nutriente desconocido nunca cuenta como 0.
 */
export function summarizeDay(entries: FoodLogEntry[], targets: NutrientTarget[]): DailyNutrientSummary[] {
  const byId = new Map(targets.map((t) => [t.nutrientId, t]));
  const totalGrams = entries.reduce((s, e) => s + e.grams, 0);
  return NUTRIENTS.map((n) => {
    let total = 0;
    let knownGrams = 0;
    for (const e of entries) {
      let v = e.nutrients[n.id];
      if ((v === undefined || v === null) && n.id === 'salt') {
        const na = e.nutrients.sodium;
        v = na === undefined || na === null ? v : sodiumMgToSaltG(na);
      }
      if (v !== undefined && v !== null) {
        total += v;
        knownGrams += e.grams;
      }
    }
    // Día vacío: no hay nada desconocido, así que la cobertura es completa y el total es 0.
    const coverage = totalGrams > 0 ? knownGrams / totalGrams : 1;
    const target = byId.get(n.id);
    const { status, fraction } = statusFor(total, coverage, target);
    return {
      nutrientId: n.id,
      total,
      coverage,
      atLeast: coverage > 0 && coverage < MIN_RELIABLE_COVERAGE,
      target,
      status,
      fractionOfTarget: fraction,
    };
  });
}

/** Lo que falta para llegar al objetivo de cada nutriente (solo nutrientes con objetivo y datos fiables). */
export function remainingNeeds(summary: DailyNutrientSummary[]): Partial<Record<NutrientId, number>> {
  const out: Partial<Record<NutrientId, number>> = {};
  for (const s of summary) {
    const goal = s.target?.target ?? s.target?.min;
    if (goal === undefined || s.status === 'no_target') continue;
    // Si faltan datos de lo consumido, no sabemos cuánto falta: no se sugiere nada para ese nutriente.
    if (s.coverage < MIN_RELIABLE_COVERAGE) continue;
    const missing = goal - s.total;
    if (missing > 0) out[s.nutrientId] = missing;
  }
  return out;
}
