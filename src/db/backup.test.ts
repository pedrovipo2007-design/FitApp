import { describe, expect, it } from 'vitest';
import { deleteAllData, exportData, importData } from './backup';
import { bodyRepo } from './body';
import { FitAppDB } from './schema';
import { seedExercises } from './seed';

describe('copia de seguridad', () => {
  it('exporta e importa los datos del usuario', async () => {
    const a = new FitAppDB(`a-${crypto.randomUUID()}`);
    await seedExercises(a);
    await bodyRepo(a).add('weight', 80.5, '2026-11-30');
    await a.exercises.add({ id: 'mio', name: 'Mi ejercicio', aliases: [], primaryMuscles: ['core'], secondaryMuscles: [], equipment: 'otro', trackingType: 'duration', isCustom: true });
    const backup = JSON.parse(JSON.stringify(await exportData(a)));

    const b = new FitAppDB(`b-${crypto.randomUUID()}`);
    await seedExercises(b);
    await importData(b, backup);
    expect(await b.bodyMetrics.count()).toBe(1);
    expect(await b.exercises.get('mio')).toBeDefined();

    await deleteAllData(b);
    expect(await b.bodyMetrics.count()).toBe(0);
    expect(await b.exercises.get('mio')).toBeUndefined();
    expect(await b.exercises.count()).toBeGreaterThan(50);
  });

  it('rechaza archivos que no son copias', async () => {
    const db = new FitAppDB(`c-${crypto.randomUUID()}`);
    await expect(importData(db, { foo: 1 })).rejects.toThrow('no es una copia');
  });

  it('valida rangos de medidas', async () => {
    const db = new FitAppDB(`d-${crypto.randomUUID()}`);
    await expect(bodyRepo(db).add('weight', 5, '2026-11-30')).rejects.toThrow('entre');
  });
});
