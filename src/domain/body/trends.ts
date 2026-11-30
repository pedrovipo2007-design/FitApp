import type { BodyMetric } from './types';

export interface TrendPoint {
  date: string;
  value: number;
  /** Media móvil de los últimos `window` días naturales (incluido el actual). */
  average: number;
}

function dayIndex(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Agrupa por día (si hay varias medidas el mismo día usa la última registrada)
 * y calcula una media móvil por días naturales, que suaviza las fluctuaciones diarias del peso.
 */
export function movingAverage(metrics: BodyMetric[], window = 7): TrendPoint[] {
  const byDay = new Map<string, BodyMetric>();
  for (const m of [...metrics].sort((a, b) => a.createdAt - b.createdAt)) byDay.set(m.date, m);
  const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
  return days.map((m, i) => {
    const end = dayIndex(m.date);
    const inWindow = days.slice(0, i + 1).filter((d) => end - dayIndex(d.date) < window);
    const avg = inWindow.reduce((acc, d) => acc + d.value, 0) / inWindow.length;
    return { date: m.date, value: m.value, average: Math.round(avg * 100) / 100 };
  });
}

/** Cambio entre la media actual y la de hace `days` días (o la más antigua disponible). */
export function changeOver(points: TrendPoint[], days: number): number | undefined {
  if (points.length < 2) return undefined;
  const last = points[points.length - 1];
  const target = dayIndex(last.date) - days;
  const base = [...points].reverse().find((p) => dayIndex(p.date) <= target) ?? points[0];
  if (base === last) return undefined;
  return Math.round((last.average - base.average) * 100) / 100;
}
