# FitApp: propuesta de diseño del primer prototipo (borrador v0.1)

> Borrador para revisión (v0.2: incluye las decisiones de Pedro del 30-nov: EFSA por sexo y edad, individuos sanos, varias fuentes, varios tipos de dieta, datos solo en el dispositivo). Las suposiciones marcadas con **[S]** dependen de las respuestas de Pedro.
> Decisiones compartidas con el thread de datos nutricionales: `decisiones-compartidas.md`.
> FitApp es una herramienta de registro y seguimiento. No da consejo médico ni sustituye a profesionales sanitarios.

## 0. Estado del repositorio (revisado el 30-nov)

`pedrovipo2007-design/FitApp` es público, rama `main`, un solo commit ("Initial commit") con `README.md` y `LICENSE` (Apache 2.0). No hay código. El README menciona además el **diseño automático de rutinas**, que esta propuesta deja como ampliación (ver tabla de alcance). Consecuencias: (a) el repo público no debe contener datos personales ni claves; (b) los datasets incluidos deben tener licencia compatible con Apache 2.0 o ir en carpeta aparte con su propia licencia (p. ej. ODbL de Open Food Facts).

## 1. Visión y alcance

**Objetivo del prototipo:** validar que una persona puede, en una sola app y en menos de 1 minuto por acción, (a) registrar lo que come y ver cómo va respecto a sus objetivos de macro y micronutrientes, (b) registrar sus entrenamientos con temporizador de descanso y consultar su historial, y (c) seguir su peso y medidas.

**Público (confirmado):** adultos sanos (≥18) que entrenan (gimnasio o en casa) y quieren controlar su alimentación. Uso personal y pequeño grupo de prueba.

**Plataformas [S]:** PWA. Diseño *mobile-first* para usar en el gimnasio y en la cocina; en ordenador, la misma app con más columnas (útil para planificar dietas y revisar historial).

### Prototipo (v0) frente a ampliaciones

| Área | Prototipo v0 | Ampliaciones (v1+) |
|---|---|---|
| Perfil | Datos básicos (edad, sexo, altura, peso, nivel de actividad), objetivo general, objetivos nutricionales editables | Cuentas, sincronización entre dispositivos |
| Alimentación | Buscar alimento, ficha nutricional, registrar por comida con porciones y unidades, alimentos propios, resumen diario de macros y micros, recientes y favoritos | Escáner de código de barras, recetas compuestas avanzadas, foto de plato |
| Dietas | **Espacio reservado**: pantalla "Planificador" donde se elige un tipo de dieta entre varios (D12), plantillas de día y comprobación de cobertura de nutrientes (lógica del thread nutricional) | Generación automática de dietas, sugerencias para completar nutrientes pendientes del día, lista de la compra |
| Entrenamiento | Repertorio de ejercicios, rutinas, sesión en vivo con series/reps/peso/RPE, temporizador de descanso, historial, récords personales | Diseño automático de rutinas (README; pospuesto por Pedro, D13), progresión automática, planes de varias semanas, vídeos, integración con relojes |
| Estado físico | Peso, medidas corporales, % grasa opcional, gráficas de evolución | Fotos de progreso, pasos, sueño, frecuencia cardiaca (Health Connect / HealthKit) |
| Datos | Solo en el dispositivo (confirmado por Pedro), exportar/importar JSON | Subida a la nube con backend cifrado, consentimiento explícito y base legal RGPD |

## 2. Arquitectura propuesta [S]

- **Cliente:** React + TypeScript + Vite, PWA (service worker, instalable, funciona sin conexión).
- **UI:** componentes accesibles (p. ej. Radix/shadcn o similar) y CSS adaptable; navegación con React Router.
- **Estado y datos:** IndexedDB mediante Dexie, con capa de repositorios (`FoodRepo`, `WorkoutRepo`…) para poder cambiar a backend sin tocar la UI.
- **Dominio:** módulos puros y testeables: `nutrition` (cálculos, del thread nutricional), `training` (volumen, récords, temporizador), `body` (tendencias).
- **Datos de referencia:** base de alimentos y repertorio de ejercicios como JSON versionado en el repo, importados a IndexedDB en el primer arranque y al subir de versión.
- **Sin servidor en v0.** La capa de repositorios deja preparado un backend futuro (p. ej. Supabase/Postgres) si se añaden cuentas.
- **Calidad:** Vitest para dominio, Playwright para 3 o 4 flujos críticos, despliegue estático (GitHub Pages / Netlify / Vercel) cuando haya autorización.

## 3. Navegación

Barra inferior en móvil (5 pestañas); barra lateral en ordenador:

1. **Hoy** (inicio): resumen del día.
2. **Comer**: diario de comidas y alimentos.
3. **Entrenar**: rutinas, sesión activa e historial.
4. **Progreso**: estado físico y gráficas.
5. **Más**: perfil, objetivos, ejercicios, alimentos propios, datos y privacidad, aviso legal.

Botón de acción rápida "+" en Hoy: *Añadir comida · Empezar entrenamiento · Registrar peso*.
Si hay una sesión de entrenamiento en curso, aparece una barra fija con el cronómetro y el descanso en cualquier pantalla.

## 4. Pantallas principales

### Inicio / Hoy
- Anillo de calorías (consumidas / objetivo) y barras de proteína, hidratos y grasa.
- "Nutrientes a vigilar": los 3 o 4 micronutrientes más lejos del objetivo, con indicador de **cobertura de datos** (cuántos alimentos del día tienen ese dato).
- Entrenamiento de hoy (rutina sugerida por el usuario o "Empezar libre").
- Último peso y tendencia de 7 días.

### Comer
- **Diario del día:** secciones Desayuno, Comida, Merienda, Cena, Otros (renombrables). Cada entrada: nombre, cantidad, kcal. Selector de fecha.
- **Buscar alimento:** buscador con recientes, favoritos y alimentos propios arriba; filtros por categoría. Cada resultado muestra la fuente del dato.
- **Ficha de alimento:** valores por 100 g y por porción elegida; selector de cantidad y unidad (g, ml, unidad, ración, cucharada…); tabla completa de nutrientes con "sin dato" diferenciado de 0; fuente y fecha del dato. Si el alimento tiene valores de varias fuentes, se muestra cuál se usa y un aviso cuando difieren de forma significativa (las discrepancias se resuelven con Pedro durante la preparación del dataset, D8).
- **Crear alimento propio / comida compuesta** (lista de ingredientes con cantidades).
- **Resumen nutricional del día:** pestañas Macros · Vitaminas · Minerales · Otros (fibra, azúcares, sodio, grasas saturadas, colesterol, omega-3…). Cada nutriente: barra respecto a objetivo, % y cobertura. Límites superiores (sodio, azúcares añadidos) se muestran como "máximo", no como meta.
- **Planificador (espacio reservado v0):** selector de tipo de dieta (los tipos los define el thread nutricional), plantillas de día, cálculo de cobertura de la plantilla frente a objetivos. Botón "¿Qué me falta hoy?" visible pero marcado como *Próximamente* hasta que el thread nutricional entregue la lógica.

### Entrenar
- **Inicio de Entrenar:** rutinas guardadas, botón "Empezar entrenamiento vacío", última sesión.
- **Repertorio de ejercicios:** buscador y filtros (grupo muscular, material, tipo). Ficha: descripción breve, músculos, material, tipo de registro, historial y récords del usuario en ese ejercicio.
- **Editor de rutina:** nombre, lista ordenada de ejercicios; para cada uno, series objetivo, rango de reps, peso orientativo y descanso por defecto. Soporte de superseries (agrupación).
- **Sesión activa:**
  - Lista de ejercicios; cada uno con su tabla de series: `Serie · Anterior · Peso · Reps · RPE · ✓`.
  - La columna "Anterior" muestra lo hecho la última vez como referencia.
  - Al marcar ✓ arranca el **temporizador de descanso** (duración del ejercicio o por defecto), con ±15 s, saltar, aviso con vibración/sonido y notificación si la app está en segundo plano (en la medida en que la PWA lo permita, ver riesgos).
  - Tipos de serie: calentamiento, normal, *drop set*, al fallo.
  - Notas por ejercicio y por sesión; añadir, reordenar o sustituir ejercicios sobre la marcha.
  - Finalizar: resumen (duración, volumen total, series, récords nuevos) y opción "Actualizar rutina con estos valores".
- **Historial:** lista por fecha con calendario; detalle de sesión; por ejercicio, gráfica de peso máximo, 1RM estimado y volumen.

### Progreso (estado físico)
- Registrar peso (con fecha), medidas (cintura, cadera, pecho, brazo, muslo…), % grasa opcional.
- Gráficas con media móvil de 7 días; rango de fechas.
- Resumen semanal: días entrenados, volumen, media de kcal y proteína.

### Más
- Perfil y objetivos (incluido editar objetivos de cada nutriente y ver de dónde salen los valores por defecto).
- Mis ejercicios y mis alimentos.
- Datos y privacidad: exportar, importar, borrar todo.
- Aviso: "FitApp no es un producto sanitario…".

## 5. Flujos principales

1. **Primer uso (onboarding, ≤ 2 min):** bienvenida y aviso de que no sustituye a profesionales y de que está pensada para adultos sanos → datos básicos (sexo y edad determinan los valores EFSA) → objetivo general → objetivos calculados con valores EFSA y opción de editar → elegir si cargar rutinas de ejemplo → Hoy.
2. **Registrar comida:** Hoy o Comer → "+ Añadir" en una comida → buscar → ficha → cantidad y unidad → Añadir → vuelve al diario con totales actualizados. Atajo: repetir comida de ayer.
3. **Entrenar con rutina:** Entrenar → rutina → Empezar → registrar series (✓ lanza descanso) → Finalizar → resumen → historial.
4. **Crear rutina:** Entrenar → Nueva rutina → añadir ejercicios del repertorio → configurar series y descanso → Guardar.
5. **Consultar historial:** Entrenar → Historial → sesión o ejercicio → gráfica de progresión.
6. **Registrar peso:** "+" → Peso → guardar → tendencia en Hoy y Progreso.
7. **Revisar nutrientes del día:** Hoy → "Nutrientes a vigilar" → resumen completo → (v1) "¿Qué me falta?" → sugerencias.

## 6. Módulo de ejercicios y entrenamiento (subtrabajo)

### Repertorio inicial [S]
~100 ejercicios: fuerza con barra, mancuernas, máquinas, poleas, peso corporal, más cardio básico (cinta, bici, remo, elíptica, correr) y movilidad. Contenido propio (nombre, músculos, material, tipo de registro), sin imágenes en v0. Los usuarios pueden crear ejercicios personalizados.

### Tipos de registro por ejercicio
| Tipo | Campos de cada serie |
|---|---|
| Peso y repeticiones | peso, reps |
| Peso corporal | reps (lastre o asistencia opcional, ±kg) |
| Duración | tiempo (planchas, isométricos) |
| Distancia y tiempo | distancia, tiempo (ritmo calculado) |
| Cardio en máquina | tiempo, distancia opcional, nivel/inclinación opcional |

### Campos recomendados adicionales
- **RPE** (o RIR) opcional por serie, para medir esfuerzo.
- **Tipo de serie** (calentamiento, normal, drop, fallo); las de calentamiento no cuentan en volumen ni récords.
- **Descanso real** registrado (lo mide el temporizador).
- **Notas** por ejercicio y sesión; **sensación general** 1–5 de la sesión.
- **Unilateral** (sí/no) para registrar por lado si se desea.
- Métricas derivadas: volumen (peso × reps), 1RM estimado (fórmula de Epley, indicada como estimación), récords (peso máx., reps máx. con un peso, volumen máx.).

### Temporizador de descanso
- Duración por defecto global (p. ej. 90 s), por ejercicio en la rutina, y ajustable en vivo.
- Se basa en la marca de tiempo de fin, no en contar ticks, para no desfasarse si el móvil suspende la pestaña.
- Avisos: vibración (Vibration API, solo Android), sonido y notificación local si hay permiso.

## 7. Modelo de datos (parte de la app)

Las entidades de alimentación (`Food`, `Nutrient`, `FoodNutrient`, `Portion`, `NutrientTarget`, `MealPlan`) las define el thread de datos nutricionales; aquí solo las referencio.

```text
UserProfile   { id, birthYear, sex, heightCm, activityLevel, goal, units, createdAt }
NutrientTarget{ nutrientId, min?, target?, max?, source: 'default'|'user' }   ← thread nutricional

FoodLogEntry  { id, date, mealSlot, foodId, quantity, unit, grams, nutrientSnapshot, createdAt }   ← compartida (D9)
MealSlot      { id, name, order }

Exercise      { id, name, aliases[], primaryMuscles[], secondaryMuscles[], equipment,
                trackingType: 'weight_reps'|'bodyweight_reps'|'duration'|'distance_time'|'cardio_machine',
                isCustom, notes }
Routine       { id, name, notes, order, createdAt, updatedAt }
RoutineItem   { id, routineId, exerciseId, order, supersetGroup?, targetSets,
                targetRepsMin?, targetRepsMax?, targetWeightKg?, restSeconds }
WorkoutSession{ id, routineId?, startedAt, endedAt?, notes, feeling? }
SessionExercise{ id, sessionId, exerciseId, order, supersetGroup?, notes }
SetLog        { id, sessionExerciseId, order, setType: 'warmup'|'normal'|'drop'|'failure',
                weightKg?, reps?, durationSec?, distanceM?, rpe?, side?: 'L'|'R',
                restTakenSec?, completedAt? }

BodyMetric    { id, date, type: 'weight'|'waist'|'hip'|'chest'|'arm'|'thigh'|'body_fat', value, unit }
```

El resumen diario que entrega el dominio nutricional da, por nutriente: total, objetivo, mínimo, máximo, cobertura (0–1) y estado (por debajo, cerca, en rango, por encima del máximo, sin datos). La UI usa el estado para el color de la barra y muestra "al menos X" si la cobertura es < 80 % (D10). Las sugerencias devuelven alimento, porción en gramos y aportes en % por nutriente.

Todas las entidades llevan `id` (UUID) y marcas `createdAt/updatedAt`, preparadas para sincronizar en el futuro.

## 8. Estructura de threads propuesta

| Thread | Objetivo | Entregables | Depende de |
|---|---|---|---|
| **1. Diseño de la app** (este) | UX, navegación, pantallas, flujos, alcance | Este documento; wireframes navegables (artifact); registro de decisiones | Respuestas de Pedro |
| 1a. Ejercicios y entrenamiento (dentro de 1 por ahora) | Repertorio, rutinas, sesión, temporizador, historial | Sección 6; dataset de ejercicios JSON; lógica de récords | Modelo de datos (7) |
| **2. Datos y lógica nutricional** (thread paralelo) | Base de alimentos, nutrientes, cálculos, dietas | Esquema y fuentes de datos; cálculo de totales y cobertura; diseño del planificador | D1–D5 |
| 3. Implementación del prototipo (más adelante) | Construir v0 en el repo | Código, tests, despliegue | 1 y 2 aprobados, acceso al repo |

Propongo separar 1a en su propio thread solo si Pedro quiere programas de varias semanas o progresión automática en v0.

## 9. Riesgos y limitaciones

- **Calidad y cobertura de datos nutricionales:** las bases abiertas tienen huecos, sobre todo en micronutrientes de productos envasados. Mitigación: mostrar siempre la fuente y la **cobertura** de cada nutriente; no tratar "sin dato" como 0; avisar de que los totales de micros son un mínimo. Detalle en el thread 2.
- **Porciones y unidades:** las conversiones de "1 unidad" o "1 cucharada" a gramos son aproximadas; se mostrará el equivalente en gramos y se podrá editar.
- **Valores de referencia:** son orientativos para población sana; no se adaptan a embarazo, enfermedades o medicación. La app lo dirá y recomendará consultar a un profesional.
- **PWA en iOS:** notificaciones y vibración en segundo plano son limitadas; el temporizador puede no avisar con la pantalla bloqueada. Mitigación: cálculo por marca de tiempo y aviso al volver. Si es crítico, valorar app nativa (Capacitor) más adelante.
- **Datos solo locales:** si el usuario borra el navegador pierde los datos. Mitigación: recordatorio de exportar; sincronización como ampliación.
- **Privacidad:** datos de salud son categoría especial (RGPD). En v0 no salen del dispositivo; si se añade backend hará falta base legal, consentimiento explícito y cifrado.
- **Licencias:** el repertorio de ejercicios y textos deben ser propios o con licencia compatible.

## 10. Plan de trabajo

1. Respuestas de Pedro a las preguntas imprescindibles → cerrar decisiones D1–D7.
2. Versión 1.0 de este documento + wireframes navegables para revisión.
3. Acuerdo con el thread 2 sobre entidades compartidas y la API del dominio nutricional.
4. Acceso al repo → revisar contenido existente y adaptar la propuesta.
5. Tras aprobación: implementación por fases (base y navegación → entrenamiento → alimentación → progreso → planificador reservado), cada fase revisable antes de publicar nada en el repo.
