import { beforeEach, describe, expect, it } from 'vitest';
import { FitAppDB } from './schema';
import { seedExercises } from './seed';
import { trainingRepo } from './training';

let db: FitAppDB;
let repo: ReturnType<typeof trainingRepo>;

beforeEach(async () => {
  db = new FitAppDB(`test-${crypto.randomUUID()}`);
  await seedExercises(db);
  repo = trainingRepo(db);
});

describe('trainingRepo', () => {
  it('crea una sesión desde una rutina con las series objetivo', async () => {
    const routineId = await repo.saveRoutine({ name: 'Pierna' }, [
      { exerciseId: 'sentadilla-barra', targetSets: 3, targetRepsMin: 5, targetRepsMax: 8, targetWeightKg: 60, restSeconds: 120 },
    ]);
    const sessionId = await repo.startSession({ routineId, defaultRestSec: 90 });
    const detail = await repo.sessionDetail(sessionId);
    expect(detail?.session.name).toBe('Pierna');
    expect(detail?.exercises).toHaveLength(1);
    expect(detail?.exercises[0].sets).toHaveLength(3);
    expect(detail?.exercises[0].sets[0]).toMatchObject({ weightKg: 60, reps: 8, completed: false });
  });

  it('solo permite una sesión activa', async () => {
    const a = await repo.startSession({ defaultRestSec: 90 });
    const b = await repo.startSession({ defaultRestSec: 90 });
    expect(b).toBe(a);
  });

  it('al terminar descarta series sin completar y ejercicios vacíos, y la siguiente sesión usa "anterior"', async () => {
    const s1 = await repo.startSession({ defaultRestSec: 90 });
    const se = await repo.addExerciseToSession(s1, 'press-banca-barra', 90);
    const empty = await repo.addExerciseToSession(s1, 'dominadas', 90);
    const done = await repo.addSet(se, { weightKg: 70, reps: 6 });
    await repo.addSet(se, { weightKg: 70, reps: 6 });
    await repo.addSet(empty);
    await repo.toggleSetDone(done, 0);
    await repo.finishSession(s1, { feeling: 4 });

    const d1 = await repo.sessionDetail(s1);
    expect(d1?.exercises).toHaveLength(1);
    expect(d1?.exercises[0].sets).toHaveLength(1);
    expect(d1?.session.endedAt).toBeDefined();
    expect(await repo.activeSession()).toBeUndefined();

    const prev = await repo.lastSetsFor('press-banca-barra');
    expect(prev.map((s) => s.weightKg)).toEqual([70]);

    const routineId = await repo.saveRoutine({ name: 'Empuje' }, [{ exerciseId: 'press-banca-barra', targetSets: 2, restSeconds: 90 }]);
    const s2 = await repo.startSession({ routineId, defaultRestSec: 90 });
    const d2 = await repo.sessionDetail(s2);
    expect(d2?.exercises[0].sets.map((s) => s.weightKg)).toEqual([70, 70]);
    expect(await repo.finishedSessions()).toHaveLength(1);
  });

  it('descartar elimina la sesión y sus series', async () => {
    const s = await repo.startSession({ defaultRestSec: 90 });
    const se = await repo.addExerciseToSession(s, 'plancha', 60);
    await repo.addSet(se, { durationSec: 30 });
    await repo.discardSession(s);
    expect(await db.sets.count()).toBe(0);
    expect(await db.sessions.count()).toBe(0);
  });
});
