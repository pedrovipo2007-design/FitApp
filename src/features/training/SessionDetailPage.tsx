import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { training, useExercisesMap } from '../../app/hooks';
import { formatDateTime } from '../../app/dates';
import { Card, PageHeader } from '../../components/ui';
import { db } from '../../db/schema';
import { formatDuration, newRecords, personalRecords, volumeKg, type PersonalRecords } from '../../domain/training/metrics';
import { describeSet, SET_TYPE_NAMES } from './setFormat';

const PR_LABELS: Record<keyof PersonalRecords, string> = {
  maxWeightKg: 'peso máximo',
  maxReps: 'repeticiones',
  bestEstimated1RM: '1RM estimado',
  maxSessionVolumeKg: 'volumen',
};

export function SessionDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const exercises = useExercisesMap();
  const data = useLiveQuery(async () => {
    const detail = await training.sessionDetail(id);
    if (!detail) return null;
    // Récords: compara con todas las sesiones anteriores a esta
    const records: Record<string, (keyof PersonalRecords)[]> = {};
    for (const se of detail.exercises) {
      const prevSets = await db.sets.where('exerciseId').equals(se.exerciseId).filter((s) => s.sessionId !== id && s.completed).toArray();
      const prevSessions = new Map((await db.sessions.bulkGet([...new Set(prevSets.map((s) => s.sessionId))])).filter(Boolean).map((s) => [s!.id, s!]));
      const before = prevSets.filter((s) => (prevSessions.get(s.sessionId)?.startedAt ?? Infinity) < detail.session.startedAt);
      if (before.length) records[se.id] = newRecords(personalRecords(before), personalRecords(se.sets));
    }
    return { ...detail, records };
  }, [id]);

  if (data === null) return <PageHeader title="Entrenamiento no encontrado" back="/entrenar/historial" />;
  if (!data || !exercises) return null;
  const { session } = data;
  const allSets = data.exercises.flatMap((e) => e.sets);

  return (
    <>
      <PageHeader title={session.name} back="/entrenar/historial" />
      <p className="muted" style={{ marginTop: -8 }}>{formatDateTime(session.startedAt)}</p>
      <div className="stats" style={{ marginBottom: 14 }}>
        <div className="stat"><b>{formatDuration(((session.endedAt ?? session.startedAt) - session.startedAt) / 1000)}</b><span>Duración</span></div>
        <div className="stat"><b>{allSets.filter((s) => s.setType !== 'warmup').length}</b><span>Series efectivas</span></div>
        <div className="stat"><b>{Math.round(volumeKg(allSets))} kg</b><span>Volumen</span></div>
        {session.feeling && <div className="stat"><b>{session.feeling}/5</b><span>Sensación</span></div>}
      </div>
      {session.notes && <Card title="Notas"><p style={{ margin: 0 }}>{session.notes}</p></Card>}
      <div className="grid-2">
        {data.exercises.map((se) => {
          const ex = exercises.get(se.exerciseId);
          const prs = data.records[se.id] ?? [];
          return (
            <Card key={se.id} title={ex?.name ?? se.exerciseId} action={ex && <Link to={`/entrenar/ejercicios/${ex.id}`} className="sub">Ver progreso</Link>}>
              {prs.length > 0 && <p className="pill" style={{ display: 'inline-block' }}>🏆 Récord: {prs.map((k) => PR_LABELS[k]).join(', ')}</p>}
              <ol style={{ margin: 0, paddingLeft: 20 }}>
                {se.sets.map((s) => (
                  <li key={s.id} className={s.setType === 'warmup' ? 'muted' : ''}>
                    {ex ? describeSet(s, ex.trackingType) : ''}
                    {s.setType !== 'normal' && <span className="tag" style={{ marginLeft: 6 }}>{SET_TYPE_NAMES[s.setType]}</span>}
                    {s.restTakenSec !== undefined && s.restTakenSec > 0 && <span className="sub"> · descanso {formatDuration(s.restTakenSec)}</span>}
                  </li>
                ))}
              </ol>
              {se.notes && <p className="muted">{se.notes}</p>}
            </Card>
          );
        })}
      </div>
      <button className="btn danger" style={{ marginTop: 16 }} onClick={async () => { await training.discardSession(session.id); navigate('/entrenar/historial'); }}>
        Borrar este entrenamiento
      </button>
    </>
  );
}
