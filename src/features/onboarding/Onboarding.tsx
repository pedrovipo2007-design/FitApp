import { useState } from 'react';
import { HealthDisclaimer } from '../../components/ui';
import { body } from '../../app/hooks';
import { localDate } from '../../app/dates';
import { ACTIVITY_LABELS, GOAL_LABELS, type ActivityLevel, type Goal, type Sex } from '../../db/profile';
import { db } from '../../db/schema';
import { addSampleRoutines } from '../../db/seed';

const thisYear = new Date().getFullYear();

/** Primer uso: aviso, datos básicos y objetivo. Los objetivos de nutrientes (EFSA por sexo y edad) los calcula el dominio nutricional. */
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [birthYear, setBirthYear] = useState<number>(thisYear - 30);
  const [sex, setSex] = useState<Sex>('female');
  const [heightCm, setHeightCm] = useState<number>(170);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [activityLevel, setActivity] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<Goal>('maintain');
  const [samples, setSamples] = useState(true);
  const [error, setError] = useState<string>();

  const age = thisYear - birthYear;

  async function finish() {
    setError(undefined);
    if (age < 18) return setError('El prototipo está pensado solo para personas adultas (18 años o más).');
    if (heightCm < 120 || heightCm > 230) return setError('Revisa la altura (entre 120 y 230 cm).');
    try {
      const now = Date.now();
      await body.add('weight', weightKg, localDate());
      if (samples) await addSampleRoutines(db);
      await db.profile.put({ id: 'me', birthYear, sex, heightCm, activityLevel, goal, defaultRestSec: 90, disclaimerAcceptedAt: now, createdAt: now, updatedAt: now });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="page" style={{ maxWidth: 520, margin: '0 auto' }}>
      <h1 style={{ color: 'var(--primary)', fontSize: '2rem' }}>FitApp</h1>
      {step === 0 && (
        <>
          <p>Registra lo que comes, tus entrenamientos y tu progreso. Tus datos se guardan solo en este dispositivo.</p>
          <HealthDisclaimer />
          <label className="inline" style={{ margin: '16px 0' }}>
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            <span>He leído y entiendo este aviso.</span>
          </label>
          <button className="btn primary block" disabled={!accepted} onClick={() => setStep(1)}>Continuar</button>
        </>
      )}
      {step === 1 && (
        <>
          <p className="muted">Usamos el sexo y la edad para proponerte valores de referencia de nutrientes (EFSA). Podrás cambiarlos.</p>
          <label className="field"><span>Sexo</span>
            <select value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
              <option value="female">Mujer</option>
              <option value="male">Hombre</option>
            </select>
          </label>
          <label className="field"><span>Año de nacimiento</span>
            <input type="number" value={birthYear} onChange={(e) => setBirthYear(Number(e.target.value))} />
          </label>
          <label className="field"><span>Altura (cm)</span>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
          </label>
          <label className="field"><span>Peso actual (kg)</span>
            <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
          </label>
          <label className="field"><span>Nivel de actividad</span>
            <select value={activityLevel} onChange={(e) => setActivity(e.target.value as ActivityLevel)}>
              {Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="field"><span>Objetivo</span>
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {Object.entries(GOAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="inline" style={{ margin: '8px 0 16px' }}>
            <input type="checkbox" checked={samples} onChange={(e) => setSamples(e.target.checked)} />
            <span>Añadir dos rutinas de ejemplo</span>
          </label>
          {error && <p className="error">{error}</p>}
          <div className="inline">
            <button className="btn" onClick={() => setStep(0)}>Atrás</button>
            <button className="btn primary" style={{ flex: 1 }} onClick={finish}>Empezar</button>
          </div>
        </>
      )}
    </div>
  );
}
