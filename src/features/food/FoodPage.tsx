import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Empty, PageHeader } from '../../components/ui';
import { formatDay, fmtNumber, localDate, shiftDate } from '../../app/dates';
import { db } from '../../db/schema';
import { MEAL_SLOTS } from './contract';

/**
 * Diario de comidas. La búsqueda de alimentos, la ficha nutricional y el resumen de nutrientes
 * se conectan cuando se fusione la rama de datos nutricionales (feat/nutrition-data).
 */
export function FoodPage() {
  const [date, setDate] = useState(localDate());
  const entries = useLiveQuery(() => db.foodLog.where('date').equals(date).toArray(), [date]) ?? [];

  return (
    <>
      <PageHeader title="Comer" actions={<><Link className="btn small" to="/comer/recetas">Recetas</Link><Link className="btn small" to="/comer/planificador">Planificador</Link></>} />
      <div className="inline" style={{ marginBottom: 12 }}>
        <button className="btn small" onClick={() => setDate(shiftDate(date, -1))} aria-label="Día anterior">‹</button>
        <b style={{ minWidth: 120, textAlign: 'center' }}>{formatDay(date)}</b>
        <button className="btn small" onClick={() => setDate(shiftDate(date, 1))} aria-label="Día siguiente" disabled={date >= localDate()}>›</button>
      </div>
      <p className="disclaimer">La base de alimentos (CIQUAL y USDA, con la fuente de cada dato) se está preparando. Mientras tanto el diario muestra la estructura de comidas.</p>
      <div className="grid-2">
        {MEAL_SLOTS.map((slot) => {
          const items = entries.filter((e) => e.mealSlot === slot.id);
          return (
            <Card key={slot.id} title={slot.label} action={<button className="btn small" disabled title="Disponible cuando esté la base de alimentos">+ Añadir</button>}>
              {items.length === 0 ? <Empty>Nada registrado.</Empty> : (
                <ul className="list">
                  {items.map((e) => (
                    <li key={e.id} className="row"><span>{e.foodName}<br /><span className="sub">{fmtNumber(e.quantity)} {e.unit} · {fmtNumber(e.grams, 0)} g</span></span></li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
