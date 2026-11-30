import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { training, useActiveSession, useExercisesMap } from '../../app/hooks';
import { useRestTimer } from '../../app/RestTimerContext';
import { Card, Empty, PageHeader } from '../../components/ui';
import { db } from '../../db/schema';
import { formatDuration, volumeKg } from '../../domain/training/metrics';
import type { Exercise, SessionExercise, SetLog, SetType } from '../../domain/training/types';
import { ExercisePicker } from './ExercisePicker';
import { describeSet, FIELDS_BY_TRACKING, SET_TYPE_LABELS, SET_TYPE_NAMES, type SetField } from './setFormat';

export function SessionPage() {
  const session = useActiveSession();
  const navigate = useNavigate();
  const exercises = useExercisesMap();
  const timer = useRestTimer();
  const [picking, setPicking] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const detail = useLiveQuery(() => (session ? training.sessionDetail(session.id) : undefined), [session?.id]);

  if (session === null) {
    return (
      <>
        <PageHeader title="Entrenamiento" back="/entrenar" />
        <Empty>No hay ningún entrenamiento en curso. <Link to="/entrenar">Empieza uno</Link>.</Empty>
      </>
    );
  }
  if (!session || !detail || !exercises) return null;

  const allSets = detail.exercises.flatMap((e) => e.sets);
  const doneCount = allSets.filter((s) => s.completed).length;

  async function onToggle(set: SetLog, se: SessionExercise) {
    const restTaken = timer.state.startedAt !== null ? timer.elapsed() : undefined;
    const completed = await training.toggleSetDone(set.id, restTaken);
    if (completed && se.restSeconds > 0) timer.start(se.restSeconds);
  }

  return (
    <>
      <PageHeader title={session.name} back="/entrenar" actions={<button className="btn primary small" onClick={() => setFinishing(true)}>Terminar</button>} />
      <div className="stats" style={{ marginBottom: 14 }}>
        <div className="stat"><b>{formatDuration((now - session.startedAt) / 1000)}</b><span>Duración</span></div>
        <div className="stat"><b>{doneCount}</b><span>Series hechas</span></div>
        <div className="stat"><b>{Math.round(volumeKg(allSets))} kg</b><span>Volumen</span></div>
      </div>

      {finishing && <FinishCard sessionId={session.id} pending={allSets.length - doneCount} onCancel={() => setFinishing(false)} onDone={(id) => { timer.skip(); navigate(`/entrenar/historial/${id}`, { replace: true }); }} />}

      {detail.exercises.length === 0 && <Empty>Añade el primer ejercicio.</Empty>}
      {detail.exercises.map((se) => {
        const ex = exercises.get(se.exerciseId);
        return ex ? <SessionExerciseCard key={se.id} se={se} exercise={ex} onToggle={onToggle} /> : null;
      })}

      {picking ? (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onPick={async (e) => {
            const profile = await db.profile.get('me');
            const seId = await training.addExerciseToSession(session.id, e.id, profile?.defaultRestSec ?? 90);
            const prev = await training.lastSetsFor(e.id, session.id);
            const base = prev.filter((s) => s.setType !== 'warmup')[0];
            await training.addSet(seId, { weightKg: base?.weightKg, reps: base?.reps, durationSec: base?.durationSec, distanceM: base?.distanceM });
            setPicking(false);
          }}
        />
      ) : <button className="btn block" onClick={() => setPicking(true)}>+ Añadir ejercicio</button>}

      <button className="btn danger" style={{ marginTop: 24 }} onClick={async () => { await training.discardSession(session.id); timer.skip(); navigate('/entrenar'); }}>
        Descartar entrenamiento
      </button>
      <div style={{ height: 90 }} />
      <RestTimerBar />
    </>
  );
}

function SessionExerciseCard({ se, exercise, onToggle }: { se: SessionExercise & { sets: SetLog[] }; exercise: Exercise; onToggle: (s: SetLog, se: SessionExercise) => void }) {
  const previous = useLiveQuery(() => training.lastSetsFor(exercise.id, se.sessionId), [exercise.id, se.sessionId]) ?? [];
  const fields = FIELDS_BY_TRACKING[exercise.trackingType];
  const [showNotes, setShowNotes] = useState(!!se.notes);

  async function addSet() {
    const last = se.sets[se.sets.length - 1];
    await training.addSet(se.id, last ? { weightKg: last.weightKg, reps: last.reps, durationSec: last.durationSec, distanceM: last.distanceM } : {});
  }

  return (
    <Card
      title={`${se.supersetGroup ? `[${se.supersetGroup}] ` : ''}${exercise.name}`}
      action={
        <span className="inline">
          <label className="sub">Descanso
            <input type="number" min={0} step={15} defaultValue={se.restSeconds} style={{ width: 64, marginLeft: 4 }} aria-label="Descanso en segundos"
              onChange={(e) => db.sessionExercises.update(se.id, { restSeconds: Number(e.target.value) || 0 })} />s
          </label>
          <button className="link-btn" onClick={() => setShowNotes((v) => !v)}>Nota</button>
          <button className="link-btn" aria-label="Quitar ejercicio" onClick={() => training.removeSessionExercise(se.id)}>✕</button>
        </span>
      }
    >
      {showNotes && <textarea rows={2} style={{ width: '100%', marginBottom: 8 }} placeholder="Notas del ejercicio" defaultValue={se.notes} onChange={(e) => db.sessionExercises.update(se.id, { notes: e.target.value || undefined })} />}
      <div style={{ overflowX: 'auto' }}>
        <table className="sets">
          <thead>
            <tr>
              <th>#</th><th title="Tipo de serie">Tipo</th><th>Anterior</th>
              {fields.map((f) => <th key={f.field}>{f.label}</th>)}
              <th title="Esfuerzo percibido (1–10)">RPE</th><th>✓</th>
            </tr>
          </thead>
          <tbody>
            {se.sets.map((s, i) => (
              <tr key={s.id} className={s.completed ? 'done' : ''}>
                <td>{i + 1}</td>
                <td>
                  <select value={s.setType} aria-label="Tipo de serie" title={SET_TYPE_NAMES[s.setType]} onChange={(e) => training.updateSet(s.id, { setType: e.target.value as SetType })}>
                    {(Object.keys(SET_TYPE_LABELS) as SetType[]).map((t) => <option key={t} value={t}>{SET_TYPE_LABELS[t]}</option>)}
                  </select>
                </td>
                <td className="sub">{previous[i] ? describeSet(previous[i], exercise.trackingType) : '—'}</td>
                {fields.map((f) => <td key={f.field}><SetInput set={s} field={f.field} step={f.step} /></td>)}
                <td><SetInput set={s} field="rpe" step={0.5} /></td>
                <td>
                  <button className={`check${s.completed ? ' on' : ''}`} aria-label={s.completed ? 'Marcar como no hecha' : 'Marcar serie hecha'} onClick={() => onToggle(s, se)}>✓</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="inline" style={{ marginTop: 8 }}>
        <button className="btn small" onClick={addSet}>+ Serie</button>
        {se.sets.length > 0 && <button className="btn small" onClick={() => training.deleteSet(se.sets[se.sets.length - 1].id)}>− Serie</button>}
        <Link to={`/entrenar/ejercicios/${exercise.id}`} className="sub" style={{ marginLeft: 'auto' }}>Historial del ejercicio</Link>
      </div>
    </Card>
  );
}

/** Input no controlado para no perder lo que se teclea (p. ej. "62,") mientras se guarda en la base de datos. */
function SetInput({ set, field, step }: { set: SetLog; field: SetField | 'rpe'; step: number }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={step}
      min={field === 'weightKg' ? undefined : 0}
      max={field === 'rpe' ? 10 : undefined}
      aria-label={field}
      defaultValue={set[field] ?? ''}
      onChange={(e) => {
        const raw = e.target.value.replace(',', '.');
        const v = raw === '' ? undefined : Number(raw);
        if (v === undefined || Number.isFinite(v)) void training.updateSet(set.id, { [field]: v });
      }}
    />
  );
}

function RestTimerBar() {
  const timer = useRestTimer();
  if (timer.state.endsAt === null) return null;
  const pct = timer.state.totalSec ? (timer.remaining / timer.state.totalSec) * 100 : 0;
  return (
    <div className="timer" role="timer" aria-live="polite">
      <span>Descanso</span>
      <span className="time">{timer.remaining > 0 ? formatDuration(timer.remaining) : '¡Listo!'}</span>
      <button className="btn small" onClick={() => timer.adjust(-15)}>−15</button>
      <button className="btn small" onClick={() => timer.adjust(15)}>+15</button>
      <button className="btn small" onClick={timer.skip}>{timer.remaining > 0 ? 'Saltar' : 'Cerrar'}</button>
      <div className="timer-progress" style={{ width: `${pct}%` }} />
    </div>
  );
}

function FinishCard({ sessionId, pending, onCancel, onDone }: { sessionId: string; pending: number; onCancel: () => void; onDone: (id: string) => void }) {
  const [feeling, setFeeling] = useState<1 | 2 | 3 | 4 | 5 | undefined>();
  const [notes, setNotes] = useState('');
  return (
    <Card title="Terminar entrenamiento">
      {pending > 0 && <p className="muted">Hay {pending} series sin marcar como hechas. No se guardarán.</p>}
      <p style={{ marginBottom: 4 }}>¿Cómo te has sentido?</p>
      <div className="chips" style={{ marginBottom: 10 }}>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <button key={n} className={`chip${feeling === n ? ' active' : ''}`} onClick={() => setFeeling(n)}>{['😫', '😕', '😐', '🙂', '💪'][n - 1]} {n}</button>
        ))}
      </div>
      <textarea rows={2} style={{ width: '100%' }} placeholder="Notas de la sesión" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="inline" style={{ marginTop: 10 }}>
        <button className="btn" onClick={onCancel}>Seguir entrenando</button>
        <button className="btn primary" onClick={async () => { await training.finishSession(sessionId, { feeling, notes: notes || undefined }); onDone(sessionId); }}>Guardar entrenamiento</button>
      </div>
    </Card>
  );
}
