import type { SetLog } from './types';

/** Series que cuentan para volumen y récords (excluye calentamiento y series sin completar). */
export function isWorkingSet(s: SetLog): boolean {
  return s.completed && s.setType !== 'warmup';
}

/** Volumen = suma de peso × repeticiones de las series efectivas. */
export function volumeKg(sets: SetLog[]): number {
  return sets
    .filter(isWorkingSet)
    .reduce((acc, s) => acc + (s.weightKg ?? 0) * (s.reps ?? 0), 0);
}

/**
 * 1RM estimado con la fórmula de Epley: peso × (1 + reps / 30).
 * Es una estimación orientativa; con más de 12 repeticiones pierde precisión, por eso devuelve undefined.
 */
export function estimatedOneRepMax(weightKg: number | undefined, reps: number | undefined): number | undefined {
  if (!weightKg || !reps || reps < 1 || reps > 12) return undefined;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export interface PersonalRecords {
  maxWeightKg?: number;
  maxReps?: number;
  bestEstimated1RM?: number;
  maxSessionVolumeKg?: number;
}

/** Calcula los récords de un ejercicio a partir de todas sus series, agrupadas por sesión. */
export function personalRecords(sets: SetLog[]): PersonalRecords {
  const working = sets.filter(isWorkingSet);
  const pr: PersonalRecords = {};
  const volumeBySession = new Map<string, number>();
  for (const s of working) {
    if (s.weightKg !== undefined && (pr.maxWeightKg === undefined || s.weightKg > pr.maxWeightKg)) {
      pr.maxWeightKg = s.weightKg;
    }
    if (s.reps !== undefined && (pr.maxReps === undefined || s.reps > pr.maxReps)) {
      pr.maxReps = s.reps;
    }
    const e1rm = estimatedOneRepMax(s.weightKg, s.reps);
    if (e1rm !== undefined && (pr.bestEstimated1RM === undefined || e1rm > pr.bestEstimated1RM)) {
      pr.bestEstimated1RM = e1rm;
    }
    volumeBySession.set(s.sessionId, (volumeBySession.get(s.sessionId) ?? 0) + (s.weightKg ?? 0) * (s.reps ?? 0));
  }
  for (const v of volumeBySession.values()) {
    if (v > 0 && (pr.maxSessionVolumeKg === undefined || v > pr.maxSessionVolumeKg)) pr.maxSessionVolumeKg = v;
  }
  return pr;
}

/** Devuelve qué récords de `previous` supera la sesión `current`. */
export function newRecords(previous: PersonalRecords, current: PersonalRecords): (keyof PersonalRecords)[] {
  const keys: (keyof PersonalRecords)[] = ['maxWeightKg', 'maxReps', 'bestEstimated1RM', 'maxSessionVolumeKg'];
  return keys.filter((k) => current[k] !== undefined && (previous[k] === undefined || current[k]! > previous[k]!));
}

export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}
