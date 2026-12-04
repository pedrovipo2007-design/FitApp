import type { Food } from './types';

/** Minúsculas, sin tildes ni diéresis, espacios simples. "Plátano  Maduro" -> "platano maduro". */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ%]+/g, ' ')
    .trim();
}

export function buildSearchText(name: string, synonyms: string[] = [], originalName?: string): string {
  return normalizeText([name, ...synonyms, originalName ?? ''].join(' '));
}

export interface SearchContext {
  recentIds?: string[]; // más reciente primero
  favoriteIds?: string[];
  limit?: number;
}

/**
 * Búsqueda de alimentos sin tildes. Orden: recientes, favoritos, alimentos del usuario y, por último,
 * catálogo por relevancia (coincidencia al inicio del nombre > palabra completa > subcadena; luego
 * nombres más cortos y alimentos más completos).
 */
export function searchFoods(foods: Food[], query: string, ctx: SearchContext = {}): Food[] {
  const q = normalizeText(query);
  const terms = q.split(' ').filter(Boolean);
  const recent = new Map((ctx.recentIds ?? []).map((id, i) => [id, i]));
  const fav = new Set(ctx.favoriteIds ?? []);
  const scored: { f: Food; tier: number; score: number }[] = [];
  for (const f of foods) {
    if (terms.length && !terms.every((t) => f.searchText.includes(t))) continue;
    const name = normalizeText(f.name);
    let score = 0;
    if (q && name.startsWith(q)) score += 100;
    for (const t of terms) {
      if (new RegExp(`(^| )${t}( |$)`).test(name)) score += 20;
      else if (name.includes(t)) score += 10;
    }
    score -= name.length * 0.1;
    score += f.completeness * 5;
    const tier = recent.has(f.id) ? 0 : fav.has(f.id) ? 1 : f.origin === 'user' ? 2 : 3;
    if (tier === 0) score = 1000 - (recent.get(f.id) ?? 0);
    scored.push({ f, tier, score });
  }
  scored.sort((a, b) => a.tier - b.tier || b.score - a.score);
  return scored.slice(0, ctx.limit ?? 50).map((x) => x.f);
}
