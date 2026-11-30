import { describe, expect, it } from 'vitest';
import { makeIngredient } from '../domain/nutrition/recipes';
import { ALL_FOODS, LENTILS, OLIVE_OIL } from '../domain/nutrition/test-fixtures';
import { exportData, importData } from './backup';
import { ensureFoodCatalog, foodsMap, type FoodsDataset } from './foods';
import { recipesRepo } from './recipes';
import { FitAppDB } from './schema';

const dataset = (generatedAt: string): FoodsDataset => ({ version: 1, generatedAt, sources: [], pendingConflicts: [], foods: ALL_FOODS });

describe('catálogo de alimentos', () => {
  it('carga el dataset una vez y lo recarga si cambia', async () => {
    const db = new FitAppDB(`f-${crypto.randomUUID()}`);
    expect(await ensureFoodCatalog(db, async () => dataset('2026-11-30'))).toEqual({ loaded: true, count: ALL_FOODS.length });
    expect(await ensureFoodCatalog(db, async () => dataset('2026-11-30'))).toMatchObject({ loaded: false });
    expect(await ensureFoodCatalog(db, async () => dataset('2026-12-01'))).toMatchObject({ loaded: true });
    expect((await foodsMap(db)).get(LENTILS.id)?.name).toBe('Lentejas cocidas');
  });

  it('sigue funcionando sin conexión si ya estaba cargado', async () => {
    const db = new FitAppDB(`f-${crypto.randomUUID()}`);
    await ensureFoodCatalog(db, async () => dataset('a'));
    await expect(ensureFoodCatalog(db, async () => { throw new Error('offline'); })).resolves.toMatchObject({ loaded: false });
  });
});

describe('repositorio de recetas', () => {
  async function setup() {
    const db = new FitAppDB(`r-${crypto.randomUUID()}`);
    await ensureFoodCatalog(db, async () => dataset('a'));
    let t = 1000;
    return { db, repo: recipesRepo(db, () => t++) };
  }
  const draft = { name: 'Lentejas', servings: 2, ingredients: [makeIngredient(LENTILS, 300, 'g'), makeIngredient(OLIVE_OIL, 10, 'g')] };

  it('guarda, lista y actualiza con revisión y estado de sincronización', async () => {
    const { repo } = await setup();
    const r = await repo.save(draft);
    expect(r.nutrients.energy_kcal?.v).toBeCloseTo(((116 * 3 + 88.4) * 100) / 310, 2);
    expect(r).toMatchObject({ rev: 1, syncState: 'pending' });
    const r2 = await repo.save({ ...draft, id: r.id, servings: 3 });
    expect(r2).toMatchObject({ rev: 2, createdAt: r.createdAt });
    expect((await repo.list()).map((x) => x.servings)).toEqual([3]);
    expect((await repo.asFoods())[0].id).toBe(`recipe:${r.id}`);
  });

  it('borra de forma lógica y lo deja pendiente de sincronizar', async () => {
    const { repo } = await setup();
    const r = await repo.save(draft);
    await repo.remove(r.id);
    expect(await repo.list()).toEqual([]);
    expect(await repo.get(r.id)).toBeUndefined();
    const pending = await repo.pendingSync();
    expect(pending[0]).toMatchObject({ id: r.id, rev: 2 });
    expect(pending[0].deletedAt).toBeDefined();
  });

  it('duplica recetas y las incluye en la copia de seguridad', async () => {
    const { db, repo } = await setup();
    const r = await repo.save(draft);
    await repo.duplicate(r.id);
    expect((await repo.list()).map((x) => x.name)).toEqual(['Lentejas', 'Lentejas (copia)']);
    const backup = JSON.parse(JSON.stringify(await exportData(db)));
    const other = new FitAppDB(`b-${crypto.randomUUID()}`);
    await importData(other, backup);
    expect(await recipesRepo(other).list()).toHaveLength(2);
  });
});
