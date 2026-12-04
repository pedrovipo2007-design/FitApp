import { useLiveQuery } from 'dexie-react-hooks';
import { useParams } from 'react-router-dom';
import { fmtNumber, formatDay, localDate } from '../../app/dates';
import { Card, Empty, LineChart, PageHeader } from '../../components/ui';
import { EQUIPMENT_LABELS, MUSCLE_LABELS, TRACKING_LABELS } from '../../data/exercises';
import { db } from '../../db/schema';
import { estimatedOneRepMax, isWorkingSet, personalRecords } from '../../domain/training/metrics';
import { describeSet } from './setFormat';

export function ExerciseDetailPage() {
  const { id = '' } = useParams();
  const exercise = useLiveQuery(() => db.exercises.get(id), [id]);
  const history = useLiveQuery(async () => {
    const sets = await db.sets.where('exerciseId').equals(id).filter((s) => s.completed).toArray();
    const sessions = (await db.sessions.bulkGet([...new Set(sets.map((s) => s.sessionId))])).filter((s) => s?.endedAt !== undefined);
    return sessions
      .map((ses) => ({ session: ses!, sets: sets.filter((s) => s.sessionId === ses!.id).sort((a, b) => a.order - b.order) }))
      .sort((a, b) => b.session.startedAt - a.session.startedAt);
  }, [id]);

  if (!exercise) return <PageHeader title="Ejercicio" back="/entrenar/ejercicios" />;
  const allSets = history?.flatMap((h) => h.sets) ?? [];
  const pr = personalRecords(allSets);
  const usesWeight = exercise.trackingType === 'weight_reps';
  const chart = [...(history ?? [])].reverse().map((h) => {
    const best = Math.max(0, ...h.sets.filter(isWorkingSet).map((s) => (usesWeight ? estimatedOneRepMax(s.weightKg, s.reps) ?? 0 : s.reps ?? s.durationSec ?? 0)));
    return { label: formatDay(localDate(new Date(h.session.startedAt))), value: best };
  }).filter((p) => p.value > 0);

  return (
    <>
      <PageHeader title={exercise.name} back="/entrenar/ejercicios" />
      <div className="grid-2">
        <div>
          <Card>
            <p style={{ marginTop: 0 }}>
              <b>Músculos:</b> {exercise.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
              {exercise.secondaryMuscles.length > 0 && <span className="muted"> (secundarios: {exercise.secondaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')})</span>}
            </p>
            <p><b>Material:</b> {EQUIPMENT_LABELS[exercise.equipment]} · <b>Registro:</b> {TRACKING_LABELS[exercise.trackingType]}</p>
          </Card>
          <Card title="Récords personales">
            {allSets.length === 0 ? <Empty>Aún no has hecho este ejercicio.</Empty> : (
              <div className="stats">
                {pr.maxWeightKg !== undefined && <div className="stat"><b>{fmtNumber(pr.maxWeightKg)} kg</b><span>Peso máximo</span></div>}
                {pr.maxReps !== undefined && <div className="stat"><b>{pr.maxReps}</b><span>Reps máximas</span></div>}
                {pr.bestEstimated1RM !== undefined && <div className="stat"><b>{fmtNumber(pr.bestEstimated1RM)} kg</b><span>1RM estimado*</span></div>}
                {pr.maxSessionVolumeKg !== undefined && <div className="stat"><b>{fmtNumber(pr.maxSessionVolumeKg, 0)} kg</b><span>Volumen máx. sesión</span></div>}
              </div>
            )}
            {pr.bestEstimated1RM !== undefined && <p className="muted">* Estimación con la fórmula de Epley, solo orientativa.</p>}
          </Card>
          <Card title={usesWeight ? 'Progresión (1RM estimado)' : 'Progresión'}>
            <LineChart unit={usesWeight ? 'kg' : ''} points={chart} />
          </Card>
        </div>
        <Card title="Historial">
          {!history?.length ? <Empty>Sin registros.</Empty> : (
            <ul className="list">
              {history.map((h) => (
                <li key={h.session.id} style={{ padding: '8px 0' }}>
                  <b>{formatDay(localDate(new Date(h.session.startedAt)))}</b> <span className="sub">{h.session.name}</span>
                  <ol style={{ margin: '4px 0', paddingLeft: 20 }}>
                    {h.sets.map((s) => <li key={s.id} className={s.setType === 'warmup' ? 'muted' : ''}>{describeSet(s, exercise.trackingType)}</li>)}
                  </ol>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
