import { fmtNumber } from '../../app/dates';
import { formatDuration } from '../../domain/training/metrics';
import type { SetLog, SetType, TrackingType } from '../../domain/training/types';

export type SetField = 'weightKg' | 'reps' | 'durationSec' | 'distanceM';

/** Campos que se registran en cada serie según el tipo de ejercicio. */
export const FIELDS_BY_TRACKING: Record<TrackingType, { field: SetField; label: string; step: number }[]> = {
  weight_reps: [{ field: 'weightKg', label: 'kg', step: 0.5 }, { field: 'reps', label: 'Reps', step: 1 }],
  bodyweight_reps: [{ field: 'weightKg', label: '± kg', step: 0.5 }, { field: 'reps', label: 'Reps', step: 1 }],
  duration: [{ field: 'durationSec', label: 'Seg', step: 5 }],
  distance_time: [{ field: 'distanceM', label: 'Metros', step: 10 }, { field: 'durationSec', label: 'Seg', step: 5 }],
  cardio_machine: [{ field: 'durationSec', label: 'Seg', step: 30 }, { field: 'distanceM', label: 'Metros', step: 10 }],
};

export const SET_TYPE_LABELS: Record<SetType, string> = { warmup: 'C', normal: 'N', drop: 'D', failure: 'F' };
export const SET_TYPE_NAMES: Record<SetType, string> = { warmup: 'Calentamiento', normal: 'Normal', drop: 'Drop set', failure: 'Al fallo' };

export function describeSet(s: SetLog, tracking: TrackingType): string {
  const parts: string[] = [];
  if (tracking === 'weight_reps' || tracking === 'bodyweight_reps') {
    if (s.weightKg !== undefined && (tracking === 'weight_reps' || s.weightKg !== 0)) parts.push(`${tracking === 'bodyweight_reps' && s.weightKg! > 0 ? '+' : ''}${fmtNumber(s.weightKg)} kg`);
    if (s.reps !== undefined) parts.push(`${s.reps} reps`);
  }
  if (s.distanceM !== undefined) parts.push(s.distanceM >= 1000 ? `${fmtNumber(s.distanceM / 1000, 2)} km` : `${s.distanceM} m`);
  if (s.durationSec !== undefined) parts.push(formatDuration(s.durationSec));
  if (s.rpe !== undefined) parts.push(`RPE ${s.rpe}`);
  return parts.join(' × ').replace(' × RPE', ' · RPE') || '—';
}
