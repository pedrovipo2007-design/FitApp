import type { Routine, RoutineItem, SessionExercise, SetLog, WorkoutSession } from '../domain/training/types';
import { newId, type FitAppDB } from './schema';

/** Repositorio de entrenamiento: toda la lógica de persistencia de rutinas y sesiones. */
export function trainingRepo(db: FitAppDB) {
  return {
    async activeSession(): Promise<WorkoutSession | undefined> {
      const open = await db.sessions.filter((s) => s.endedAt === undefined).toArray();
      return open.sort((a, b) => b.startedAt - a.startedAt)[0];
    },

    async saveRoutine(routine: Pick<Routine, 'name' | 'notes'> & { id?: string }, items: Omit<RoutineItem, 'id' | 'routineId' | 'order'>[]): Promise<string> {
      const now = Date.now();
      const id = routine.id ?? newId();
      await db.transaction('rw', db.routines, db.routineItems, async () => {
        const existing = await db.routines.get(id);
        const order = existing?.order ?? (await db.routines.count());
        await db.routines.put({ id, name: routine.name.trim() || 'Rutina sin nombre', notes: routine.notes, order, createdAt: existing?.createdAt ?? now, updatedAt: now });
        await db.routineItems.where('routineId').equals(id).delete();
        await db.routineItems.bulkAdd(items.map((it, i) => ({ ...it, id: newId(), routineId: id, order: i })));
      });
      return id;
    },

    async deleteRoutine(id: string): Promise<void> {
      await db.transaction('rw', db.routines, db.routineItems, async () => {
        await db.routineItems.where('routineId').equals(id).delete();
        await db.routines.delete(id);
      });
    },

    async routineItems(routineId: string): Promise<RoutineItem[]> {
      return db.routineItems.where('[routineId+order]').between([routineId, -Infinity], [routineId, Infinity]).toArray();
    },

    /** Empieza una sesión, vacía o a partir de una rutina (crea las series objetivo, pre-rellenadas con la última vez). */
    async startSession(opts: { routineId?: string; defaultRestSec: number }): Promise<string> {
      const active = await this.activeSession();
      if (active) return active.id;
      const id = newId();
      const routine = opts.routineId ? await db.routines.get(opts.routineId) : undefined;
      const items = routine ? await this.routineItems(routine.id) : [];
      await db.transaction('rw', [db.sessions, db.sessionExercises, db.sets], async () => {
        await db.sessions.add({ id, routineId: routine?.id, name: routine?.name ?? 'Entrenamiento libre', startedAt: Date.now() });
        for (const it of items) {
          const seId = await this.addExerciseToSession(id, it.exerciseId, it.restSeconds ?? opts.defaultRestSec, it.supersetGroup);
          const previous = await this.lastSetsFor(it.exerciseId, id);
          const prevWorking = previous.filter((s) => s.setType !== 'warmup');
          for (let n = 0; n < it.targetSets; n++) {
            const prev = prevWorking[n] ?? prevWorking[prevWorking.length - 1];
            await this.addSet(seId, { weightKg: prev?.weightKg ?? it.targetWeightKg, reps: prev?.reps ?? it.targetRepsMax ?? it.targetRepsMin });
          }
        }
      });
      return id;
    },

    async addExerciseToSession(sessionId: string, exerciseId: string, restSeconds: number, supersetGroup?: string): Promise<string> {
      const order = await db.sessionExercises.where('sessionId').equals(sessionId).count();
      const id = newId();
      await db.sessionExercises.add({ id, sessionId, exerciseId, order, restSeconds, supersetGroup });
      return id;
    },

    async removeSessionExercise(sessionExerciseId: string): Promise<void> {
      await db.transaction('rw', db.sessionExercises, db.sets, async () => {
        await db.sets.where('sessionExerciseId').equals(sessionExerciseId).delete();
        await db.sessionExercises.delete(sessionExerciseId);
      });
    },

    async addSet(sessionExerciseId: string, values: Partial<SetLog> = {}): Promise<string> {
      const se = await db.sessionExercises.get(sessionExerciseId);
      if (!se) throw new Error('Ejercicio de sesión no encontrado');
      const order = await db.sets.where('sessionExerciseId').equals(sessionExerciseId).count();
      const id = newId();
      await db.sets.add({ setType: 'normal', ...values, id, sessionId: se.sessionId, sessionExerciseId, exerciseId: se.exerciseId, order, completed: false });
      return id;
    },

    async updateSet(id: string, changes: Partial<SetLog>): Promise<void> {
      await db.sets.update(id, changes);
    },

    async deleteSet(id: string): Promise<void> {
      await db.sets.delete(id);
    },

    async toggleSetDone(id: string, restTakenSec?: number): Promise<boolean> {
      const s = await db.sets.get(id);
      if (!s) return false;
      const completed = !s.completed;
      await db.sets.update(id, { completed, completedAt: completed ? Date.now() : undefined, restTakenSec: completed ? restTakenSec : undefined });
      return completed;
    },

    /** Series de la última sesión terminada en la que se hizo el ejercicio (columna "Anterior"). */
    async lastSetsFor(exerciseId: string, excludeSessionId?: string): Promise<SetLog[]> {
      const all = await db.sets.where('exerciseId').equals(exerciseId).filter((s) => s.completed && s.sessionId !== excludeSessionId).toArray();
      if (all.length === 0) return [];
      const sessionIds = [...new Set(all.map((s) => s.sessionId))];
      const sessions = (await db.sessions.bulkGet(sessionIds)).filter((s): s is WorkoutSession => !!s && s.endedAt !== undefined);
      const last = sessions.sort((a, b) => b.startedAt - a.startedAt)[0];
      if (!last) return [];
      return all.filter((s) => s.sessionId === last.id).sort((a, b) => a.order - b.order);
    },

    /** Termina la sesión. Descarta las series no completadas y los ejercicios que quedan vacíos. */
    async finishSession(id: string, extra: Pick<WorkoutSession, 'notes' | 'feeling'> = {}): Promise<void> {
      await db.transaction('rw', [db.sessions, db.sessionExercises, db.sets], async () => {
        await db.sets.where('sessionId').equals(id).filter((s) => !s.completed).delete();
        const ses = await db.sessionExercises.where('sessionId').equals(id).toArray();
        for (const se of ses) {
          if ((await db.sets.where('sessionExerciseId').equals(se.id).count()) === 0) await db.sessionExercises.delete(se.id);
        }
        await db.sessions.update(id, { ...extra, endedAt: Date.now() });
      });
    },

    async discardSession(id: string): Promise<void> {
      await db.transaction('rw', [db.sessions, db.sessionExercises, db.sets], async () => {
        await db.sets.where('sessionId').equals(id).delete();
        await db.sessionExercises.where('sessionId').equals(id).delete();
        await db.sessions.delete(id);
      });
    },

    async sessionDetail(id: string): Promise<{ session: WorkoutSession; exercises: (SessionExercise & { sets: SetLog[] })[] } | undefined> {
      const session = await db.sessions.get(id);
      if (!session) return undefined;
      const ses = await db.sessionExercises.where('[sessionId+order]').between([id, -Infinity], [id, Infinity]).toArray();
      const sets = await db.sets.where('sessionId').equals(id).toArray();
      return {
        session,
        exercises: ses.map((se) => ({ ...se, sets: sets.filter((s) => s.sessionExerciseId === se.id).sort((a, b) => a.order - b.order) })),
      };
    },

    async finishedSessions(): Promise<WorkoutSession[]> {
      return (await db.sessions.orderBy('startedAt').reverse().toArray()).filter((s) => s.endedAt !== undefined);
    },
  };
}

export type TrainingRepo = ReturnType<typeof trainingRepo>;
