import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router-dom';
import { training, useActiveSession } from '../../app/hooks';
import { formatDateTime } from '../../app/dates';
import { Card, Empty, PageHeader } from '../../components/ui';
import { db } from '../../db/schema';

export function TrainingPage() {
  const navigate = useNavigate();
  const active = useActiveSession();
  const routines = useLiveQuery(async () => {
    const rs = await db.routines.orderBy('order').toArray();
    return Promise.all(rs.map(async (r) => ({ ...r, count: await db.routineItems.where('routineId').equals(r.id).count() })));
  }, []);
  const recent = useLiveQuery(async () => (await training.finishedSessions()).slice(0, 3), []);

  async function start(routineId?: string) {
    const profile = await db.profile.get('me');
    await training.startSession({ routineId, defaultRestSec: profile?.defaultRestSec ?? 90 });
    navigate('/entrenar/sesion');
  }

  return (
    <>
      <PageHeader title="Entrenar" actions={<><Link className="btn small" to="/entrenar/ejercicios">Ejercicios</Link><Link className="btn small" to="/entrenar/historial">Historial</Link></>} />
      {active ? (
        <Link className="btn primary block" to="/entrenar/sesion" style={{ display: 'block', textAlign: 'center', marginBottom: 14 }}>Seguir con “{active.name}”</Link>
      ) : (
        <button className="btn primary block" style={{ marginBottom: 14 }} onClick={() => start()}>Empezar entrenamiento vacío</button>
      )}
      <div className="grid-2">
        <Card title="Mis rutinas" action={<Link className="btn small" to="/entrenar/rutinas/nueva">+ Nueva</Link>}>
          {!routines?.length ? <Empty>No tienes rutinas. Crea una o empieza un entrenamiento vacío.</Empty> : (
            <ul className="list">
              {routines.map((r) => (
                <li key={r.id} className="row">
                  <Link to={`/entrenar/rutinas/${r.id}`} style={{ color: 'inherit', textDecoration: 'none', flex: 1 }}>
                    {r.name}<br /><span className="sub">{r.count} ejercicios</span>
                  </Link>
                  <button className="btn small primary" disabled={!!active} onClick={() => start(r.id)}>Empezar</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Últimos entrenamientos" action={<Link to="/entrenar/historial">Ver todo</Link>}>
          {!recent?.length ? <Empty>Aún no hay entrenamientos terminados.</Empty> : (
            <ul className="list">
              {recent.map((s) => (
                <li key={s.id}><Link className="row" to={`/entrenar/historial/${s.id}`}><span>{s.name}</span><span className="sub">{formatDateTime(s.startedAt)}</span></Link></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
