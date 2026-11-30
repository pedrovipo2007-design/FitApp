import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { training } from '../../app/hooks';
import { formatDateTime } from '../../app/dates';
import { Card, Empty, PageHeader } from '../../components/ui';
import { db } from '../../db/schema';
import { formatDuration, volumeKg } from '../../domain/training/metrics';

export function HistoryPage() {
  const sessions = useLiveQuery(async () => {
    const list = await training.finishedSessions();
    return Promise.all(list.map(async (s) => {
      const sets = await db.sets.where('sessionId').equals(s.id).toArray();
      return { ...s, sets: sets.filter((x) => x.completed && x.setType !== 'warmup').length, volume: volumeKg(sets) };
    }));
  }, []);

  // Agrupa por mes
  const groups = new Map<string, NonNullable<typeof sessions>>();
  for (const s of sessions ?? []) {
    const key = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(new Date(s.startedAt));
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }

  return (
    <>
      <PageHeader title="Historial" back="/entrenar" />
      {sessions?.length === 0 && <Empty>Aún no hay entrenamientos terminados.</Empty>}
      {[...groups.entries()].map(([month, list]) => (
        <Card key={month} title={`${month.charAt(0).toUpperCase()}${month.slice(1)} · ${list.length} entrenamientos`}>
          <ul className="list">
            {list.map((s) => (
              <li key={s.id}>
                <Link className="row" to={`/entrenar/historial/${s.id}`}>
                  <span>{s.name}<br /><span className="sub">{formatDateTime(s.startedAt)} · {formatDuration(((s.endedAt ?? s.startedAt) - s.startedAt) / 1000)}</span></span>
                  <span className="sub" style={{ textAlign: 'right' }}>{s.sets} series<br />{Math.round(s.volume)} kg</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
