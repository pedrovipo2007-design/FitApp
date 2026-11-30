import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { ensureFoodCatalog } from '../../db/foods';
import { db } from '../../db/schema';
import type { Food } from '../../domain/nutrition/types';

/**
 * Asegura que el catálogo de alimentos está en IndexedDB y lo devuelve como mapa.
 * Si no hay conexión en el primer uso, devuelve un error legible; después funciona sin conexión.
 */
export function useFoodCatalog(): { foods: Map<string, Food> | undefined; error?: string } {
  const [error, setError] = useState<string>();
  useEffect(() => {
    ensureFoodCatalog(db).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);
  const foods = useLiveQuery(async () => {
    const list = await db.foods.toArray();
    return list.length ? new Map(list.map((f) => [f.id, f])) : undefined;
  }, []);
  return { foods, error: foods ? undefined : error };
}
