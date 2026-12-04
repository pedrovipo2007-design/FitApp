import { describe, expect, it } from 'vitest';
import { estimatedOneRepMax, formatDuration, newRecords, personalRecords, volumeKg } from './metrics';
import type { SetLog } from './types';

const set = (p: Partial<SetLog>): SetLog => ({
  id: Math.random().toString(),
  sessionId: 's1',
  sessionExerciseId: 'se1',
  exerciseId: 'e1',
  order: 0,
  setType: 'normal',
  completed: true,
  ...p,
});

describe('volumeKg', () => {
  it('suma peso × reps de series completadas y no de calentamiento', () => {
    const sets = [
      set({ weightKg: 40, reps: 10, setType: 'warmup' }),
      set({ weightKg: 80, reps: 5 }),
      set({ weightKg: 80, reps: 5 }),
      set({ weightKg: 80, reps: 5, completed: false }),
    ];
    expect(volumeKg(sets)).toBe(800);
  });
});

describe('estimatedOneRepMax', () => {
  it('aplica Epley', () => {
    expect(estimatedOneRepMax(100, 5)).toBeCloseTo(116.7, 1);
  });
  it('con 1 repetición devuelve el peso', () => {
    expect(estimatedOneRepMax(120, 1)).toBe(120);
  });
  it('no estima con más de 12 repeticiones o sin datos', () => {
    expect(estimatedOneRepMax(50, 15)).toBeUndefined();
    expect(estimatedOneRepMax(undefined, 5)).toBeUndefined();
  });
});

describe('personalRecords', () => {
  it('calcula récords por ejercicio y volumen máximo por sesión', () => {
    const sets = [
      set({ sessionId: 'a', weightKg: 60, reps: 10 }),
      set({ sessionId: 'a', weightKg: 60, reps: 10 }),
      set({ sessionId: 'b', weightKg: 70, reps: 6 }),
      set({ sessionId: 'b', weightKg: 100, reps: 1, setType: 'warmup' }),
    ];
    const pr = personalRecords(sets);
    expect(pr.maxWeightKg).toBe(70);
    expect(pr.maxReps).toBe(10);
    expect(pr.maxSessionVolumeKg).toBe(1200);
    expect(pr.bestEstimated1RM).toBe(84); // 70 × (1 + 6/30)
  });

  it('detecta récords nuevos', () => {
    expect(newRecords({ maxWeightKg: 60, maxReps: 10 }, { maxWeightKg: 65, maxReps: 8 })).toEqual(['maxWeightKg']);
    expect(newRecords({}, { maxReps: 3 })).toEqual(['maxReps']);
  });
});

describe('formatDuration', () => {
  it('formatea minutos y horas', () => {
    expect(formatDuration(90)).toBe('1:30');
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});
