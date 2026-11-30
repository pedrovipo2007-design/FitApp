/**
 * Temporizador de descanso basado en marca de tiempo de fin.
 * No cuenta "ticks": si el navegador suspende la pestaña, al volver el tiempo restante sigue siendo correcto.
 */
export interface RestTimerState {
  /** Momento (ms epoch) en que termina el descanso, o null si no hay descanso activo. */
  endsAt: number | null;
  /** Duración total programada, en segundos (para la barra de progreso). */
  totalSec: number;
  startedAt: number | null;
}

export const idleTimer: RestTimerState = { endsAt: null, totalSec: 0, startedAt: null };

export function startRest(durationSec: number, now: number): RestTimerState {
  const d = Math.max(0, Math.round(durationSec));
  return { endsAt: now + d * 1000, totalSec: d, startedAt: now };
}

export function adjustRest(state: RestTimerState, deltaSec: number, now: number): RestTimerState {
  if (state.endsAt === null) return state;
  const endsAt = Math.max(now, state.endsAt + deltaSec * 1000);
  return { ...state, endsAt, totalSec: Math.max(0, state.totalSec + deltaSec) };
}

export function remainingSec(state: RestTimerState, now: number): number {
  if (state.endsAt === null) return 0;
  return Math.max(0, Math.ceil((state.endsAt - now) / 1000));
}

export function isFinished(state: RestTimerState, now: number): boolean {
  return state.endsAt !== null && now >= state.endsAt;
}

/** Segundos realmente descansados (para guardarlo en la serie siguiente). */
export function elapsedSec(state: RestTimerState, now: number): number {
  if (state.startedAt === null) return 0;
  return Math.round((now - state.startedAt) / 1000);
}
