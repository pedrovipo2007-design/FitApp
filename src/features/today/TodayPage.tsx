import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Empty } from '../../components/ui';
import { body, training, useActiveSession } from '../../app/hooks';
import { fmtNumber, formatDateTime, localDate } from '../../app/dates';
import { changeOver, movingAverage } from '../../domain/body/trends';
import { db } from '../../db/schema';

export function TodayPage() {
  const navigate = useNavigate();
  const active = useActiveSession();
  const today = localDate();
  const weights = useLiveQuery(() => body.list('weight'), []);
  const lastSession = useLiveQuery(async () => (await training.finishedSessions())[0], []);
  const foodCount = useLiveQuery(() => db.foodLog.where('date').equals(today).count(), [today]);

  const trend = weights ? movingAverage(weights) : [];
  const last = trend[trend.length - 1];
  const delta7 = changeOver(trend, 7);

  async function startEmpty() {
    const profile = await db.profile.get('me');
    await training.startSession({ defaultRestSec: profile?.defaultRestSec ?? 90 });
    navigate('/entrenar/sesion');
  }

  return (
    <>
      <header className="page-header"><h1>Hoy</h1></header>
      <div className="inline" style={{ marginBottom: 14 }}>
        <Link className="btn" to="/comer">+ Comida</Link>
        {active ? <Link className="btn primary" to="/entrenar/sesion">Seguir entrenamiento</Link> : <button className="btn primary" onClick={startEmpty}>+ Entrenamiento</button>}
        <Link className="btn" to="/progreso">+ Peso</Link>
      </div>
      <div className="grid-2">
        <Card title="Alimentación">
          <p className="muted">
            {foodCount ? `${foodCount} alimentos registrados hoy.` : 'Aún no has registrado comidas hoy.'} El resumen de calorías, macros y
            micronutrientes aparecerá aquí cuando esté lista la base de alimentos.
          </p>
          <Link to="/comer">Ir a Comer</Link>
        </Card>
        <Card title="Entrenamiento">
          {active ? (
            <p>En curso: <b>{active.name}</b></p>
          ) : lastSession ? (
            <p>Último: <Link to={`/entrenar/historial/${lastSession.id}`}>{lastSession.name}</Link> <span className="muted">· {formatDateTime(lastSession.startedAt)}</span></p>
          ) : (
            <Empty>Todavía no has registrado entrenamientos.</Empty>
          )}
          <Link to="/entrenar">Ver rutinas</Link>
        </Card>
        <Card title="Peso">
          {last ? (
            <div className="stats">
              <div className="stat"><b>{fmtNumber(last.value)} kg</b><span>Último registro</span></div>
              <div className="stat"><b>{fmtNumber(last.average)} kg</b><span>Media 7 días</span></div>
              {delta7 !== undefined && <div className="stat"><b>{delta7 > 0 ? '+' : ''}{fmtNumber(delta7)} kg</b><span>Cambio en 7 días</span></div>}
            </div>
          ) : <Empty>Sin registros de peso.</Empty>}
        </Card>
      </div>
    </>
  );
}
