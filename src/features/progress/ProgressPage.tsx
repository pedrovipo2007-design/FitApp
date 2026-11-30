import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { body } from '../../app/hooks';
import { fmtNumber, formatDay, localDate } from '../../app/dates';
import { Card, Empty, LineChart, PageHeader } from '../../components/ui';
import { changeOver, movingAverage } from '../../domain/body/trends';
import { BODY_METRICS, type BodyMetricType } from '../../domain/body/types';

export function ProgressPage() {
  const [type, setType] = useState<BodyMetricType>('weight');
  const [value, setValue] = useState('');
  const [date, setDate] = useState(localDate());
  const [error, setError] = useState<string>();
  const def = BODY_METRICS[type];
  const metrics = useLiveQuery(() => body.list(type), [type]) ?? [];
  const trend = movingAverage(metrics);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    try {
      await body.add(type, Number(value.replace(',', '.')), date);
      setValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <>
      <PageHeader title="Progreso" />
      <div className="chips" style={{ marginBottom: 12 }}>
        {(Object.keys(BODY_METRICS) as BodyMetricType[]).map((t) => (
          <button key={t} className={`chip${t === type ? ' active' : ''}`} onClick={() => setType(t)}>{BODY_METRICS[t].label}</button>
        ))}
      </div>
      <div className="grid-2">
        <div>
          <Card title={`Registrar ${def.label.toLowerCase()}`}>
            <form onSubmit={save} className="inline">
              <input type="number" inputMode="decimal" step="0.1" required placeholder={def.unit} aria-label={`${def.label} en ${def.unit}`} value={value} onChange={(e) => setValue(e.target.value)} style={{ width: 110 }} />
              <input type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} aria-label="Fecha" />
              <button className="btn primary">Guardar</button>
            </form>
            {error && <p className="error">{error}</p>}
          </Card>
          <Card title="Evolución">
            <LineChart unit={def.unit} points={trend.map((p) => ({ label: formatDay(p.date), value: p.value, average: p.average }))} />
            {trend.length > 1 && (
              <p className="muted">
                Línea continua: media móvil de 7 días.
                {changeOver(trend, 30) !== undefined && ` Cambio en 30 días: ${fmtNumber(changeOver(trend, 30)!)} ${def.unit}.`}
              </p>
            )}
          </Card>
        </div>
        <Card title="Registros">
          {metrics.length === 0 ? <Empty>Sin registros.</Empty> : (
            <ul className="list">
              {[...metrics].reverse().map((m) => (
                <li key={m.id} className="row">
                  <span>{formatDay(m.date)}</span>
                  <span className="inline"><b>{fmtNumber(m.value)} {m.unit}</b><button className="link-btn" aria-label="Borrar registro" onClick={() => body.remove(m.id)}>✕</button></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
