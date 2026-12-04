# FitApp

Aplicación para registrar la alimentación, el ejercicio físico y el estado físico: contador de macro y micronutrientes, rutinas y registro de entrenamientos, y seguimiento de peso y medidas.

> FitApp es una herramienta de registro para adultos sanos. No es un producto sanitario, no da consejo médico ni sustituye a profesionales de la salud.

## Estado

Primer prototipo (v0.1). Funciona en móvil y ordenador como PWA (web instalable y sin conexión). **Los datos se guardan solo en el dispositivo** (IndexedDB); se pueden exportar e importar en JSON. La subida a la nube queda para más adelante.

| Apartado | Prototipo |
|---|---|
| Entrenar | Repertorio de 91 ejercicios y ejercicios propios, rutinas, sesión en vivo con series/reps/peso/RPE, temporizador de descanso, historial y récords |
| Progreso | Peso, medidas y % de grasa con media móvil de 7 días |
| Comer | Estructura del diario; la base de alimentos y el cálculo de nutrientes llegan desde la rama `feat/nutrition-data` |
| Planificador | Espacio reservado para generar dietas (varios tipos) |

## Desarrollo

Requiere Node 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo
npm test           # tests (Vitest)
npm run build      # comprobación de tipos y build de producción en dist/
```

## Estructura

```
src/
  app/            arranque, rutas, layout, temporizador de descanso
  components/     componentes de UI compartidos
  data/           repertorio de ejercicios y rutinas de ejemplo
  db/             base de datos local (Dexie), repositorios, copia de seguridad
  domain/
    training/     lógica pura de entrenamiento (volumen, 1RM estimado, récords, temporizador)
    body/         tendencias de peso y medidas
    nutrition/    dominio nutricional (rama feat/nutrition-data)
  features/       pantallas: today, food, training, progress, more, onboarding
data/foods/       fuentes de datos de alimentos y sus licencias (rama feat/nutrition-data)
docs/             propuesta de diseño y registro de decisiones
```

## Documentación

- [Propuesta de diseño](docs/propuesta-diseno.md)
- [Registro de decisiones](docs/decisiones.md)

## Licencia

Código bajo [Apache 2.0](LICENSE). Los datos de alimentos de terceros conservan su propia licencia y atribución en `data/foods/`.
