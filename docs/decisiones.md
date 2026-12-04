# FitApp: registro de decisiones compartidas

Estados: **Propuesta** (pendiente de Pedro) · **Confirmada** · **Descartada**.
Cada thread añade sus decisiones aquí. Relee el archivo antes de editarlo.

| # | Decisión | Estado | Origen |
|---|----------|--------|--------|
| D1 | PWA (web adaptable e instalable) con React + TypeScript + Vite; un solo código para móvil y ordenador | Propuesta | Diseño app |
| D2 | Local-first: datos en el dispositivo (IndexedDB vía Dexie). Sin cuentas ni servidor en el prototipo. Exportar/importar JSON. Nube más adelante (Pedro, 30-nov); requerirá consentimiento, cifrado, servidores UE y EIPD | Confirmada (almacenamiento local); Dexie pendiente | Diseño app |
| D3 | Base de alimentos como dataset estático versionado, cargado en IndexedDB | Propuesta | Diseño app |
| D4 | Valores nutricionales por 100 g / 100 ml en unidad canónica por nutriente. `null` = desconocido (≠ 0) | Propuesta | Diseño app |
| D5 | Objetivos por defecto según valores de referencia EFSA ajustados a sexo y edad, editables por el usuario. Sin recomendaciones médicas | Confirmada (Pedro, 30-nov) | Diseño app |
| D6 | Idioma español, textos externalizados para traducir más adelante | Propuesta | Diseño app |
| D7 | Unidades métricas (kg, g, cm). Temporizador y fechas en hora local del dispositivo | Propuesta | Diseño app |
| D8 | Varias fuentes de alimentos (CIQUAL + USDA FoodData Central en el prototipo; BEDCA y Open Food Facts como ampliación). Cada valor guarda su fuente. Las diferencias significativas entre fuentes se consultan con Pedro | Confirmada (varias fuentes y consulta); lista de fuentes pendiente | Datos nutricionales |
| D9 | Entradas del diario guardan cantidad original, gramos resueltos y copia de nutrientes (el historial no cambia al actualizar el dataset) | Propuesta | Datos nutricionales |
| D10 | Totales diarios con "cobertura" (% de gramos con valor conocido); <80 % se muestra "al menos X"; sin datos ≠ 0 | Propuesta | Datos nutricionales |
| D11 | Público del prototipo: adultos sanos ≥18; fuera menores, embarazo/lactancia y dietas clínicas | Confirmada (individuos sanos, Pedro 30-nov) | Datos nutricionales |
| D12 | El planificador permite generar varios tipos de dieta (detalle de tipos en el thread nutricional) | Confirmada (Pedro, 30-nov) | Pedro |
| D13 | Varias fuentes de datos; discrepancias >25 % (y relevantes) entre fuentes van a un informe que Pedro revisa y decide (entidad SourceConflict) | Confirmada (Pedro, 30/11) | Datos nutricionales |
| D14 | Tipos de dieta del generador (amplía D12) (omnívora, mediterránea, vegetariana, vegana, alta en proteínas, personalizada) en el prototipo; sin dietas terapéuticas | Confirmada (Pedro, 30/11) | Datos nutricionales |
| D13 | Diseño automático de rutinas fuera del prototipo (v1). En v0: rutinas manuales y de ejemplo | Confirmada (Pedro, 30-nov) | Pedro |
