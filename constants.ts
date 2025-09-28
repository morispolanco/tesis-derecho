import { ThesisItem, LawBranch, GenerationStatus } from './types';

export const LAW_BRANCHES: LawBranch[] = [
  LawBranch.Penal,
  LawBranch.Civil,
  LawBranch.Constitucional,
  LawBranch.Administrativo,
  LawBranch.Mercantil,
  LawBranch.Laboral,
  LawBranch.Internacional,
  LawBranch.Tributario,
];

export const TOTAL_WORD_TARGET = 30000;

// FIX: Added 'content', 'status', and 'references' properties to all section definitions to match the 'Section' type.
export const THESIS_TEMPLATE: ThesisItem[] = [
  {
    id: 'presentacion',
    title: 'Presentación',
    description: 'Redacta la presentación de la tesis, incluyendo tipo de investigación, rama del derecho, contexto, objeto y aporte académico.',
    wordTarget: 320,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
  {
    id: 'hipotesis',
    title: 'Hipótesis',
    description: 'Formula una hipótesis clara y concisa que guiará la investigación.',
    wordTarget: 160,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
  {
    id: 'comprobacion_hipotesis',
    title: 'Comprobación de la hipótesis',
    description: 'Describe el método de comprobación de la hipótesis y si fue validada o no, justificando el resultado.',
    wordTarget: 250,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
  {
    id: 'introduccion',
    title: 'Introducción',
    description: 'Elabora la introducción, incluyendo el planteamiento del problema, justificación, objetivos, metodología y estructura de la tesis.',
    wordTarget: 750,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
  {
    id: 'cap1',
    title: 'Capítulo I: Marco conceptual e histórico',
    sections: [
      { id: '1.1', title: 'Antecedentes históricos', description: 'Explora los antecedentes históricos relevantes para el tema de la tesis.', wordTarget: 1820, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '1.2', title: 'Definiciones y conceptos fundamentales', description: 'Define los conceptos y términos clave que son esenciales para comprender la investigación.', wordTarget: 2250, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '1.3', title: 'Principios rectores', description: 'Analiza los principios jurídicos fundamentales que rigen el área de estudio.', wordTarget: 1820, content: '', status: GenerationStatus.Pending, references: [] },
    ],
  },
  {
    id: 'cap2',
    title: 'Capítulo II: Marco teórico y doctrinario',
    sections: [
      { id: '2.1', title: 'Desarrollo doctrinal', description: 'Examina las principales corrientes doctrinarias y teorías relacionadas con el tema.', wordTarget: 2250, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '2.2', title: 'Análisis comparativo de posiciones', description: 'Compara y contrasta las diferentes posturas de juristas y autores relevantes.', wordTarget: 2320, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '2.3', title: 'Evolución y estado actual de la doctrina', description: 'Describe la evolución histórica de la doctrina y su estado actual.', wordTarget: 1820, content: '', status: GenerationStatus.Pending, references: [] },
    ],
  },
  {
    id: 'cap3',
    title: 'Capítulo III: Marco legal y normativo',
    sections: [
      { id: '3.1', title: 'Legislación nacional vigente', description: 'Analiza en detalle la legislación guatemalteca aplicable al tema de investigación.', wordTarget: 2320, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '3.2', title: 'Legislación internacional y derecho comparado', description: 'Estudia tratados, convenios internacionales y legislaciones de otros países que sean relevantes.', wordTarget: 2320, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '3.3', title: 'Análisis crítico de la normativa y jurisprudencia', description: 'Realiza un análisis crítico de las leyes y la jurisprudencia nacional e internacional aplicable.', wordTarget: 2320, content: '', status: GenerationStatus.Pending, references: [] },
    ],
  },
  {
    id: 'cap4',
    title: 'Capítulo IV: Análisis del problema y propuesta',
    sections: [
      { id: '4.1', title: 'Análisis específico de la problemática', description: 'Aplica el marco teórico y legal para analizar la problemática central de la tesis.', wordTarget: 2320, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '4.2', title: 'Estudio de casos o aplicación práctica', description: 'Presenta y analiza casos de estudio o ejemplos prácticos que ilustren el problema.', wordTarget: 1820, content: '', status: GenerationStatus.Pending, references: [] },
      { id: '4.3', title: 'Propuesta de solución o reforma', description: 'Desarrolla una propuesta concreta, ya sea de reforma legal, de política pública o de interpretación, como aporte original.', wordTarget: 2500, content: '', status: GenerationStatus.Pending, references: [] },
    ],
  },
  {
    id: 'conclusiones',
    title: 'Conclusiones',
    description: 'Sintetiza los hallazgos principales de la investigación, respondiendo a la hipótesis y objetivos planteados.',
    wordTarget: 910,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
  {
    id: 'recomendaciones',
    title: 'Recomendaciones',
    description: 'Formula recomendaciones concretas y viables basadas en las conclusiones de la tesis.',
    wordTarget: 750,
    content: '',
    status: GenerationStatus.Pending,
    references: [],
  },
];