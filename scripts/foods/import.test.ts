import { describe, expect, it } from 'vitest';
import { parseCiqualValue } from './ciqual';
import { bestMatch } from './build';
import type { SourceFood } from './usda';

const sf = (name: string, n = 1): SourceFood => ({
  sourceId: 's',
  sourceFoodId: name,
  name,
  category: '',
  nutrients: Object.fromEntries(Array.from({ length: n }, (_, i) => [`k${i}`, { v: 1 }])),
  portions: [],
});

describe('importación', () => {
  it('interpreta los valores especiales de CIQUAL', () => {
    expect(parseCiqualValue('1,25')).toEqual({ v: 1.25, q: 'measured' });
    expect(parseCiqualValue('-')).toEqual({ v: null });
    expect(parseCiqualValue('')).toEqual({ v: null });
    expect(parseCiqualValue('traces')).toEqual({ v: 0, q: 'trace' });
    expect(parseCiqualValue('< 0,5')).toEqual({ v: 0.25, q: 'estimated' });
  });

  it('elige la coincidencia con todas las palabras y sin exclusiones, sin tildes', () => {
    const foods = [
      sf('Lentils, mature seeds, cooked, boiled, with salt'),
      sf('Lentils, mature seeds, cooked, boiled, without salt'),
      sf('Lentille corail, cuite'),
    ];
    expect(bestMatch(foods, ['lentils', 'cooked'], ['with salt'])?.name).toBe('Lentils, mature seeds, cooked, boiled, without salt');
    expect(bestMatch(foods, ['lentille', 'cuite'])?.name).toBe('Lentille corail, cuite');
    expect(bestMatch(foods, ['garbanzo'])).toBeUndefined();
  });
});
