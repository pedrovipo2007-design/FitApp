import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { db } from '../db/schema';
import { seedExercises } from '../db/seed';
import { formatDuration } from '../domain/training/metrics';
import { FoodPage } from '../features/food/FoodPage';
import { PlannerPage } from '../features/food/PlannerPage';
import { RecipeEditorPage } from '../features/recipes/RecipeEditorPage';
import { RecipesPage } from '../features/recipes/RecipesPage';
import { MorePage } from '../features/more/MorePage';
import { Onboarding } from '../features/onboarding/Onboarding';
import { ProgressPage } from '../features/progress/ProgressPage';
import { TodayPage } from '../features/today/TodayPage';
import { ExerciseDetailPage } from '../features/training/ExerciseDetailPage';
import { ExercisesPage } from '../features/training/ExercisesPage';
import { HistoryPage } from '../features/training/HistoryPage';
import { RoutineEditorPage } from '../features/training/RoutineEditorPage';
import { SessionDetailPage } from '../features/training/SessionDetailPage';
import { SessionPage } from '../features/training/SessionPage';
import { TrainingPage } from '../features/training/TrainingPage';
import { useActiveSession, useProfile } from './hooks';
import { RestTimerProvider, useRestTimer } from './RestTimerContext';

const TABS = [
  { to: '/', label: 'Hoy', icon: '◎', end: true },
  { to: '/comer', label: 'Comer', icon: '🍽', end: false },
  { to: '/entrenar', label: 'Entrenar', icon: '🏋', end: false },
  { to: '/progreso', label: 'Progreso', icon: '📈', end: false },
  { to: '/mas', label: 'Más', icon: '☰', end: false },
];

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const profile = useProfile();

  useEffect(() => {
    seedExercises(db)
      .then(() => setReady(true))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error) return <div className="page"><p className="error">No se pudo abrir la base de datos local: {error}</p></div>;
  if (!ready || profile === undefined) return <div className="page muted">Cargando…</div>;
  if (profile === null) return <Onboarding />;

  return (
    <RestTimerProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<TodayPage />} />
          <Route path="comer" element={<FoodPage />} />
          <Route path="comer/planificador" element={<PlannerPage />} />
          <Route path="comer/recetas" element={<RecipesPage />} />
          <Route path="comer/recetas/:id" element={<RecipeEditorPage />} />
          <Route path="entrenar" element={<TrainingPage />} />
          <Route path="entrenar/sesion" element={<SessionPage />} />
          <Route path="entrenar/ejercicios" element={<ExercisesPage />} />
          <Route path="entrenar/ejercicios/:id" element={<ExerciseDetailPage />} />
          <Route path="entrenar/rutinas/:id" element={<RoutineEditorPage />} />
          <Route path="entrenar/historial" element={<HistoryPage />} />
          <Route path="entrenar/historial/:id" element={<SessionDetailPage />} />
          <Route path="progreso" element={<ProgressPage />} />
          <Route path="mas" element={<MorePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </RestTimerProvider>
  );
}

function Shell() {
  return (
    <div className="shell">
      <nav className="nav" aria-label="Principal">
        <div className="brand">FitApp</div>
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span aria-hidden className="nav-icon">{t.icon}</span>
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
      <main className="main">
        <ActiveSessionBar />
        <Outlet />
      </main>
    </div>
  );
}

/** Barra fija visible en toda la app mientras hay un entrenamiento en curso. */
function ActiveSessionBar() {
  const session = useActiveSession();
  const timer = useRestTimer();
  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!session) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [session]);
  if (!session || location.pathname === '/entrenar/sesion') return null;
  return (
    <button className="session-bar" onClick={() => navigate('/entrenar/sesion')}>
      <span>🏋 {session.name}</span>
      <span>{formatDuration((now - session.startedAt) / 1000)}</span>
      {timer.running && <span className="pill">Descanso {formatDuration(timer.remaining)}</span>}
    </button>
  );
}
