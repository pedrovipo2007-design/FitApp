import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { training, useExercisesMap } from '../../app/hooks';
import { Card, Empty, NumberInput, PageHeader } from '../../components/ui';
import { db } from '../../db/schema';
import type { RoutineItem } from '../../domain/training/types';
import { ExercisePicker } from './ExercisePicker';

type Draft = Omit<RoutineItem, 'id' | 'routineId' | 'order'> & { key: string };

export function RoutineEditorPage() {
  const { id = 'nueva' } = useParams();
  const isNew = id === 'nueva';
  const navigate = useNavigate();
  const exercises = useExercisesMap();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Draft[]>([]);
  const [picking, setPicking] = useState(false);
  const [loaded, setLoaded] = useState(isNew);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const r = await db.routines.get(id);
      if (!r) return navigate('/entrenar', { replace: true });
      setName(r.name);
      setNotes(r.notes ?? '');
      setItems((await training.routineItems(id)).map(({ id: key, routineId: _r, order: _o, ...rest }) => ({ ...rest, key })));
      setLoaded(true);
    })();
  }, [id, isNew, navigate]);

  const update = (key: string, changes: Partial<Draft>) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...changes } : x)));
  const move = (i: number, d: number) => setItems((xs) => {
    const j = i + d;
    if (j < 0 || j >= xs.length) return xs;
    const copy = [...xs];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  });

  async function save() {
    await training.saveRoutine({ id: isNew ? undefined : id, name, notes: notes || undefined }, items.map(({ key: _k, ...rest }) => rest));
    navigate('/entrenar');
  }

  async function remove() {
    await training.deleteRoutine(id);
    navigate('/entrenar');
  }

  if (!loaded) return null;
  return (
    <>
      <PageHeader title={isNew ? 'Nueva rutina' : 'Editar rutina'} back="/entrenar" actions={<button className="btn primary small" onClick={save} disabled={!name.trim()}>Guardar</button>} />
      <Card>
        <label className="field"><span>Nombre</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="p. ej. Torso A" /></label>
        <label className="field"><span>Notas</span><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      </Card>
      {items.length === 0 && <Empty>Añade ejercicios a la rutina.</Empty>}
      {items.map((it, i) => (
        <Card key={it.key} title={exercises?.get(it.exerciseId)?.name ?? it.exerciseId} action={
          <span className="inline">
            <button className="link-btn" aria-label="Subir" onClick={() => move(i, -1)}>↑</button>
            <button className="link-btn" aria-label="Bajar" onClick={() => move(i, 1)}>↓</button>
            <button className="link-btn" aria-label="Quitar" onClick={() => setItems((xs) => xs.filter((x) => x.key !== it.key))}>✕</button>
          </span>
        }>
          <div className="inline">
            <label className="field"><span>Series</span><NumberInput label="Series" value={it.targetSets} min={1} step={1} onChange={(v) => update(it.key, { targetSets: Math.max(1, v ?? 1) })} className="narrow" /></label>
            <label className="field"><span>Reps mín.</span><NumberInput label="Repeticiones mínimas" value={it.targetRepsMin} step={1} onChange={(v) => update(it.key, { targetRepsMin: v })} /></label>
            <label className="field"><span>Reps máx.</span><NumberInput label="Repeticiones máximas" value={it.targetRepsMax} step={1} onChange={(v) => update(it.key, { targetRepsMax: v })} /></label>
            <label className="field"><span>Peso (kg)</span><NumberInput label="Peso orientativo" value={it.targetWeightKg} step={0.5} onChange={(v) => update(it.key, { targetWeightKg: v })} /></label>
            <label className="field"><span>Descanso (s)</span><NumberInput label="Descanso en segundos" value={it.restSeconds} step={15} onChange={(v) => update(it.key, { restSeconds: v ?? 0 })} /></label>
            <label className="field"><span>Superserie</span>
              <input value={it.supersetGroup ?? ''} placeholder="A, B…" maxLength={2} style={{ width: 70 }} onChange={(e) => update(it.key, { supersetGroup: e.target.value.toUpperCase() || undefined })} />
            </label>
          </div>
        </Card>
      ))}
      {picking ? (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onPick={async (e) => {
            const profile = await db.profile.get('me');
            setItems((xs) => [...xs, { key: crypto.randomUUID(), exerciseId: e.id, targetSets: 3, restSeconds: profile?.defaultRestSec ?? 90 }]);
            setPicking(false);
          }}
        />
      ) : <button className="btn block" onClick={() => setPicking(true)}>+ Añadir ejercicio</button>}
      {!isNew && <button className="btn danger" style={{ marginTop: 24 }} onClick={remove}>Borrar rutina</button>}
    </>
  );
}
