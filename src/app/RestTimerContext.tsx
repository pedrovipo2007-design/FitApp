import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { adjustRest, elapsedSec, idleTimer, isFinished, remainingSec, startRest, type RestTimerState } from '../domain/training/restTimer';

const STORAGE_KEY = 'fitapp.restTimer';

interface Ctx {
  state: RestTimerState;
  remaining: number;
  running: boolean;
  start: (sec: number) => void;
  adjust: (deltaSec: number) => void;
  skip: () => void;
  /** Segundos descansados desde que empezó el último descanso. */
  elapsed: () => number;
}

const RestTimerCtx = createContext<Ctx | null>(null);

function load(): RestTimerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RestTimerState) : idleTimer;
  } catch {
    return idleTimer;
  }
}

function beep() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    /* sin audio */
  }
}

function notifyEnd() {
  navigator.vibrate?.([200, 100, 200]);
  beep();
  if (document.visibilityState === 'hidden' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('Descanso terminado', { body: 'Toca para seguir con la siguiente serie.', tag: 'fitapp-rest' });
    } catch {
      /* algunos navegadores solo permiten notificaciones desde el service worker */
    }
  }
}

export function RestTimerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RestTimerState>(load);
  const [now, setNow] = useState(() => Date.now());
  const notified = useRef(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    notified.current = state.endsAt !== null && Date.now() >= state.endsAt;
  }, [state]);

  useEffect(() => {
    if (state.endsAt === null) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (!notified.current && isFinished(state, t)) {
        notified.current = true;
        notifyEnd();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [state]);

  const start = useCallback((sec: number) => {
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
    setState(startRest(sec, Date.now()));
  }, []);
  const adjust = useCallback((d: number) => setState((s) => adjustRest(s, d, Date.now())), []);
  const skip = useCallback(() => setState(idleTimer), []);
  const elapsed = useCallback(() => elapsedSec(state, Date.now()), [state]);

  const remaining = remainingSec(state, now);
  const value = useMemo(
    () => ({ state, remaining, running: state.endsAt !== null && remaining > 0, start, adjust, skip, elapsed }),
    [state, remaining, start, adjust, skip, elapsed],
  );
  return <RestTimerCtx.Provider value={value}>{children}</RestTimerCtx.Provider>;
}

export function useRestTimer(): Ctx {
  const ctx = useContext(RestTimerCtx);
  if (!ctx) throw new Error('useRestTimer fuera de RestTimerProvider');
  return ctx;
}
