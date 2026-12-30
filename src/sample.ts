import { sampleFinances } from './finances'
import type { DeptId, Habit, Lang, PlannerState } from './types'
import { DEPT_IDS } from './types'

type SampleCopy = {
  owner: string
  word: string
  theme: string
  principles: string[]
  misogi: string
  misogiDesc: string
  departments: Record<DeptId, string[]>
  yearly: { title: string; department: DeptId }[]
  quarterly: { quarter: string; title: string }[]
  monthly: string[]
  weekly: string[]
  daily: string[]
  habits: { name: string; shortName?: string; frequency: Habit['frequency']; target: number; department: DeptId }[]
  boundaries: string[]
  affirmations: string[]
  visionBoard: string[]
  life: string[]
  five: string[]
  ten: string[]
  adventures: string
  pastAdventures: string[]
  group: string
  groupDesc: string
  focus: string[]
  wins: string[]
  feelings: string[]
  journal: { title: string; body: string }[]
  quarterlyHabits: string[]
  wheelScores: Record<DeptId, number>
}

const EN: SampleCopy = {
  owner: 'Marisol Vega',
  word: 'Steadfast',
  theme: 'Build a quiet, faithful life that can carry more people.',
  principles: [
    'Faith before hurry',
    'Strength that serves the people in front of me',
    'Work that stays honest when nobody is watching',
  ],
  misogi: 'Finish a trail half marathon and host a monthly table for neighbors',
  misogiDesc: 'One hard, joyful challenge that asks for endurance and hospitality.',
  departments: {
    spiritual: ['Keep a morning hour of prayer and Scripture', 'Serve at church twice a month'],
    health: ['Train four days a week', 'Walk after dinner most nights'],
    family: ['Call my parents every Sunday', 'Host one family dinner a month'],
    partner: ['Keep one unhurried evening for the people closest to me', 'Write one honest note each week'],
    friends: ['Share a meal with a friend each week', 'Check on one friend who has gone quiet'],
    business: ['Ship one offer that helps local founders', 'Keep Fridays for follow-up and care'],
    money: ['Review the week without chasing more', 'Give generously and stay steady'],
    growth: ['Read twelve books', 'Protect one deep-work block each weekday'],
    fun: ['Take one small adventure each month', 'Keep one evening free for play'],
    environment: ['Keep the home ready for people to gather', 'Take one slow morning outside each week'],
  },
  yearly: [
    { title: 'Become consistent in prayer, training, and rest', department: 'spiritual' },
    { title: 'Run the trail half marathon', department: 'health' },
    { title: 'Launch a simple coaching offer for first-time founders', department: 'business' },
    { title: 'Host twelve neighbor dinners', department: 'friends' },
  ],
  quarterly: [
    { quarter: 'Q1', title: 'Build the morning rhythm and a training base' },
    { quarter: 'Q2', title: 'Open the coaching offer to a small first group' },
    { quarter: 'Q3', title: 'Run the half marathon' },
    { quarter: 'Q4', title: 'Review the year and set the next table' },
  ],
  monthly: ['Read one book', 'Host one neighbor dinner', 'Take one full rest day each week'],
  weekly: ['Train four times', 'Call family', 'Plan the week on Sunday evening'],
  daily: ['Morning prayer', 'Train or walk', 'Eat a real meal without the phone', 'Write three lines in the journal'],
  habits: [
    { name: 'Wake with the alarm', frequency: 'daily', target: 90, department: 'health' },
    { name: 'Quiet time', frequency: 'daily', target: 100, department: 'spiritual' },
    { name: 'Train', frequency: 'daily', target: 80, department: 'health' },
    { name: 'Journal', frequency: 'daily', target: 90, department: 'growth' },
    { name: 'Read 20 minutes', frequency: 'daily', target: 85, department: 'growth' },
    { name: 'Phone down at dinner', frequency: 'daily', target: 80, department: 'environment' },
    { name: 'Plan tomorrow', frequency: 'daily', target: 85, department: 'business' },
    { name: 'Encourage someone', frequency: 'daily', target: 75, department: 'friends' },
    { name: 'Call family', frequency: 'weekly', target: 90, department: 'family' },
    { name: 'Sabbath rest', frequency: 'weekly', target: 80, department: 'spiritual' },
    { name: 'Unhurried evening', frequency: 'weekly', target: 80, department: 'partner' },
    { name: 'Share a meal with a friend', frequency: 'weekly', target: 75, department: 'friends' },
    { name: 'One free evening', frequency: 'weekly', target: 70, department: 'fun' },
    { name: 'Review the week', frequency: 'weekly', target: 85, department: 'money' },
    { name: 'Tidy the shared spaces', frequency: 'weekly', target: 80, department: 'environment' },
  ],
  boundaries: ['No new projects before the current offer is steady', 'No meetings without a purpose', 'Evenings belong to rest and people'],
  affirmations: [
    'I keep my word to God and to myself.',
    'I train with respect for the body I was given.',
    'I build work that serves people.',
    'I am present with the people I love.',
  ],
  visionBoard: ['A sunlit kitchen table', 'Trail mornings', 'A calm studio for deep work', 'Sunday rest with people I love'],
  life: ['A home marked by prayer, health, and hospitality', 'Work that frees time for people'],
  five: ['A steady practice of faith and fitness', 'A small team and a calm calendar'],
  ten: ['A household that blesses the neighborhood', 'Health that lets me keep showing up'],
  adventures: 'Six small adventures a year, one every other month',
  pastAdventures: ['A weekend in the mountains', 'A slow coastal morning'],
  group: 'Tuesday table',
  groupDesc: 'Four friends who ask honest questions and pray for one another.',
  focus: ['Morning rhythm', 'Training base', 'The first coaching group'],
  wins: ['Kept a 30-day walking streak', 'Hosted the first neighbor dinner', 'Finished a hard conversation with grace'],
  feelings: ['steadfast', 'grateful', 'strong', 'calm', 'brave', 'present', 'joyful', 'clear', 'faithful', 'warm'],
  journal: [
    { title: 'The year starts in the morning', body: 'I want 2027 to feel unhurried and brave. Today I kept the quiet hour and trained before the day got loud.' },
    { title: 'A smaller yes', body: 'Said no to a shiny idea. The boundary felt like relief.' },
  ],
  quarterlyHabits: ['Take one silent morning each quarter', 'Write a letter to someone who shaped me', 'Review the Wheel of Life with my group'],
  wheelScores: { spiritual: 7, health: 8, family: 7, partner: 5, friends: 7, business: 6, money: 6, growth: 7, fun: 5, environment: 6 },
}

const ES: SampleCopy = {
  owner: 'Marisol Vega',
  word: 'Constancia',
  theme: 'Construir una vida quieta y fiel que pueda sostener a más personas.',
  principles: [
    'La fe antes que la prisa',
    'Fuerza que sirve a quien tengo enfrente',
    'Trabajo honesto aunque nadie esté mirando',
  ],
  misogi: 'Terminar un medio maratón de trail y abrir una mesa mensual para mis vecinos',
  misogiDesc: 'Un reto difícil y alegre que pide aguante y hospitalidad.',
  departments: {
    spiritual: ['Guardar una hora de oración y Escritura en la mañana', 'Servir en la iglesia dos veces al mes'],
    health: ['Entrenar cuatro días a la semana', 'Caminar después de cenar casi todas las noches'],
    family: ['Llamar a mis papás cada domingo', 'Organizar una cena familiar al mes'],
    partner: ['Guardar una noche sin prisa para la gente más cercana', 'Escribir una nota honesta cada semana'],
    friends: ['Compartir una comida con una amistad cada semana', 'Buscar a una amistad que se ha alejado'],
    business: ['Lanzar una oferta que ayude a fundadores locales', 'Dejar los viernes para seguimiento y cuidado'],
    money: ['Revisar la semana sin perseguir de más', 'Dar con generosidad y mantenerme firme'],
    growth: ['Leer doce libros', 'Proteger un bloque de trabajo profundo cada día hábil'],
    fun: ['Hacer una aventura pequeña cada mes', 'Dejar una noche libre para jugar'],
    environment: ['Tener la casa lista para recibir gente', 'Tomar una mañana lenta afuera cada semana'],
  },
  yearly: [
    { title: 'Ser constante en la oración, el entrenamiento y el descanso', department: 'spiritual' },
    { title: 'Correr el medio maratón de trail', department: 'health' },
    { title: 'Abrir una oferta sencilla de acompañamiento para fundadores primerizos', department: 'business' },
    { title: 'Organizar doce cenas con vecinos', department: 'friends' },
  ],
  quarterly: [
    { quarter: 'T1', title: 'Armar el ritmo de la mañana y una base de entrenamiento' },
    { quarter: 'T2', title: 'Abrir la oferta de acompañamiento a un primer grupo pequeño' },
    { quarter: 'T3', title: 'Correr el medio maratón' },
    { quarter: 'T4', title: 'Revisar el año y preparar la siguiente mesa' },
  ],
  monthly: ['Leer un libro', 'Organizar una cena con vecinos', 'Tomar un día completo de descanso cada semana'],
  weekly: ['Entrenar cuatro veces', 'Llamar a mi familia', 'Planear la semana el domingo en la noche'],
  daily: ['Oración de la mañana', 'Entrenar o caminar', 'Comer de verdad sin el celular', 'Escribir tres líneas en el diario'],
  habits: [
    { name: 'Levantarme con la alarma', frequency: 'daily', target: 90, department: 'health' },
    { name: 'Tiempo a solas', frequency: 'daily', target: 100, department: 'spiritual' },
    { name: 'Entrenar', frequency: 'daily', target: 80, department: 'health' },
    { name: 'Diario', frequency: 'daily', target: 90, department: 'growth' },
    { name: 'Leer 20 minutos', frequency: 'daily', target: 85, department: 'growth' },
    { name: 'Celular abajo en la cena', frequency: 'daily', target: 80, department: 'environment' },
    { name: 'Planear el día siguiente', frequency: 'daily', target: 85, department: 'business' },
    { name: 'Animar a alguien', frequency: 'daily', target: 75, department: 'friends' },
    { name: 'Llamar a mi familia', frequency: 'weekly', target: 90, department: 'family' },
    { name: 'Descanso del día de reposo', frequency: 'weekly', target: 80, department: 'spiritual' },
    { name: 'Noche sin prisa', frequency: 'weekly', target: 80, department: 'partner' },
    { name: 'Compartir una comida con una amistad', frequency: 'weekly', target: 75, department: 'friends' },
    { name: 'Una noche libre', frequency: 'weekly', target: 70, department: 'fun' },
    { name: 'Revisar la semana', frequency: 'weekly', target: 85, department: 'money' },
    { name: 'Ordenar los espacios compartidos', frequency: 'weekly', target: 80, department: 'environment' },
  ],
  boundaries: ['Nada de proyectos nuevos antes de que la oferta actual esté firme', 'Ninguna junta sin propósito', 'Las noches son para descansar y para la gente'],
  affirmations: [
    'Cumplo mi palabra con Dios y conmigo.',
    'Entreno con respeto el cuerpo que me dieron.',
    'Construyo un trabajo que sirve a la gente.',
    'Estoy presente con las personas que amo.',
  ],
  visionBoard: ['Una mesa de cocina con sol', 'Mañanas de trail', 'Un estudio en calma para trabajo profundo', 'Domingo de descanso con la gente que amo'],
  life: ['Un hogar marcado por la oración, la salud y la hospitalidad', 'Un trabajo que libera tiempo para la gente'],
  five: ['Una práctica firme de fe y condición física', 'Un equipo pequeño y un calendario en calma'],
  ten: ['Un hogar que bendice al barrio', 'Salud para seguir apareciendo'],
  adventures: 'Seis aventuras pequeñas al año, una cada dos meses',
  pastAdventures: ['Un fin de semana en la montaña', 'Una mañana lenta junto al mar'],
  group: 'Mesa de los martes',
  groupDesc: 'Cuatro amistades que hacen preguntas honestas y oran unas por otras.',
  focus: ['Ritmo de la mañana', 'Base de entrenamiento', 'El primer grupo de acompañamiento'],
  wins: ['Sostuve 30 días caminando', 'Organicé la primera cena con vecinos', 'Terminé una conversación difícil con gracia'],
  feelings: ['constante', 'agradecida', 'fuerte', 'en calma', 'valiente', 'presente', 'alegre', 'clara', 'fiel', 'cálida'],
  journal: [
    { title: 'El año empieza en la mañana', body: 'Quiero que 2027 se sienta sin prisa y con valor. Hoy guardé la hora quieta y entrené antes de que el día se pusiera ruidoso.' },
    { title: 'Un sí más pequeño', body: 'Le dije que no a una idea brillante. El límite se sintió como alivio.' },
  ],
  quarterlyHabits: ['Tomar una mañana en silencio cada trimestre', 'Escribirle una carta a alguien que me formó', 'Revisar la Rueda de la vida con mi grupo'],
  wheelScores: { spiritual: 7, health: 8, family: 7, partner: 5, friends: 7, business: 6, money: 6, growth: 7, fun: 5, environment: 6 },
}

function goals(prefix: string, titles: string[], department?: string) {
  return titles.map((title, i) => ({ id: `${prefix}-${i + 1}`, title, department, done: false }))
}

export function createSampleState(lang: Lang, planYear = 2027): PlannerState {
  const s = lang === 'es' ? ES : EN
  const today = new Date()
  const journalDates = [
    new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - 2)),
    new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - 6)),
  ]
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

  return {
    schemaVersion: 1,
    title: lang === 'es' ? `Inventario de tu vida ${planYear}` : `Inventory of Your Life ${planYear}`,
    owner: s.owner,
    planYear,
    language: lang,
    persona: 'sample',
    wordOfTheYear: { word: s.word, year: planYear, principles: s.principles, theme: s.theme },
    misogi: { title: s.misogi, description: s.misogiDesc },
    departments: DEPT_IDS.map((id) => ({
      id,
      name: id,
      goals: goals(`d-${id}`, s.departments[id], id),
    })),
    yearlyGoals: s.yearly.map((g, i) => ({ id: `y-${i + 1}`, title: g.title, department: g.department, done: false })),
    quarterlyGoals: s.quarterly.map((g, i) => ({ id: `q-${i + 1}`, quarter: g.quarter, title: g.title, done: false })),
    monthlyGoals: goals('m', s.monthly),
    weeklyGoals: goals('w', s.weekly),
    dailyNonNegotiables: goals('n', s.daily),
    habits: s.habits.map((h, i) => ({
      id: `h-${i + 1}`,
      name: h.name,
      shortName: h.shortName,
      frequency: h.frequency,
      targetConsistencyPercent: h.target,
      department: h.department,
    })),
    boundaries: s.boundaries,
    identityAndAffirmations: s.affirmations,
    vision: { lifeGoals: s.life, fiveYear: s.five, tenYear: s.ten, visionBoard: s.visionBoard },
    visionImages: s.visionBoard.map((caption, i) => ({
      id: `v-${i + 1}`,
      board: i === 0 ? (lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments') : caption,
      src: '',
      caption,
    })),
    adventures: { goal: s.adventures, past: s.pastAdventures },
    accountability: {
      groups: [{ name: s.group, description: s.groupDesc }],
      focusAreas: s.focus,
    },
    previousWins: { year: planYear - 1, items: s.wins },
    feelings: s.feelings,
    wheelScores: s.wheelScores,
    habitLog: {},
    planLog: {},
    checkIns: {},
    journal: s.journal.map((entry, i) => ({
      id: `j-${i + 1}`,
      date: iso(journalDates[i] ?? today),
      title: entry.title,
      body: entry.body,
    })),
    historySeeded: false,
    quarterlyWinningHabits: { targetCount: s.quarterlyHabits.length, items: s.quarterlyHabits },
    finances: sampleFinances(lang),
  }
}

export function relocalizeSample(state: PlannerState, lang: Lang): PlannerState {
  if (state.persona !== 'sample') return { ...state, language: lang }
  const next = createSampleState(lang, state.planYear)
  const keptImages = state.visionImages.filter((img) => img.src)
  return {
    ...next,
    owner: state.owner,
    habitLog: state.habitLog,
    planLog: state.planLog,
    checkIns: state.checkIns,
    historySeeded: state.historySeeded,
    visionImages: keptImages.length ? [...next.visionImages, ...keptImages] : next.visionImages,
    journal: state.journal.length && state.persona === 'sample' ? next.journal : state.journal,
    finances: { ...next.finances, hideAmounts: state.finances?.hideAmounts ?? false },
  }
}
