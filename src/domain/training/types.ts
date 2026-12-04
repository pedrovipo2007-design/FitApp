export type TrackingType =
  | 'weight_reps'
  | 'bodyweight_reps'
  | 'duration'
  | 'distance_time'
  | 'cardio_machine';

export type Equipment =
  | 'barra'
  | 'mancuernas'
  | 'maquina'
  | 'polea'
  | 'peso_corporal'
  | 'kettlebell'
  | 'banda'
  | 'cardio'
  | 'otro';

export type Muscle =
  | 'pecho'
  | 'espalda'
  | 'hombros'
  | 'biceps'
  | 'triceps'
  | 'antebrazo'
  | 'core'
  | 'cuadriceps'
  | 'isquios'
  | 'gluteos'
  | 'gemelos'
  | 'aductores'
  | 'cuerpo_completo'
  | 'cardiovascular';

export interface Exercise {
  id: string;
  name: string;
  aliases: string[];
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  equipment: Equipment;
  trackingType: TrackingType;
  isCustom: boolean;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  notes?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface RoutineItem {
  id: string;
  routineId: string;
  exerciseId: string;
  order: number;
  supersetGroup?: string;
  targetSets: number;
  targetRepsMin?: number;
  targetRepsMax?: number;
  targetWeightKg?: number;
  restSeconds: number;
}

export interface WorkoutSession {
  id: string;
  routineId?: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  notes?: string;
  /** Sensación general 1–5 */
  feeling?: 1 | 2 | 3 | 4 | 5;
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  exerciseId: string;
  order: number;
  supersetGroup?: string;
  restSeconds: number;
  notes?: string;
}

export type SetType = 'warmup' | 'normal' | 'drop' | 'failure';

export interface SetLog {
  id: string;
  sessionId: string;
  sessionExerciseId: string;
  exerciseId: string;
  order: number;
  setType: SetType;
  weightKg?: number;
  reps?: number;
  durationSec?: number;
  distanceM?: number;
  /** Esfuerzo percibido 1–10 */
  rpe?: number;
  side?: 'L' | 'R';
  restTakenSec?: number;
  completed: boolean;
  completedAt?: number;
}
