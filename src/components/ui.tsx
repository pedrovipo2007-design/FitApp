import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function PageHeader({ title, back, actions }: { title: string; back?: string; actions?: ReactNode }) {
  return (
    <header className="page-header">
      {back && <Link to={back} className="back" aria-label="Volver">‹</Link>}
      <h1>{title}</h1>
      <div className="actions">{actions}</div>
    </header>
  );
}

export function Card({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="card">
      {(title || action) && (
        <div className="card-head">
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function HealthDisclaimer() {
  return (
    <p className="disclaimer">
      FitApp es una herramienta de registro y seguimiento para adultos sanos. No es un producto sanitario, no da consejo
      médico ni sustituye a profesionales de la salud. Si tienes una enfermedad, estás embarazada o en periodo de
      lactancia, o tomas medicación, consulta a un profesional antes de cambiar tu dieta o tu entrenamiento.
    </p>
  );
}

/** Gráfica de línea mínima en SVG (valores y media). */
export function LineChart({ points, unit }: { points: { label: string; value: number; average?: number }[]; unit: string }) {
  if (points.length < 2) return <Empty>Añade al menos dos registros para ver la gráfica.</Empty>;
  const W = 320, H = 140, P = 24;
  const values = points.flatMap((p) => [p.value, p.average ?? p.value]);
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v: number) => H - P - ((v - min) * (H - 2 * P)) / span;
  const path = (get: (p: (typeof points)[number]) => number) => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(get(p)).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Evolución de ${points[0].value} a ${points[points.length - 1].value} ${unit}`}>
      <text x={2} y={y(max) + 4} className="axis">{max.toFixed(1)}</text>
      <text x={2} y={y(min) + 4} className="axis">{min.toFixed(1)}</text>
      <path d={path((p) => p.value)} className="line-raw" />
      {points[0].average !== undefined && <path d={path((p) => p.average!)} className="line-avg" />}
      {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r={2.5} className="dot" />)}
      <text x={P} y={H - 4} className="axis">{points[0].label}</text>
      <text x={W - P} y={H - 4} className="axis" textAnchor="end">{points[points.length - 1].label}</text>
    </svg>
  );
}

export function NumberInput(props: { value: number | undefined; onChange: (v: number | undefined) => void; step?: number; min?: number; placeholder?: string; label: string; className?: string }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={props.label}
      className={props.className}
      step={props.step ?? 'any'}
      min={props.min ?? 0}
      placeholder={props.placeholder}
      value={props.value ?? ''}
      onChange={(e) => {
        const v = e.target.value.replace(',', '.');
        props.onChange(v === '' ? undefined : Number(v));
      }}
    />
  );
}
