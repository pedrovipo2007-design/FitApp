import { describe, expect, it } from 'vitest';
import { adjustRest, elapsedSec, idleTimer, isFinished, remainingSec, startRest } from './restTimer';

describe('restTimer', () => {
  it('calcula el restante a partir de la marca de fin', () => {
    const t = startRest(90, 1_000);
    expect(remainingSec(t, 1_000)).toBe(90);
    expect(remainingSec(t, 31_000)).toBe(60);
    expect(isFinished(t, 91_000)).toBe(true);
    expect(remainingSec(t, 200_000)).toBe(0);
  });

  it('sigue siendo correcto aunque pase mucho tiempo sin actualizarse (pestaña suspendida)', () => {
    const t = startRest(60, 0);
    expect(remainingSec(t, 45_500)).toBe(15);
  });

  it('permite sumar y restar segundos sin pasar de ahora', () => {
    const t = startRest(60, 0);
    expect(remainingSec(adjustRest(t, 15, 0), 0)).toBe(75);
    expect(remainingSec(adjustRest(t, -100, 10_000), 10_000)).toBe(0);
  });

  it('sin descanso activo no hace nada', () => {
    expect(remainingSec(idleTimer, 5)).toBe(0);
    expect(isFinished(idleTimer, 5)).toBe(false);
    expect(adjustRest(idleTimer, 10, 0)).toBe(idleTimer);
  });

  it('mide el descanso real', () => {
    expect(elapsedSec(startRest(90, 0), 72_400)).toBe(72);
  });
});
