import { useLiveQuery } from 'dexie-react-hooks';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, HealthDisclaimer, PageHeader } from '../../components/ui';
import { deleteAllData, exportData, importData } from '../../db/backup';
import { ACTIVITY_LABELS, GOAL_LABELS, type ActivityLevel, type Goal } from '../../db/profile';
import { db } from '../../db/schema';

export function MorePage() {
  const profile = useLiveQuery(() => db.profile.get('me'), []);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function doExport() {
    const data = await exportData(db);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fitapp-copia-${data.exportedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Copia descargada. Guárdala en un lugar seguro: contiene datos de salud.');
  }

  async function doImport(file: File) {
    try {
      await importData(db, JSON.parse(await file.text()));
      setMsg('Datos importados.');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'No se pudo importar el archivo.');
    }
  }

  if (!profile) return null;
  const update = (changes: Partial<typeof profile>) => db.profile.update('me', { ...changes, updatedAt: Date.now() });

  return (
    <>
      <PageHeader title="Más" />
      <div className="grid-2">
        <div>
          <Card title="Perfil">
            <label className="field"><span>Objetivo</span>
              <select value={profile.goal} onChange={(e) => update({ goal: e.target.value as Goal })}>
                {Object.entries(GOAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field"><span>Nivel de actividad</span>
              <select value={profile.activityLevel} onChange={(e) => update({ activityLevel: e.target.value as ActivityLevel })}>
                {Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field"><span>Altura (cm)</span>
              <input type="number" value={profile.heightCm} onChange={(e) => update({ heightCm: Number(e.target.value) })} />
            </label>
            <label className="field"><span>Descanso por defecto entre series (s)</span>
              <input type="number" min={0} step={15} value={profile.defaultRestSec} onChange={(e) => update({ defaultRestSec: Number(e.target.value) })} />
            </label>
            <p className="muted">Los objetivos de nutrientes (valores EFSA según sexo y edad, editables) se mostrarán aquí con la base de alimentos.</p>
          </Card>
          <Card title="Entrenamiento">
            <ul className="list">
              <li><Link className="row" to="/entrenar/ejercicios">Ejercicios <span>›</span></Link></li>
              <li><Link className="row" to="/entrenar/historial">Historial <span>›</span></Link></li>
            </ul>
          </Card>
        </div>
        <div>
          <Card title="Datos y privacidad">
            <p className="muted">Tus datos se guardan solo en este dispositivo y en este navegador. No se envían a ningún servidor. Si borras los datos del navegador, se pierden: exporta una copia de vez en cuando.</p>
            <div className="inline">
              <button className="btn" onClick={doExport}>Exportar copia</button>
              <button className="btn" onClick={() => fileRef.current?.click()}>Importar copia</button>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
            </div>
            <div style={{ marginTop: 12 }}>
              {confirmDelete ? (
                <div className="inline">
                  <span>¿Borrar todos tus datos? No se puede deshacer.</span>
                  <button className="btn danger" onClick={async () => { await deleteAllData(db); }}>Sí, borrar</button>
                  <button className="btn" onClick={() => setConfirmDelete(false)}>Cancelar</button>
                </div>
              ) : <button className="btn danger" onClick={() => setConfirmDelete(true)}>Borrar todos los datos</button>}
            </div>
            {msg && <p>{msg}</p>}
          </Card>
          <Card title="Aviso">
            <HealthDisclaimer />
            <p className="muted">FitApp · prototipo v0.1 · Licencia Apache 2.0</p>
          </Card>
        </div>
      </div>
    </>
  );
}
