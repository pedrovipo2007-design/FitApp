import type { DataSource, Food } from '../domain/nutrition/types';
import type { FitAppDB } from './schema';

export const FOODS_DATASET_URL = '/data/foods-v1.json';
const META_KEY = 'foodsDataset';

export interface FoodsDataset {
  version: number;
  generatedAt: string;
  sources: DataSource[];
  pendingConflicts: string[];
  foods: Food[];
}

/**
 * Carga el catálogo de alimentos en IndexedDB si no está o si el dataset ha cambiado
 * (se compara versión y fecha de generación). Solo toca la tabla `foods`: las recetas
 * y el diario del usuario no se modifican.
 */
export async function ensureFoodCatalog(
  db: FitAppDB,
  load: () => Promise<FoodsDataset> = async () => {
    const res = await fetch(FOODS_DATASET_URL);
    if (!res.ok) throw new Error(`No se pudo cargar la base de alimentos (${res.status})`);
    return (await res.json()) as FoodsDataset;
  },
): Promise<{ loaded: boolean; count: number }> {
  const meta = (await db.meta.get(META_KEY))?.value as { version: number; generatedAt: string } | undefined;
  const count = await db.foods.count();
  if (meta && count > 0) {
    const data = await load().catch(() => undefined);
    if (!data || (data.version === meta.version && data.generatedAt === meta.generatedAt)) return { loaded: false, count };
    await replaceCatalog(db, data);
    return { loaded: true, count: data.foods.length };
  }
  const data = await load();
  await replaceCatalog(db, data);
  return { loaded: true, count: data.foods.length };
}

async function replaceCatalog(db: FitAppDB, data: FoodsDataset) {
  await db.transaction('rw', db.foods, db.meta, async () => {
    await db.foods.where('origin').equals('catalog').delete();
    await db.foods.bulkPut(data.foods);
    await db.meta.put({ key: META_KEY, value: { version: data.version, generatedAt: data.generatedAt, sources: data.sources } });
  });
}

export async function foodSources(db: FitAppDB): Promise<DataSource[]> {
  const meta = (await db.meta.get(META_KEY))?.value as { sources?: DataSource[] } | undefined;
  return meta?.sources ?? [];
}

export async function foodsMap(db: FitAppDB): Promise<Map<string, Food>> {
  return new Map((await db.foods.toArray()).map((f) => [f.id, f]));
}
