import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/schema';
import { trainingRepo } from '../db/training';
import { bodyRepo } from '../db/body';
import { recipesRepo } from '../db/recipes';

export const training = trainingRepo(db);
export const body = bodyRepo(db);
export const recipes = recipesRepo(db);

/** undefined = cargando, null = sin perfil (primer uso). */
export function useProfile() {
  return useLiveQuery(async () => (await db.profile.get('me')) ?? null, []);
}

/** undefined = cargando, null = no hay entrenamiento en curso. */
export function useActiveSession() {
  return useLiveQuery(async () => (await training.activeSession()) ?? null, []);
}

export function useExercisesMap() {
  return useLiveQuery(async () => new Map((await db.exercises.toArray()).map((e) => [e.id, e])), []);
}
