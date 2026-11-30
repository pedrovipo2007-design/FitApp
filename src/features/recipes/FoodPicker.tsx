import { useMemo, useState } from 'react';
import { searchFoods } from '../../domain/nutrition/search';
import type { Food } from '../../domain/nutrition/types';

/** Selector de alimento del catálogo (búsqueda sin tildes). */
export function FoodPicker({ foods, onPick, onClose }: { foods: Food[]; onPick: (f: Food) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const list = useMemo(() => searchFoods(foods, query, { limit: 40 }), [foods, query]);
  return (
    <section className="card" aria-label="Elegir ingrediente">
      <div className="card-head"><h2>Añadir ingrediente</h2><button className="link-btn" onClick={onClose}>Cerrar</button></div>
      <input type="search" autoFocus placeholder="Buscar alimento (p. ej. lentejas)" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: '100%', marginBottom: 10 }} aria-label="Buscar alimento" />
      <ul className="list" style={{ maxHeight: 360, overflow: 'auto' }}>
        {list.map((f) => (
          <li key={f.id}>
            <button className="row link-btn" style={{ width: '100%', textAlign: 'left', color: 'inherit' }} onClick={() => onPick(f)}>
              <span>{f.name}<br /><span className="sub">{f.nutrients.energy_kcal?.v != null ? `${Math.round(f.nutrients.energy_kcal.v)} kcal/100 g` : 'Energía sin datos'}</span></span><span>+</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="empty">No hay alimentos con ese nombre.</li>}
      </ul>
    </section>
  );
}
