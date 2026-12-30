import type { Lang, PlannerState } from './types'
import { bestDay, habitConsistency, todayProgress, weekCheckins } from './stats'
import { isoDate } from './dates'

function lines(items: string[]): string {
  return items.map((item) => `- ${item}`).join('\n')
}

export function goalSettingPrompt(lang: Lang, year: number): string {
  if (lang === 'es') {
    return `Quiero que me guíes en un ritual de planeación para mi Inventario de tu vida ${year}.

Soy una persona que quiere ordenar su Rueda de la vida. Habla en español de México, con calidez y claridad. No uses cifras de dinero.

Hazlo en este orden:
1. Pregúntame mi nombre y mi Palabra del año. Ayúdame a escribir 3 principios y una frase tema.
2. Ayúdame a elegir un Misogi: un solo reto grande y difícil para el año.
3. Recorre la Rueda de la vida: Espiritualidad, Salud y ejercicio, Familia e hijos, Pareja, Amigos y comunidad, Carrera y negocio, Dinero y finanzas, Crecimiento y aprendizaje, Diversión, Entorno y hogar. En cada área, ayúdame a elegir 2 o 3 metas concretas. No uses cifras de dinero.
4. Luego metas del año, del trimestre, del mes y de la semana.
5. Define no negociables diarios y hábitos con un porcentaje de constancia meta.
6. Escribe declaraciones de identidad, límites, visión de vida / 5 años / 10 años, aventuras, grupo de rendición de cuentas y victorias del año anterior.

Cuando terminemos, devuélveme SOLO el plan final, sin otras palabras antes o después y sin markdown, con esta forma:
{
  "schemaVersion": 1,
  "title": "Inventario de tu vida ${year}",
  "owner": "",
  "planYear": ${year},
  "language": "es",
  "wordOfTheYear": { "word": "", "year": ${year}, "principles": [], "theme": "" },
  "misogi": { "title": "", "description": "" },
  "departments": [{ "id": "spiritual|health|family|partner|friends|business|money|growth|fun|environment", "name": "", "goals": [""] }],
  "yearlyGoals": [{ "title": "", "department": "spiritual" }],
  "quarterlyGoals": [{ "quarter": "T1", "title": "" }],
  "monthlyGoals": [""],
  "weeklyGoals": [""],
  "dailyNonNegotiables": [""],
  "habits": [{ "name": "", "frequency": "daily|weekly|flexible", "targetConsistencyPercent": 90 }],
  "boundaries": [""],
  "identityAndAffirmations": [""],
  "vision": { "lifeGoals": [""], "fiveYear": [""], "tenYear": [""], "visionBoard": [""] },
  "adventures": { "goal": "", "past": [""] },
  "accountability": { "groups": [{ "name": "", "description": "" }], "focusAreas": [""] },
  "previousWins": { "year": ${year - 1}, "items": [""] },
  "feelings": [""]
}

Al final, recuérdame copiar tu respuesta final y pegarla en Inventario de tu vida con Cargar mi plan. Empieza preguntándome mi nombre.`
  }

  return `Please guide me through a goal-setting ritual for my ${year} Inventory of Your Life.

I want a faithful, clear plan across my Wheel of Life. Speak warmly and plainly. Do not use money amounts.

Walk me through this order:
1. Ask my name and my Word of the Year. Help me write 3 principles and one theme sentence.
2. Help me choose a Misogi: one big hard challenge for the year.
3. Move through the Wheel of Life: Spirituality, Health/Fitness, Family/Children/Parenting, Partner/Spouse, Friends/Community, Career/Business, Money/Finances, Growth/Learning, Fun, and Environment/Location. In each area, help me choose 2 or 3 concrete goals. Do not use money amounts.
4. Then yearly, quarterly, monthly, and weekly goals.
5. Define daily non-negotiables and habits with a target consistency percent.
6. Write identity statements, boundaries, life / 5-year / 10-year vision, adventures, an accountability group, and previous wins.

When we finish, return ONLY the final plan, with no extra words before or after and no markdown, in this shape:
{
  "schemaVersion": 1,
  "title": "Inventory of Your Life ${year}",
  "owner": "",
  "planYear": ${year},
  "language": "en",
  "wordOfTheYear": { "word": "", "year": ${year}, "principles": [], "theme": "" },
  "misogi": { "title": "", "description": "" },
  "departments": [{ "id": "spiritual|health|family|partner|friends|business|money|growth|fun|environment", "name": "", "goals": [""] }],
  "yearlyGoals": [{ "title": "", "department": "spiritual" }],
  "quarterlyGoals": [{ "quarter": "Q1", "title": "" }],
  "monthlyGoals": [""],
  "weeklyGoals": [""],
  "dailyNonNegotiables": [""],
  "habits": [{ "name": "", "frequency": "daily|weekly|flexible", "targetConsistencyPercent": 90 }],
  "boundaries": [""],
  "identityAndAffirmations": [""],
  "vision": { "lifeGoals": [""], "fiveYear": [""], "tenYear": [""], "visionBoard": [""] },
  "adventures": { "goal": "", "past": [""] },
  "accountability": { "groups": [{ "name": "", "description": "" }], "focusAreas": [""] },
  "previousWins": { "year": ${year - 1}, "items": [""] },
  "feelings": [""]
}

At the end, remind me to copy your final answer and paste it back into Inventory of Your Life with Load my plan. Start by asking my name.`
}

export function monthlyReviewPrompt(state: PlannerState): string {
  const lang = state.language
  const week = weekCheckins(state)
  const best = bestDay(state)
  const habitLines = state.habits
    .map((h) => `- ${h.name}: ${habitConsistency(state, h.id)}% over 14 days (target ${h.targetConsistencyPercent}%)`)
    .join('\n')
  const goals = state.departments
    .map((d) => `${d.id}: ${d.goals.map((g) => g.title).join('; ')}`)
    .join('\n')
  const today = todayProgress(state)

  if (lang === 'es') {
    return `Guíame en mi revisión mensual de Inventario de tu vida ${state.planYear}. Habla en español de México. No uses cifras de dinero.

Persona: ${state.owner}
Palabra del año: ${state.wordOfTheYear.word}
Misogi: ${state.misogi.title}
Progreso de hoy: ${today}%
Hábitos de esta semana: ${week.done} de ${week.total} registros (${week.percent}%)
Mejor día: ${best ? best.date : 'aún no hay uno claro'}
Fecha: ${isoDate()}

Metas por departamento:
${goals}

Metas del año:
${lines(state.yearlyGoals.map((g) => g.title))}

Hábitos y constancia reciente:
${habitLines}

No negociables:
${lines(state.dailyNonNegotiables.map((g) => g.title))}

Haz la revisión así:
1. Qué se está moviendo.
2. Qué victorias celebrar, aunque sean pequeñas.
3. Qué hábito ajustar el mes que viene, sin agregar de más.
4. Una pregunta de fe y una de enfoque para cerrar.
Sé concreto, cálido y breve. Empieza con un saludo y la primera pregunta.`
  }

  return `Guide me through my monthly Inventory of Your Life ${state.planYear} review. Speak plainly and warmly. Do not use money amounts.

Person: ${state.owner}
Word of the year: ${state.wordOfTheYear.word}
Misogi: ${state.misogi.title}
Today's progress: ${today}%
Habits this week: ${week.done} of ${week.total} check-ins (${week.percent}%)
Best day: ${best ? best.date : 'not clear yet'}
Date: ${isoDate()}

Goals by department:
${goals}

Yearly goals:
${lines(state.yearlyGoals.map((g) => g.title))}

Habits and recent consistency:
${habitLines}

Daily non-negotiables:
${lines(state.dailyNonNegotiables.map((g) => g.title))}

Run the review like this:
1. What is moving.
2. Which wins to celebrate, even small ones.
3. Which habit to adjust for the month ahead, without adding too much.
4. One question of faith and one question of focus to close.
Be concrete, warm, and brief. Start with a greeting and the first question.`
}

export function claudeUrl(prompt: string): string {
  if (!prompt.trim()) return 'https://claude.ai/new'
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
}
