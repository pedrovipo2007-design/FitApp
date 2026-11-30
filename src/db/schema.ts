import Dexie, { type EntityTable } from 'dexie';
import type { BodyMetric } from '../domain/body/types';
import type { Exercise, Routine, RoutineItem, SessionExercise, SetLog, WorkoutSession } from '../domain/training/types';
import type { Food, Recipe } from '../domain/nutrition/types';
import type { FoodLogEntry } from '../features/food/contract';
import type { UserProfile } from './profile';

/**
 * Base de datos local (IndexedDB). Los datos no salen del dispositivo (D2).
 * La versión 2 añade el catálogo de alimentos y las recetas del usuario.
 */
export class FitAppDB extends Dexie {
  profile!: EntityTable<UserProfile, 'id'>;
  exercises!: EntityTable<Exercise, 'id'>;
  routines!: EntityTable<Routine, 'id'>;
  routineItems!: EntityTable<RoutineItem, 'id'>;
  sessions!: EntityTable<WorkoutSession, 'id'>;
  sessionExercises!: EntityTable<SessionExercise, 'id'>;
  sets!: EntityTable<SetLog, 'id'>;
  bodyMetrics!: EntityTable<BodyMetric, 'id'>;
  foodLog!: EntityTable<FoodLogEntry, 'id'>;
  /** Catálogo de alimentos (dataset de solo lectura, se recarga al cambiar de versión). */
  foods!: EntityTable<Food, 'id'>;
  /** Recetas del usuario. Llevan updatedAt, deletedAt, rev y syncState para sincronizar con la nube más adelante. */
  recipes!: EntityTable<Recipe, 'id'>;
  meta!: EntityTable<{ key: string; value: unknown }, 'key'>;

  constructor(name = 'fitapp') {
    super(name);
    this.version(1).stores({
      profile: 'id',
      exercises: 'id, name, equipment, *primaryMuscles, isCustom',
      routines: 'id, order',
      routineItems: 'id, routineId, [routineId+order]',
      sessions: 'id, startedAt, routineId, endedAt',
      sessionExercises: 'id, sessionId, exerciseId, [sessionId+order]',
      sets: 'id, sessionId, sessionExerciseId, exerciseId, completedAt',
      bodyMetrics: 'id, [type+date], date',
      foodLog: 'id, date, [date+mealSlot], foodId',
      meta: 'key',
    });
    // Versión 2: alimentos y recetas (rama de datos nutricionales).
    this.version(2).stores({
      foods: 'id, category, origin',
      recipes: 'id, name, updatedAt, deletedAt, syncState',
    });
  }
}

export const db = new FitAppDB();

export const newId = (): string => crypto.randomUUID();
