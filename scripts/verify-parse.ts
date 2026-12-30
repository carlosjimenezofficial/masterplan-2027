import { extractPlanObject, parsePlanText } from '../src/parsePlan.ts'
import { normalizeImport } from '../src/importExport.ts'

const plan = {
  owner: 'Marisol Vega',
  wordOfTheYear: { word: 'Steadfast', year: 2027, principles: ['Faith'], theme: 'Stay steady.' },
  departments: [{ id: 'health', name: 'Health', goals: ['Walk'] }],
  habits: [{ name: 'Walk', frequency: 'daily', targetConsistencyPercent: 80 }],
}

const raw = JSON.stringify(plan)
const wrapped = `Here is your plan:\n\`\`\`json\n${raw}\n\`\`\`\nPaste this back.`
const messy = `Thanks!\n${raw}\nYou can paste that now.`

for (const [name, text] of [['raw', raw], ['fenced', wrapped], ['messy', messy]] as const) {
  const parsed = parsePlanText(text)
  const state = normalizeImport(parsed, 'en')
  if (state.owner !== 'Marisol Vega') throw new Error(`${name} owner`)
  if (!extractPlanObject(text).startsWith('{')) throw new Error(`${name} extract`)
  console.log(`ok ${name}`)
}

try {
  parsePlanText('no plan here')
  throw new Error('expected failure')
} catch (error) {
  if (error instanceof Error && error.message === 'expected failure') throw error
  console.log('ok invalid')
}
