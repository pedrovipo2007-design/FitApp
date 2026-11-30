import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fmtNumber } from '../../app/dates';
import { recipes } from '../../app/hooks';
import { Card, Empty, HealthDisclaimer, NumberInput, PageHeader } from '../../components/ui';
import { computeRecipeNutrition, makeIngredient, recipeWeight, validateRecipe } from '../../domain/nutrition/recipes';
import type { Food, RecipeIngredient } from '../../domain/nutrition/types';
import { FoodPicker } from './FoodPicker';
import { NutrientTable } from './NutrientTable';
import { useFoodCatalog } from './useFoodCatalog';

type Row = RecipeIngredient & { key: string };

/** Crear, ver y editar una receta. Los nutrientes se recalculan en vivo mientras se edita. */
export function RecipeEditorPage() {
  const { id = 'nueva' } = useParams();
  const isNew = id === 'nueva';
  const navigate = useNavigate();
  const { foods, error } = useFoodCatalog();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState<number | undefined>(1);
  const [cookedWeightG, setCookedWeightG] = useState<number | undefined>();
  const [rows, setRows] = useState<Row[]>([]);
  const [picking, setPicking] = useState(false);
  const [loaded, setLoaded] = useState(isNew);
  const [saveError, setSaveError] = useState<string>();

  useEffect(() => {
    if (isNew) return;
    recipes.get(id).then((r) => {
      if (!r) return navigate('/comer/recetas', { replace: true });
      setName(r.name);
      setDescription(r.description ?? '');
      setServings(r.servings);
      setCookedWeightG(r.cookedWeightG);
      setRows(r.ingredients.map((i) => ({ ...i, key: crypto.randomUUID() })));
      setLoaded(true);
    });
  }, [id, isNew, navigate]);

  const ingredients = useMemo(() => rows.map(({ key: _k, ...i }) => i), [rows]);
  const draft = { id: isNew ? undefined : id, name, description, ingredients, servings: servings ?? 0, cookedWeightG };
  const errors = validateRecipe(draft);
  const nutrition = useMemo(() => (foods ? computeRecipeNutrition({ ingredients, cookedWeightG }, foods) : undefined), [foods, ingredients, cookedWeightG]);
  const weight = recipeWeight({ ingredients, cookedWeightG });
  const serving = weight / Math.max(servings ?? 1, 1);

  const updateRow = (key: string, food: Food | undefined, changes: Partial<Pick<Row, 'quantity' | 'unit' | 'portionName'>>) =>
    setRows((xs) =>
      xs.map((x) => {
        if (x.key !== key) return x;
        const next = { ...x, ...changes };
        if (!food) return next;
        try {
          return { ...makeIngredient(food, next.quantity, next.unit, next.portionName), key };
        } catch {
          return next;
        }
      }),
    );

  async function save() {
    try {
      const r = await recipes.save(draft, foods);
      navigate(`/comer/recetas/${r.id}`, { replace: true });
      setSaveError(undefined);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  }

  if (!loaded) return null;
  return (
    <>
      <PageHeader
        title={isNew ? 'Nueva receta' : name || 'Receta'}
        back="/comer/recetas"
        actions={<button className="btn primary small" onClick={save} disabled={errors.length > 0 || !foods}>Guardar</button>}
      />
      {error && <p className="error">{error}. Conéctate a internet la primera vez para descargar la base de alimentos.</p>}
      {saveError && <p className="error">{saveError}</p>}
      <Card>
        <label className="field"><span>Nombre</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="p. ej. Lentejas con verduras" /></label>
        <label className="field"><span>Descripción o pasos (opcional)</span><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <div className="inline">
          <label className="field"><span>Raciones</span><NumberInput label="Raciones" value={servings} min={1} step={1} onChange={setServings} /></label>
          <label className="field"><span>Peso cocinado (g, opcional)</span><NumberInput label="Peso final cocinado en gramos" value={cookedWeightG} min={1} step={10} onChange={setCookedWeightG} placeholder={fmtNumber(weight, 0)} /></label>
        </div>
        <p className="sub muted">Si pesas la receta ya cocinada, los nutrientes por 100 g reflejarán el agua que gana o pierde al cocinarse.</p>
      </Card>

      <Card title={`Ingredientes (${fmtNumber(weight, 0)} g${cookedWeightG ? ' cocinado' : ''})`}>
        {rows.length === 0 && <Empty>Añade los ingredientes de la receta.</Empty>}
        <ul className="list">
          {rows.map((r) => {
            const food = foods?.get(r.foodId);
            return (
              <li key={r.key} className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                <span style={{ flex: '1 1 160px' }}>{r.foodName}{!food && foods && <><br /><span className="sub error">Ya no está en el catálogo: no se cuenta</span></>}</span>
                <NumberInput label={`Cantidad de ${r.foodName}`} value={r.quantity} step={r.unit === 'portion' ? 0.5 : 10} onChange={(v) => updateRow(r.key, food, { quantity: v ?? 0 })} className="narrow" />
                <select
                  aria-label={`Unidad de ${r.foodName}`}
                  value={r.unit === 'portion' ? `p:${r.portionName}` : r.unit}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateRow(r.key, food, v.startsWith('p:') ? { unit: 'portion', portionName: v.slice(2) } : { unit: v as 'g' | 'ml', portionName: undefined });
                  }}
                >
                  <option value="g">g</option>
                  {food?.base === '100ml' && <option value="ml">ml</option>}
                  {food?.portions.map((p) => <option key={p.name} value={`p:${p.name}`}>{p.name} ({fmtNumber(p.grams, 0)} g)</option>)}
                </select>
                <span className="sub" style={{ minWidth: 60, textAlign: 'right' }}>{fmtNumber(r.grams, 0)} g</span>
                <button className="link-btn" aria-label={`Quitar ${r.foodName}`} onClick={() => setRows((xs) => xs.filter((x) => x.key !== r.key))}>✕</button>
              </li>
            );
          })}
        </ul>
        {picking && foods ? (
          <FoodPicker
            foods={[...foods.values()]}
            onClose={() => setPicking(false)}
            onPick={(f) => {
              const p = f.portions[0];
              const ing = p ? makeIngredient(f, 1, 'portion', p.name) : makeIngredient(f, 100, 'g');
              setRows((xs) => [...xs, { ...ing, key: crypto.randomUUID() }]);
              setPicking(false);
            }}
          />
        ) : (
          <button className="btn block" onClick={() => setPicking(true)} disabled={!foods}>+ Añadir ingrediente</button>
        )}
      </Card>

      {nutrition && rows.length > 0 && (
        <Card title={`Información nutricional (${servings ?? 1} ${servings === 1 ? 'ración' : 'raciones'})`}>
          {nutrition.completeness < 0.8 && (
            <p className="sub muted">Algunos ingredientes no tienen datos de todos los nutrientes. Los valores con «≥» son un mínimo.</p>
          )}
          <NutrientTable per100g={nutrition.per100g} servingGrams={serving} />
          <p className="sub muted">Datos calculados a partir de USDA FoodData Central. Valores orientativos.</p>
        </Card>
      )}

      {errors.length > 0 && (name || rows.length > 0) && <p className="sub muted">{errors.join(' ')}</p>}

      {!isNew && (
        <div className="inline" style={{ marginTop: 24 }}>
          <button className="btn" onClick={async () => navigate(`/comer/recetas/${(await recipes.duplicate(id)).id}`)}>Duplicar</button>
          <button className="btn danger" onClick={async () => { await recipes.remove(id); navigate('/comer/recetas'); }}>Borrar receta</button>
        </div>
      )}
      <HealthDisclaimer />
    </>
  );
}
