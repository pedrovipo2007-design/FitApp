import { describe, expect, it } from 'vitest';
import { changeOver, movingAverage } from './trends';
import type { BodyMetric } from './types';

let t = 0;
const w = (date: string, value: number): BodyMetric => ({ id: date + t, date, type: 'weight', value, unit: 'kg', createdAt: ++t });

describe('movingAverage', () => {
  it('usa la última medida de cada día', () => {
    const pts = movingAverage([w('2026-01-01', 80), w('2026-01-01', 79)]);
    expect(pts).toHaveLength(1);
    expect(pts[0].value).toBe(79);
  });

  it('promedia solo los días dentro de la ventana', () => {
    const pts = movingAverage([w('2026-01-01', 80), w('2026-01-05', 78), w('2026-01-10', 76)], 7);
    expect(pts[1].average).toBe(79);
    expect(pts[2].average).toBe(77); // 01-01 queda fuera
  });
});

describe('changeOver', () => {
  it('compara la media actual con la de hace N días', () => {
    const pts = movingAverage([w('2026-01-01', 80), w('2026-01-08', 79), w('2026-01-15', 78)], 1);
    expect(changeOver(pts, 7)).toBe(-1);
    expect(changeOver(pts, 30)).toBe(-2);
  });
  it('sin datos suficientes devuelve undefined', () => {
    expect(changeOver(movingAverage([w('2026-01-01', 80)]), 7)).toBeUndefined();
  });
});
