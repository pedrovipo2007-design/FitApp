import { BODY_METRICS, type BodyMetric, type BodyMetricType } from '../domain/body/types';
import { newId, type FitAppDB } from './schema';

export function bodyRepo(db: FitAppDB) {
  return {
    async add(type: BodyMetricType, value: number, date: string): Promise<string> {
      const def = BODY_METRICS[type];
      if (!Number.isFinite(value) || value < def.min || value > def.max) {
        throw new Error(`${def.label}: introduce un valor entre ${def.min} y ${def.max} ${def.unit}`);
      }
      const id = newId();
      await db.bodyMetrics.add({ id, type, value, unit: def.unit, date, createdAt: Date.now() });
      return id;
    },
    async list(type: BodyMetricType): Promise<BodyMetric[]> {
      return db.bodyMetrics.where('[type+date]').between([type, ''], [type, '￿']).toArray();
    },
    async remove(id: string): Promise<void> {
      await db.bodyMetrics.delete(id);
    },
  };
}
