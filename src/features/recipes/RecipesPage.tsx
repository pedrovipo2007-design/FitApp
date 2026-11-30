import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fmtNumber } from '../../app/dates';
import { recipes } from '../../app/hooks';
import { Card, Empty, PageHeader } from '../../components/ui';
import { servingGrams } from '../../domain/nutrition/recipes';
import { normalizeText } from '../../domain/nutrition/search';
import type { Recipe } from '../../domain/nutrition/types';

export function perServing(r: Recipe, id: 'energy_kcal' | 'protein' | 'carbs' | 'fat'): string {
  const v = r.nutrients[id]?.v;
  if (v == null) return '?';
  return fmtNumber((v * servingGrams(r)) / 100, 0);
}

/** Lista de recetas guardadas en el dispositivo. */
export function RecipesPage() {
  const list = useLiveQuery(() => recipes.list(), []);
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return (list ?? []).filter((r) => !q || normalizeText(`${r.name} ${r.ingredients.map((i) => i.foodName).join(' ')}`).includes(q));
  }, [list, query]);

  return (
    <>
      <PageHeader title="Recetas" back="/comer" actions={<Link className="btn primary small" to="/comer/recetas/nueva">+ Nueva</Link>} />
      <p className="disclaimer">Las recetas se guardan solo en este dispositivo. Sus nutrientes se calculan a partir de los ingredientes, con los mismos datos que los alimentos.</p>
      {list && list.length > 0 && (
        <input type="search" placeholder="Buscar receta o ingrediente" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: '100%', marginBottom: 12 }} aria-label="Buscar receta" />
      )}
      {list === undefined ? null : list.length === 0 ? (
        <Card><Empty>Todavía no tienes recetas. Crea una con sus ingredientes y FitApp calculará calorías, macros, vitaminas y minerales por ración.</Empty></Card>
      ) : (
        <Card>
          <ul className="list">
            {filtered.map((r) => (
              <li key={r.id}>
                <Link to={`/comer/recetas/${r.id}`} className="row" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <span>
                    {r.name}
                    <br />
                    <span className="sub">
                      {r.servings} {r.servings === 1 ? 'ración' : 'raciones'} de {fmtNumber(servingGrams(r), 0)} g · {perServing(r, 'energy_kcal')} kcal · P {perServing(r, 'protein')} g · HC {perServing(r, 'carbs')} g · G {perServing(r, 'fat')} g por ración
                    </span>
                  </span>
                  <span aria-hidden>›</span>
                </Link>
              </li>
            ))}
            {filtered.length === 0 && <li className="empty">Ninguna receta coincide.</li>}
          </ul>
        </Card>
      )}
    </>
  );
}
