import { NUTRIENTS } from './nutrients';
import type { Food, NutrientId, NutrientTarget, SourceConflict } from './types';

/** Diferencia relativa a partir de la cual se considera significativa (25 %). */
export const RELATIVE_DIFF_THRESHOLD = 0.25;
/** Solo se marca si el valor mayor supera este porcentaje del objetivo diario en 100 g (5 %). */
export const MIN_SHARE_OF_TARGET = 0.05;

export interface ConflictOptions {
  relativeThreshold?: number;
  minShareOfTarget?: number;
  /** Objetivos de referencia para decidir si una diferencia es relevante. */
  referenceTargets: NutrientTarget[];
}

export function relativeDiff(a: number, b: number): number {
  const hi = Math.max(Math.abs(a), Math.abs(b));
  return hi === 0 ? 0 : Math.abs(a - b) / hi;
}

/**
 * Compara alimentos equivalentes de fuentes distintas y devuelve las diferencias significativas.
 * Un valor desconocido en una fuente no es una discrepancia (no hay nada que comparar).
 */
export function findConflicts(pairs: [Food, Food][], opts: ConflictOptions): SourceConflict[] {
  const rel = opts.relativeThreshold ?? RELATIVE_DIFF_THRESHOLD;
  const share = opts.minShareOfTarget ?? MIN_SHARE_OF_TARGET;
  const targetOf = new Map(opts.referenceTargets.map((t) => [t.nutrientId, t.target ?? t.min ?? t.max]));
  const out: SourceConflict[] = [];
  for (const [a, b] of pairs) {
    for (const n of NUTRIENTS) {
      const id: NutrientId = n.id;
      const va = a.nutrients[id]?.v;
      const vb = b.nutrients[id]?.v;
      if (va == null || vb == null) continue;
      const d = relativeDiff(va, vb);
      if (d <= rel) continue;
      const goal = targetOf.get(id);
      // Sin objetivo (p. ej. azúcares) se compara contra un umbral absoluto: 1 g o 1 mg/µg/kcal según unidad.
      const relevant = goal ? Math.max(va, vb) >= goal * share : Math.abs(va - vb) >= 1;
      if (!relevant) continue;
      out.push({
        key: `${a.id}|${b.id}|${id}`,
        foodIds: [a.id, b.id],
        nutrientId: id,
        values: [
          { sourceId: a.sourceId, value: va },
          { sourceId: b.sourceId, value: vb },
        ],
        relativeDiff: d,
        status: 'pending',
      });
    }
  }
  return out;
}

/** Aplica las decisiones de Pedro (o del revisor) a un alimento fusionado. */
export function resolveValue(c: SourceConflict): number | undefined {
  if (c.status !== 'resolved' || !c.decision) return undefined;
  const d = c.decision;
  if ('value' in d) return d.value;
  if ('method' in d) return c.values.reduce((s, x) => s + x.value, 0) / c.values.length;
  return c.values.find((x) => x.sourceId === d.sourceId)?.value;
}
