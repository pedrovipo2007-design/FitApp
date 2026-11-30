import { SAMPLE_ROUTINES, SEED_EXERCISES } from '../data/exercises';
import { newId, type FitAppDB } from './schema';

export const EXERCISES_VERSION = 1;

/** Carga/actualiza el repertorio base sin tocar los ejercicios propios del usuario. */
export async function seedExercises(db: FitAppDB): Promise<void> {
  const current = await db.meta.get('exercisesVersion');
  if (current?.value === EXERCISES_VERSION) return;
  await db.transaction('rw', db.exercises, db.meta, async () => {
    await db.exercises.bulkPut(SEED_EXERCISES);
    await db.meta.put({ key: 'exercisesVersion', value: EXERCISES_VERSION });
  });
}

export async function addSampleRoutines(db: FitAppDB): Promise<void> {
  const now = Date.now();
  const base = await db.routines.count();
  await db.transaction('rw', db.routines, db.routineItems, async () => {
    for (const [i, r] of SAMPLE_ROUTINES.entries()) {
      const routineId = newId();
      await db.routines.add({ id: routineId, name: r.name, notes: r.notes, order: base + i, createdAt: now, updatedAt: now });
      await db.routineItems.bulkAdd(
        r.items.map((it, order) => ({
          id: newId(),
          routineId,
          exerciseId: it.exerciseId,
          order,
          targetSets: it.sets,
          targetRepsMin: it.repsMin,
          targetRepsMax: it.repsMax,
          restSeconds: it.rest,
        })),
      );
    }
  });
}
