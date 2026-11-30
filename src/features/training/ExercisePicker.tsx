import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '../../data/exercises';
import { db } from '../../db/schema';
import type { Exercise, Muscle } from '../../domain/training/types';

export const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function useFilteredExercises(query: string, muscle: Muscle | '') {
  const all = useLiveQuery(() => db.exercises.orderBy('name').toArray(), []) ?? [];
  return useMemo(() => {
    const q = normalize(query.trim());
    return all.filter(
      (e) =>
        (!muscle || e.primaryMuscles.includes(muscle) || e.secondaryMuscles.includes(muscle)) &&
        (!q || normalize(e.name).includes(q) || e.aliases.some((a) => normalize(a).includes(q))),
    );
  }, [all, query, muscle]);
}

export function ExerciseFilters({ query, setQuery, muscle, setMuscle }: { query: string; setQuery: (q: string) => void; muscle: Muscle | ''; setMuscle: (m: Muscle | '') => void }) {
  return (
    <div className="inline" style={{ marginBottom: 10 }}>
      <input type="search" placeholder="Buscar ejercicio" value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1 }} aria-label="Buscar ejercicio" />
      <select value={muscle} onChange={(e) => setMuscle(e.target.value as Muscle | '')} aria-label="Grupo muscular">
        <option value="">Todos los músculos</option>
        {Object.entries(MUSCLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </div>
  );
}

export function exerciseSubtitle(e: Exercise) {
  return `${e.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')} · ${EQUIPMENT_LABELS[e.equipment]}`;
}

/** Selector de ejercicio para rutinas y sesiones. */
export function ExercisePicker({ onPick, onClose }: { onPick: (e: Exercise) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<Muscle | ''>('');
  const list = useFilteredExercises(query, muscle);
  return (
    <section className="card" aria-label="Elegir ejercicio">
      <div className="card-head"><h2>Añadir ejercicio</h2><button className="link-btn" onClick={onClose}>Cerrar</button></div>
      <ExerciseFilters {...{ query, setQuery, muscle, setMuscle }} />
      <ul className="list" style={{ maxHeight: 360, overflow: 'auto' }}>
        {list.map((e) => (
          <li key={e.id}>
            <button className="row link-btn" style={{ width: '100%', textAlign: 'left', color: 'inherit' }} onClick={() => onPick(e)}>
              <span>{e.name}<br /><span className="sub">{exerciseSubtitle(e)}</span></span><span>+</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
