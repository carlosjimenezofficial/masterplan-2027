import type { Lang, PlannerState } from './types'
import { bestDay, habitConsistency, todayProgress, weekCheckins } from './stats'
import { isoDate } from './dates'

function lines(items: string[]): string {
  return items.map((item) => `- ${item}`).join('\n')
}

export function goalSettingPrompt(lang: Lang, year: number): string {
  if (lang === 'es') {
    return `Quiero que me guíes en un ritual de planeación para mi Masterplan ${year}.

Soy una persona que quiere ordenar fe, mente, cuerpo, emociones, negocio e impacto. Habla en español de México, con calidez y claridad. No uses cifras de dinero.

Hazlo en este orden:
1. Pregúntame mi nombre y mi Palabra del año. Ayúdame a escribir 3 principios y una frase tema.
2. Ayúdame a elegir un Misogi: un solo reto grande y difícil para el año.
3. Recorre los seis departamentos: Espiritual, Mental, Físico, Emocional, Negocio e Impacto. En cada uno, ayúdame a elegir 2 o 3 metas concretas.
4. Luego metas del año, del trimestre, del mes y de la semana.
5. Define no negociables diarios y hábitos con un porcentaje de constancia meta.
6. Escribe declaraciones de identidad, límites, visión de vida / 5 años / 10 años, aventuras, grupo de rendición de cuentas y victorias del año anterior.

Cuando terminemos, devuélveme SOLO un JSON válido, sin markdown, con esta forma:
{
  "schemaVersion": 1,
  "title": "Masterplan ${year}",
  "owner": "",
  "planYear": ${year},
  "language": "es",
  "wordOfTheYear": { "word": "", "year": ${year}, "principles": [], "theme": "" },
  "misogi": { "title": "", "description": "" },
  "departments": [{ "id": "spiritual|mental|physical|emotional|business|impact", "name": "", "goals": [""] }],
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

Al final, recuérdame pegar ese JSON en Masterplan con Importar JSON. Empieza preguntándome mi nombre.`
  }

  return `Please guide me through a goal-setting ritual for my ${year} Masterplan.

I want a faithful, clear plan across faith, mind, body, emotions, business, and impact. Speak warmly and plainly. Do not use money amounts.

Walk me through this order:
1. Ask my name and my Word of the Year. Help me write 3 principles and one theme sentence.
2. Help me choose a Misogi: one big hard challenge for the year.
3. Move through the six departments: Spiritual, Mental, Physical, Emotional, Business, and Impact. In each, help me choose 2 or 3 concrete goals.
4. Then yearly, quarterly, monthly, and weekly goals.
5. Define daily non-negotiables and habits with a target consistency percent.
6. Write identity statements, boundaries, life / 5-year / 10-year vision, adventures, an accountability group, and previous wins.

When we finish, return ONLY valid JSON, with no markdown, in this shape:
{
  "schemaVersion": 1,
  "title": "${year} Masterplan",
  "owner": "",
  "planYear": ${year},
  "language": "en",
  "wordOfTheYear": { "word": "", "year": ${year}, "principles": [], "theme": "" },
  "misogi": { "title": "", "description": "" },
  "departments": [{ "id": "spiritual|mental|physical|emotional|business|impact", "name": "", "goals": [""] }],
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

At the end, remind me to paste that JSON into Masterplan with Import JSON. Start by asking my name.`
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
    return `Guíame en mi revisión mensual de Masterplan ${state.planYear}. Habla en español de México. No uses cifras de dinero.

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

  return `Guide me through my monthly Masterplan ${state.planYear} review. Speak plainly and warmly. Do not use money amounts.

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
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
}
