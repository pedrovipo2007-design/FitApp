import { Card, PageHeader } from '../../components/ui';

const DIET_TYPES = ['Omnívora', 'Mediterránea', 'Vegetariana', 'Vegana', 'Alta en proteínas', 'Personalizada'];

/** Espacio reservado para el planificador de dietas (lógica en el dominio nutricional, D12 y D14). */
export function PlannerPage() {
  return (
    <>
      <PageHeader title="Planificador" back="/comer" />
      <Card title="Tipo de dieta">
        <div className="chips soon">
          {DIET_TYPES.map((d) => <button key={d} className="chip" disabled>{d}</button>)}
        </div>
      </Card>
      <Card title="Próximamente">
        <ul>
          <li>Plantillas de día que cubran tus objetivos de macro y micronutrientes.</li>
          <li>“¿Qué me falta hoy?”: propuestas de alimentos para completar los nutrientes pendientes.</li>
        </ul>
        <p className="muted">Las propuestas son orientativas para adultos sanos y no sustituyen el consejo de un profesional.</p>
      </Card>
    </>
  );
}
