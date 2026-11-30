import type { Equipment, Exercise, Muscle, TrackingType } from '../domain/training/types';

/**
 * Repertorio inicial de ejercicios. Contenido propio (nombres y clasificación), sin imágenes.
 * Los ids son estables: no cambiarlos, porque el historial del usuario los referencia.
 */
type Row = [id: string, name: string, equipment: Equipment, primary: Muscle[], secondary: Muscle[], tracking?: TrackingType, aliases?: string[]];

const rows: Row[] = [
  // Pecho
  ['press-banca-barra', 'Press de banca con barra', 'barra', ['pecho'], ['triceps', 'hombros'], 'weight_reps', ['bench press']],
  ['press-banca-inclinado-barra', 'Press inclinado con barra', 'barra', ['pecho'], ['hombros', 'triceps']],
  ['press-banca-declinado-barra', 'Press declinado con barra', 'barra', ['pecho'], ['triceps']],
  ['press-banca-mancuernas', 'Press de banca con mancuernas', 'mancuernas', ['pecho'], ['triceps', 'hombros']],
  ['press-inclinado-mancuernas', 'Press inclinado con mancuernas', 'mancuernas', ['pecho'], ['hombros', 'triceps']],
  ['aperturas-mancuernas', 'Aperturas con mancuernas', 'mancuernas', ['pecho'], []],
  ['cruce-poleas', 'Cruce de poleas', 'polea', ['pecho'], []],
  ['press-pecho-maquina', 'Press de pecho en máquina', 'maquina', ['pecho'], ['triceps']],
  ['contractora-pecho', 'Contractora (pec deck)', 'maquina', ['pecho'], []],
  ['flexiones', 'Flexiones', 'peso_corporal', ['pecho'], ['triceps', 'hombros', 'core'], 'bodyweight_reps', ['push-up']],
  ['fondos-paralelas', 'Fondos en paralelas', 'peso_corporal', ['pecho', 'triceps'], ['hombros'], 'bodyweight_reps', ['dips']],
  // Espalda
  ['dominadas', 'Dominadas', 'peso_corporal', ['espalda'], ['biceps'], 'bodyweight_reps', ['pull-up']],
  ['dominadas-supinas', 'Dominadas supinas', 'peso_corporal', ['espalda', 'biceps'], [], 'bodyweight_reps', ['chin-up']],
  ['jalon-pecho', 'Jalón al pecho', 'polea', ['espalda'], ['biceps'], 'weight_reps', ['lat pulldown']],
  ['jalon-agarre-estrecho', 'Jalón con agarre estrecho', 'polea', ['espalda'], ['biceps']],
  ['remo-barra', 'Remo con barra', 'barra', ['espalda'], ['biceps', 'isquios']],
  ['remo-mancuerna', 'Remo con mancuerna a una mano', 'mancuernas', ['espalda'], ['biceps']],
  ['remo-polea-baja', 'Remo en polea baja', 'polea', ['espalda'], ['biceps']],
  ['remo-maquina', 'Remo en máquina', 'maquina', ['espalda'], ['biceps']],
  ['remo-t', 'Remo en T', 'barra', ['espalda'], ['biceps']],
  ['pullover-polea', 'Pullover en polea alta', 'polea', ['espalda'], ['pecho']],
  ['face-pull', 'Face pull', 'polea', ['hombros'], ['espalda']],
  ['peso-muerto', 'Peso muerto', 'barra', ['espalda', 'isquios', 'gluteos'], ['antebrazo', 'core'], 'weight_reps', ['deadlift']],
  ['hiperextensiones', 'Hiperextensiones lumbares', 'peso_corporal', ['espalda'], ['gluteos', 'isquios'], 'bodyweight_reps'],
  ['encogimientos-mancuernas', 'Encogimientos con mancuernas', 'mancuernas', ['espalda'], [], 'weight_reps', ['shrugs']],
  // Hombros
  ['press-militar-barra', 'Press militar con barra', 'barra', ['hombros'], ['triceps'], 'weight_reps', ['overhead press']],
  ['press-hombro-mancuernas', 'Press de hombro con mancuernas', 'mancuernas', ['hombros'], ['triceps']],
  ['press-hombro-maquina', 'Press de hombro en máquina', 'maquina', ['hombros'], ['triceps']],
  ['elevaciones-laterales', 'Elevaciones laterales', 'mancuernas', ['hombros'], []],
  ['elevaciones-laterales-polea', 'Elevaciones laterales en polea', 'polea', ['hombros'], []],
  ['elevaciones-frontales', 'Elevaciones frontales', 'mancuernas', ['hombros'], []],
  ['pajaros', 'Pájaros (deltoides posterior)', 'mancuernas', ['hombros'], ['espalda']],
  ['remo-al-menton', 'Remo al mentón', 'barra', ['hombros'], ['espalda']],
  // Brazos
  ['curl-barra', 'Curl de bíceps con barra', 'barra', ['biceps'], ['antebrazo']],
  ['curl-mancuernas', 'Curl de bíceps con mancuernas', 'mancuernas', ['biceps'], ['antebrazo']],
  ['curl-martillo', 'Curl martillo', 'mancuernas', ['biceps', 'antebrazo'], []],
  ['curl-predicador', 'Curl en banco predicador', 'maquina', ['biceps'], []],
  ['curl-polea', 'Curl en polea', 'polea', ['biceps'], []],
  ['extension-triceps-polea', 'Extensión de tríceps en polea', 'polea', ['triceps'], [], 'weight_reps', ['pushdown']],
  ['extension-triceps-cuerda', 'Extensión de tríceps con cuerda', 'polea', ['triceps'], []],
  ['press-frances', 'Press francés', 'barra', ['triceps'], []],
  ['extension-triceps-mancuerna', 'Extensión de tríceps por encima de la cabeza', 'mancuernas', ['triceps'], []],
  ['press-banca-agarre-estrecho', 'Press de banca agarre estrecho', 'barra', ['triceps'], ['pecho']],
  ['fondos-banco', 'Fondos en banco', 'peso_corporal', ['triceps'], ['hombros'], 'bodyweight_reps'],
  ['curl-muneca', 'Curl de muñeca', 'mancuernas', ['antebrazo'], []],
  // Piernas
  ['sentadilla-barra', 'Sentadilla con barra', 'barra', ['cuadriceps', 'gluteos'], ['isquios', 'core'], 'weight_reps', ['squat']],
  ['sentadilla-frontal', 'Sentadilla frontal', 'barra', ['cuadriceps'], ['gluteos', 'core']],
  ['sentadilla-goblet', 'Sentadilla goblet', 'mancuernas', ['cuadriceps', 'gluteos'], ['core']],
  ['sentadilla-bulgara', 'Sentadilla búlgara', 'mancuernas', ['cuadriceps', 'gluteos'], ['isquios']],
  ['sentadilla-peso-corporal', 'Sentadilla sin peso', 'peso_corporal', ['cuadriceps', 'gluteos'], [], 'bodyweight_reps'],
  ['prensa-piernas', 'Prensa de piernas', 'maquina', ['cuadriceps', 'gluteos'], ['isquios'], 'weight_reps', ['leg press']],
  ['hack-squat', 'Sentadilla hack', 'maquina', ['cuadriceps'], ['gluteos']],
  ['zancadas', 'Zancadas', 'mancuernas', ['cuadriceps', 'gluteos'], ['isquios'], 'weight_reps', ['lunges']],
  ['extension-cuadriceps', 'Extensión de cuádriceps', 'maquina', ['cuadriceps'], []],
  ['curl-femoral-tumbado', 'Curl femoral tumbado', 'maquina', ['isquios'], []],
  ['curl-femoral-sentado', 'Curl femoral sentado', 'maquina', ['isquios'], []],
  ['peso-muerto-rumano', 'Peso muerto rumano', 'barra', ['isquios', 'gluteos'], ['espalda']],
  ['peso-muerto-rumano-mancuernas', 'Peso muerto rumano con mancuernas', 'mancuernas', ['isquios', 'gluteos'], ['espalda']],
  ['hip-thrust', 'Hip thrust', 'barra', ['gluteos'], ['isquios']],
  ['puente-gluteos', 'Puente de glúteos', 'peso_corporal', ['gluteos'], ['isquios'], 'bodyweight_reps'],
  ['patada-gluteo-polea', 'Patada de glúteo en polea', 'polea', ['gluteos'], []],
  ['abductores-maquina', 'Abducción en máquina', 'maquina', ['gluteos'], []],
  ['aductores-maquina', 'Aducción en máquina', 'maquina', ['aductores'], []],
  ['gemelos-de-pie', 'Elevación de gemelos de pie', 'maquina', ['gemelos'], []],
  ['gemelos-sentado', 'Elevación de gemelos sentado', 'maquina', ['gemelos'], []],
  ['step-up', 'Subida al cajón', 'mancuernas', ['cuadriceps', 'gluteos'], []],
  ['swing-kettlebell', 'Swing con kettlebell', 'kettlebell', ['gluteos', 'isquios'], ['core', 'cuerpo_completo']],
  // Core
  ['plancha', 'Plancha', 'peso_corporal', ['core'], ['hombros'], 'duration', ['plank']],
  ['plancha-lateral', 'Plancha lateral', 'peso_corporal', ['core'], [], 'duration'],
  ['crunch', 'Crunch abdominal', 'peso_corporal', ['core'], [], 'bodyweight_reps'],
  ['crunch-polea', 'Crunch en polea', 'polea', ['core'], []],
  ['elevacion-piernas-colgado', 'Elevación de piernas colgado', 'peso_corporal', ['core'], [], 'bodyweight_reps'],
  ['rueda-abdominal', 'Rueda abdominal', 'otro', ['core'], ['hombros'], 'bodyweight_reps', ['ab wheel']],
  ['pallof-press', 'Press Pallof', 'polea', ['core'], []],
  ['dead-bug', 'Dead bug', 'peso_corporal', ['core'], [], 'bodyweight_reps'],
  ['russian-twist', 'Giros rusos', 'peso_corporal', ['core'], [], 'bodyweight_reps'],
  ['mountain-climbers', 'Escaladores', 'peso_corporal', ['core', 'cardiovascular'], [], 'duration', ['mountain climbers']],
  // Cuerpo completo / funcional
  ['burpees', 'Burpees', 'peso_corporal', ['cuerpo_completo', 'cardiovascular'], [], 'bodyweight_reps'],
  ['thruster', 'Thruster', 'barra', ['cuerpo_completo'], ['cuadriceps', 'hombros']],
  ['cargada-potencia', 'Cargada de potencia', 'barra', ['cuerpo_completo'], ['espalda', 'gluteos'], 'weight_reps', ['power clean']],
  ['paseo-granjero', 'Paseo del granjero', 'mancuernas', ['antebrazo', 'core'], ['espalda'], 'distance_time', ["farmer's walk"]],
  ['comba', 'Saltar a la comba', 'otro', ['cardiovascular'], ['gemelos'], 'duration'],
  // Cardio
  ['correr-exterior', 'Correr (exterior)', 'cardio', ['cardiovascular'], [], 'distance_time'],
  ['caminar', 'Caminar', 'cardio', ['cardiovascular'], [], 'distance_time'],
  ['cinta', 'Cinta de correr', 'cardio', ['cardiovascular'], [], 'cardio_machine'],
  ['bicicleta-estatica', 'Bicicleta estática', 'cardio', ['cardiovascular'], [], 'cardio_machine'],
  ['ciclismo', 'Ciclismo (exterior)', 'cardio', ['cardiovascular'], [], 'distance_time'],
  ['remo-ergometro', 'Remo ergómetro', 'cardio', ['cardiovascular', 'espalda'], [], 'cardio_machine'],
  ['eliptica', 'Elíptica', 'cardio', ['cardiovascular'], [], 'cardio_machine'],
  ['escaladora', 'Escaladora', 'cardio', ['cardiovascular'], ['gluteos'], 'cardio_machine'],
  ['natacion', 'Natación', 'cardio', ['cardiovascular', 'cuerpo_completo'], [], 'distance_time'],
];

export const SEED_EXERCISES: Exercise[] = rows.map(([id, name, equipment, primaryMuscles, secondaryMuscles, trackingType, aliases]) => ({
  id,
  name,
  equipment,
  primaryMuscles,
  secondaryMuscles,
  trackingType: trackingType ?? 'weight_reps',
  aliases: aliases ?? [],
  isCustom: false,
}));

export const MUSCLE_LABELS: Record<Muscle, string> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazo: 'Antebrazo',
  core: 'Core',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquiotibiales',
  gluteos: 'Glúteos',
  gemelos: 'Gemelos',
  aductores: 'Aductores',
  cuerpo_completo: 'Cuerpo completo',
  cardiovascular: 'Cardio',
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barra: 'Barra',
  mancuernas: 'Mancuernas',
  maquina: 'Máquina',
  polea: 'Polea',
  peso_corporal: 'Peso corporal',
  kettlebell: 'Kettlebell',
  banda: 'Banda elástica',
  cardio: 'Cardio',
  otro: 'Otro',
};

export const TRACKING_LABELS: Record<TrackingType, string> = {
  weight_reps: 'Peso y repeticiones',
  bodyweight_reps: 'Peso corporal y repeticiones',
  duration: 'Duración',
  distance_time: 'Distancia y tiempo',
  cardio_machine: 'Máquina de cardio',
};

/** Rutinas de ejemplo que el usuario puede cargar en el primer uso (no son una prescripción). */
export const SAMPLE_ROUTINES: { name: string; notes: string; items: { exerciseId: string; sets: number; repsMin?: number; repsMax?: number; rest: number }[] }[] = [
  {
    name: 'Ejemplo · Cuerpo completo A',
    notes: 'Rutina de ejemplo para empezar. Ajústala a tu nivel.',
    items: [
      { exerciseId: 'sentadilla-barra', sets: 3, repsMin: 6, repsMax: 10, rest: 150 },
      { exerciseId: 'press-banca-barra', sets: 3, repsMin: 6, repsMax: 10, rest: 150 },
      { exerciseId: 'remo-barra', sets: 3, repsMin: 8, repsMax: 12, rest: 120 },
      { exerciseId: 'plancha', sets: 3, rest: 60 },
    ],
  },
  {
    name: 'Ejemplo · Cuerpo completo B',
    notes: 'Rutina de ejemplo para empezar. Ajústala a tu nivel.',
    items: [
      { exerciseId: 'peso-muerto-rumano', sets: 3, repsMin: 8, repsMax: 10, rest: 150 },
      { exerciseId: 'press-militar-barra', sets: 3, repsMin: 6, repsMax: 10, rest: 120 },
      { exerciseId: 'jalon-pecho', sets: 3, repsMin: 8, repsMax: 12, rest: 120 },
      { exerciseId: 'zancadas', sets: 3, repsMin: 10, repsMax: 12, rest: 90 },
    ],
  },
];
