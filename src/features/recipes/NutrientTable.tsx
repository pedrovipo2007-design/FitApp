import { fmtNumber } from '../../app/dates';
import { NUTRIENTS } from '../../domain/nutrition/nutrients';
import type { NutrientGroup, NutrientId, NutrientValue } from '../../domain/nutrition/types';
import { sodiumMgToSaltG } from '../../domain/nutrition/units';

const GROUPS: { id: NutrientGroup; label: string }[] = [
  { id: 'energy', label: 'Energía' },
  { id: 'macro', label: 'Macronutrientes' },
  { id: 'fat_detail', label: 'Grasas en detalle' },
  { id: 'vitamin', label: 'Vitaminas' },
  { id: 'mineral', label: 'Minerales' },
  { id: 'other', label: 'Otros' },
];

function fmt(v: number) {
  return fmtNumber(v, v < 1 ? 3 : v < 10 ? 2 : 1);
}

/**
 * Tabla de nutrientes por ración y por 100 g, igual que la ficha de un alimento.
 * "≥ X" indica que algún ingrediente no tiene el dato (el valor es un mínimo).
 * "Sin datos" indica que ningún ingrediente lo tiene (nunca se muestra como 0).
 */
export function NutrientTable({ per100g, servingGrams }: { per100g: Partial<Record<NutrientId, NutrientValue>>; servingGrams: number }) {
  const value = (id: NutrientId): NutrientValue | undefined => {
    if (id === 'salt') {
      const na = per100g.sodium;
      return na && na.v != null ? { ...na, v: sodiumMgToSaltG(na.v) } : na;
    }
    return per100g[id];
  };
  return (
    <table className="sets nutrients">
      <thead>
        <tr><th scope="col">Nutriente</th><th scope="col">Por ración ({fmtNumber(servingGrams, 0)} g)</th><th scope="col">Por 100 g</th></tr>
      </thead>
      {GROUPS.map((g) => {
        const rows = NUTRIENTS.filter((n) => n.group === g.id);
        return (
          <tbody key={g.id}>
            <tr><th colSpan={3} scope="rowgroup" style={{ textAlign: 'left' }}>{g.label}</th></tr>
            {rows.map((n) => {
              const nv = value(n.id);
              const partial = nv?.coverage !== undefined && nv.coverage < 1;
              const cell = (v: number | null | undefined) =>
                v === null || v === undefined ? <span className="muted">Sin datos</span> : <>{partial ? '≥ ' : ''}{fmt(v)} {n.unit}</>;
              return (
                <tr key={n.id} title={partial ? `Dato conocido para el ${Math.round((nv!.coverage ?? 0) * 100)} % del peso de los ingredientes` : undefined}>
                  <td>{n.name}</td>
                  <td>{cell(nv?.v == null ? nv?.v : (nv.v * servingGrams) / 100)}</td>
                  <td>{cell(nv?.v)}</td>
                </tr>
              );
            })}
          </tbody>
        );
      })}
    </table>
  );
}
