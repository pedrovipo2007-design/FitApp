import { buildRecipe, recipeAsFood, type RecipeDraft } from '../domain/nutrition/recipes';
import type { Food, Recipe } from '../domain/nutrition/types';
import { foodsMap } from './foods';
import { newId, type FitAppDB } from './schema';

/**
 * Repositorio de recetas. Hoy todo se guarda en el dispositivo (IndexedDB).
 * Preparado para la nube: borrado lógico (deletedAt), revisión (rev) y estado de sincronización
 * (syncState = 'pending' tras cada cambio). Un futuro servicio de sincronización solo tendrá que
 * enviar las recetas en 'pending' y marcarlas como 'synced'.
 */
export function recipesRepo(db: FitAppDB, now: () => number = Date.now) {
  return {
    /** Recetas visibles (no borradas), ordenadas por nombre. */
    async list(): Promise<Recipe[]> {
      const all = await db.recipes.orderBy('name').toArray();
      return all.filter((r) => r.deletedAt === undefined);
    },

    async get(id: string): Promise<Recipe | undefined> {
      const r = await db.recipes.get(id);
      return r && r.deletedAt === undefined ? r : undefined;
    },

    /** Crea o actualiza una receta recalculando sus nutrientes con el catálogo actual. */
    async save(draft: RecipeDraft, foods?: Map<string, Food>): Promise<Recipe> {
      const catalog = foods ?? (await foodsMap(db));
      const id = draft.id ?? newId();
      const previous = draft.id ? await db.recipes.get(draft.id) : undefined;
      const recipe = buildRecipe(draft, catalog, id, now(), previous);
      await db.recipes.put(recipe);
      return recipe;
    },

    async duplicate(id: string): Promise<Recipe> {
      const r = await this.get(id);
      if (!r) throw new Error('La receta no existe');
      return this.save({ name: `${r.name} (copia)`, description: r.description, ingredients: r.ingredients, servings: r.servings, cookedWeightG: r.cookedWeightG });
    },

    /** Borrado lógico: la receta deja de verse, pero queda marcada para propagar el borrado al sincronizar. */
    async remove(id: string): Promise<void> {
      const r = await db.recipes.get(id);
      if (!r) return;
      await db.recipes.put({ ...r, deletedAt: now(), updatedAt: now(), rev: r.rev + 1, syncState: 'pending' });
    },

    /** Recetas como alimentos, para la búsqueda, el diario, las sugerencias y las dietas. */
    async asFoods(): Promise<Food[]> {
      return (await this.list()).map(recipeAsFood);
    },

    /** Cambios pendientes de subir a la nube (incluye borrados). */
    async pendingSync(): Promise<Recipe[]> {
      return db.recipes.where('syncState').equals('pending').toArray();
    },
  };
}
