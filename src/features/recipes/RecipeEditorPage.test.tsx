import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { recipes } from '../../app/hooks';
import { ALL_FOODS } from '../../domain/nutrition/test-fixtures';
import { RecipeEditorPage } from './RecipeEditorPage';
import { RecipesPage } from './RecipesPage';

beforeAll(() => {
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ version: 1, generatedAt: 't', sources: [], pendingConflicts: [], foods: ALL_FOODS }) }));
});

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/comer/recetas" element={<RecipesPage />} />
        <Route path="/comer/recetas/:id" element={<RecipeEditorPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('pantallas de recetas', () => {
  it('crea una receta con ingredientes y muestra su información nutricional', async () => {
    renderAt('/comer/recetas/nueva');
    fireEvent.change(screen.getByPlaceholderText(/Lentejas con verduras/), { target: { value: 'Lentejas guisadas' } });
    const add = await screen.findByRole('button', { name: '+ Añadir ingrediente' });
    await waitFor(() => expect(add).toBeEnabled());
    fireEvent.click(add);
    fireEvent.change(screen.getByLabelText('Buscar alimento'), { target: { value: 'lentejas' } });
    fireEvent.click(await screen.findByRole('button', { name: /Lentejas cocidas/ }));
    expect(await screen.findByText(/Información nutricional/)).toBeInTheDocument();
    expect(screen.getByText('Vitamina C')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(async () => expect((await recipes.list()).map((r) => r.name)).toContain('Lentejas guisadas'));
  });

  it('lista las recetas guardadas con calorías por ración', async () => {
    renderAt('/comer/recetas');
    expect(await screen.findByText('Lentejas guisadas')).toBeInTheDocument();
    expect(screen.getByText(/232 kcal/)).toBeInTheDocument(); // 1 plato de lentejas (200 g) = 232 kcal
  });
});
