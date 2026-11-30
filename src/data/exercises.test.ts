import { describe, expect, it } from 'vitest';
import { SAMPLE_ROUTINES, SEED_EXERCISES } from './exercises';

describe('repertorio inicial', () => {
  it('tiene ids únicos', () => {
    const ids = SEED_EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('las rutinas de ejemplo solo usan ejercicios existentes', () => {
    const ids = new Set(SEED_EXERCISES.map((e) => e.id));
    for (const r of SAMPLE_ROUTINES) for (const i of r.items) expect(ids.has(i.exerciseId)).toBe(true);
  });
});
