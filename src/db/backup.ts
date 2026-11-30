import type { FitAppDB } from './schema';

export const BACKUP_FORMAT = 'fitapp-backup';
export const BACKUP_VERSION = 1;

/** Tablas con datos del usuario. El repertorio base se regenera, pero se exportan también los ejercicios propios. */
const USER_TABLES = ['profile', 'routines', 'routineItems', 'sessions', 'sessionExercises', 'sets', 'bodyMetrics', 'foodLog', 'recipes'] as const;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  tables: Record<string, unknown[]>;
}

export async function exportData(db: FitAppDB): Promise<Backup> {
  const tables: Record<string, unknown[]> = {};
  for (const t of USER_TABLES) tables[t] = await db.table(t).toArray();
  tables.customExercises = await db.exercises.filter((e) => e.isCustom).toArray();
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), tables };
}

/** Sustituye todos los datos del usuario por los de la copia. */
export async function importData(db: FitAppDB, raw: unknown): Promise<void> {
  const b = raw as Partial<Backup>;
  if (!b || b.format !== BACKUP_FORMAT || typeof b.tables !== 'object' || b.tables === null) {
    throw new Error('El archivo no es una copia de seguridad de FitApp.');
  }
  if ((b.version ?? 0) > BACKUP_VERSION) throw new Error('La copia es de una versión más reciente de FitApp.');
  const tables = b.tables;
  await db.transaction('rw', [...USER_TABLES.map((t) => db.table(t)), db.exercises], async () => {
    for (const t of USER_TABLES) {
      await db.table(t).clear();
      const rows = tables[t];
      if (Array.isArray(rows)) await db.table(t).bulkAdd(rows);
    }
    await db.exercises.filter((e) => e.isCustom).delete();
    if (Array.isArray(tables.customExercises)) await db.exercises.bulkPut(tables.customExercises as never[]);
  });
}

export async function deleteAllData(db: FitAppDB): Promise<void> {
  await db.transaction('rw', [...USER_TABLES.map((t) => db.table(t)), db.exercises], async () => {
    for (const t of USER_TABLES) await db.table(t).clear();
    await db.exercises.filter((e) => e.isCustom).delete();
  });
}
