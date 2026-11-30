import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, PageHeader } from '../../components/ui';
import { EQUIPMENT_LABELS, MUSCLE_LABELS, TRACKING_LABELS } from '../../data/exercises';
import { db, newId } from '../../db/schema';
import type { Equipment, Muscle, TrackingType } from '../../domain/training/types';
import { ExerciseFilters, exerciseSubtitle, useFilteredExercises } from './ExercisePicker';

export function ExercisesPage() {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<Muscle | ''>('');
  const [creating, setCreating] = useState(false);
  const list = useFilteredExercises(query, muscle);
  return (
    <>
      <PageHeader title="Ejercicios" back="/entrenar" actions={<button className="btn small" onClick={() => setCreating((c) => !c)}>+ Propio</button>} />
      {creating && <CustomExerciseForm onDone={() => setCreating(false)} />}
      <ExerciseFilters {...{ query, setQuery, muscle, setMuscle }} />
      <Card>
        <p className="muted" style={{ marginTop: 0 }}>{list.length} ejercicios</p>
        <ul className="list">
          {list.map((e) => (
            <li key={e.id}>
              <Link className="row" to={`/entrenar/ejercicios/${e.id}`}>
                <span>{e.name} {e.isCustom && <span className="tag">propio</span>}<br /><span className="sub">{exerciseSubtitle(e)}</span></span><span>›</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function CustomExerciseForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<Muscle>('pecho');
  const [equipment, setEquipment] = useState<Equipment>('otro');
  const [tracking, setTracking] = useState<TrackingType>('weight_reps');
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await db.exercises.add({ id: `custom-${newId()}`, name: name.trim(), aliases: [], primaryMuscles: [muscle], secondaryMuscles: [], equipment, trackingType: tracking, isCustom: true });
    onDone();
  }
  return (
    <Card title="Nuevo ejercicio propio">
      <form onSubmit={save}>
        <label className="field"><span>Nombre</span><input required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="inline">
          <select value={muscle} onChange={(e) => setMuscle(e.target.value as Muscle)} aria-label="Músculo principal">
            {Object.entries(MUSCLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)} aria-label="Material">
            {Object.entries(EQUIPMENT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={tracking} onChange={(e) => setTracking(e.target.value as TrackingType)} aria-label="Tipo de registro">
            {Object.entries(TRACKING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className="btn primary">Guardar</button>
        </div>
      </form>
    </Card>
  );
}
