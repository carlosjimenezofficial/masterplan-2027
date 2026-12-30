import { readFileSync } from 'node:fs'
import { normalizeImport } from '../src/importExport.ts'

const path = process.argv[2]
if (!path) {
  console.error('Usage: tsx scripts/verify-import.ts <file.json>')
  process.exit(1)
}

const raw = JSON.parse(readFileSync(path, 'utf8')) as unknown
const state = normalizeImport(raw, 'en')

const checks: [string, boolean][] = [
  ['owner', Boolean(state.owner)],
  ['planYear 2027', state.planYear === 2027],
  ['ten wheel categories', state.departments.length === 10],
  ['department goals', state.departments.some((d) => d.goals.length > 0)],
  ['habits', state.habits.length > 0],
  ['daily plan', state.dailyNonNegotiables.length > 0],
  ['affirmations', state.identityAndAffirmations.length > 0],
  ['seeded history', Object.keys(state.habitLog).length >= 14],
  ['word', Boolean(state.wordOfTheYear.word)],
  ['misogi', Boolean(state.misogi.title)],
]

const failed = checks.filter(([, ok]) => !ok)
for (const [name, ok] of checks) console.log(`${ok ? 'ok' : 'FAIL'} ${name}`)
console.log(`habits=${state.habits.length} goals=${state.departments.reduce((n, d) => n + d.goals.length, 0)} year=${state.planYear}`)
if (failed.length) process.exit(1)
