# Inventory of Your Life plan file format

The app stores one plan in the browser (`localStorage` key `masterplan-2027-v1`). Load my plan accepts two shapes:

1. **Legacy inventory** — the shape used by a yearly life-plan export (departments, habits, vision, and related lists).
2. **Inventory export** — a superset with `schemaVersion: 1` plus the live tracker fields the app writes.

No account or server is involved. Save a backup of my plan downloads the current plan. Load my plan replaces the plan in this browser.

The public template never ships a private inventory. A generic sample persona is used for Quick start.

## Year handling

- New plans and Quick start open on **2027**.
- A legacy inventory import also opens on **2027**, even if the file describes an earlier plan year. The year is editable in Settings.
- An Inventory export (`schemaVersion: 1`) keeps the `planYear` stored in the file.

## Money

The Finances tab stores and displays amounts in USD, formatted for English or Mexican Spanish. Hide amounts masks those figures as `••••` and is saved with the plan. Currency figures that appear in other imported plan text are still redacted.

## Legacy inventory (accepted)

```json
{
  "title": "string",
  "owner": "string",
  "source": {
    "planYear": 2026,
    "requestedYear": 2027
  },
  "wordOfTheYear": {
    "word": "string",
    "year": 2026,
    "principles": ["string"],
    "theme": "string"
  },
  "misogi": {
    "title": "string",
    "description": "string"
  },
  "quarterlyWinningHabits": {
    "targetCount": 4,
    "items": ["string"]
  },
  "departments": [
    {
      "id": "spiritual | health | family | partner | friends | business | money | growth | fun | environment",
      "name": "string",
      "goals": ["string"]
    }
  ],
  "yearlyGoals": [{ "title": "string", "department": "spiritual" }],
  "quarterlyGoals": [{ "quarter": "Q1", "title": "string", "type": "string" }],
  "monthlyGoals": ["string"],
  "weeklyGoals": ["string"],
  "dailyNonNegotiables": ["string"],
  "habits": [
    {
      "name": "string",
      "shortName": "string",
      "frequency": "daily | weekly | null",
      "targetConsistencyPercent": 90
    }
  ],
  "boundaries": ["string"],
  "identityAndAffirmations": ["string"],
  "vision": {
    "lifeGoals": ["string"],
    "fiveYear": ["string"],
    "tenYear": ["string"],
    "visionBoard": ["string"]
  },
  "adventures": {
    "goal": "string",
    "past": ["string"]
  },
  "accountability": {
    "groups": [{ "name": "string", "description": "string" }],
    "focusAreas": ["string"]
  },
  "previousWins": {
    "year": 2025,
    "items": ["string"]
  }
}
```

Department ids are stable English keys for the Wheel of Life. Display names are translated in the UI. Older six-department files still load: `physical` maps to `health`, `mental` maps to `growth`, `emotional` maps to `spiritual`, and `impact` maps to `friends`. Categories missing from an older file open with empty goals.

Goal lists may be strings or objects with `title`. Habit `frequency: null` becomes `flexible`.

If the file has no habit history, the app seeds the last 14 days so charts are not empty. Settings can reset that seeded history.

## Inventory export (superset)

Everything above, plus:

| Field | Type | Notes |
| --- | --- | --- |
| `schemaVersion` | `1` | Marks an app export |
| `planYear` | number | Editable plan year, default 2027 |
| `language` | `"en"` \| `"es"` | UI language |
| `persona` | `"sample"` \| `"custom"` \| `"imported"` | Sample plans can switch language |
| `feelings` | string[] | Words for the year wheel |
| `wheelScores` | `{ [departmentId]: number \| null }` | Self-rating from 1 to 10 for each Wheel of Life area. Use `null` when an area does not apply, for example `"partner": null`. Import also accepts `"N/A"` and `{ "na": true }`. N/A areas stay on the wheel and are left out of the balance. |
| `visionImages` | `{ id, board, src, caption }[]` | `src` is an https URL or a local `data:image` URL |
| `habitLog` | `{ [date]: { [habitId]: boolean } }` | Dates are `YYYY-MM-DD` |
| `planLog` | `{ [date]: { [itemId]: boolean } }` | Daily non-negotiable checks |
| `checkIns` | `{ [date]: { energy, mood, note } }` | Energy is 1–10 |
| `journal` | `{ id, date, title, body }[]` | Dated entries |
| `historySeeded` | boolean | True when the 14-day chart history was generated |
| goals | `{ id, title, department?, done }` | Export form of goal lists |
| habits | includes `id` and `department` | Department drives the radar chart |
| `finances` | object | Optional. Missing finances open empty. See below |

### Finances

| Field | Type | Notes |
| --- | --- | --- |
| `hideAmounts` | boolean | When true, the Finances tab masks amounts as `••••` |
| `assets` | `{ id, name, category, value }[]` | `category` is `cash`, `investments`, `realEstate`, `business`, `vehicle`, or `other` |
| `liabilities` | `{ id, name, value }[]` | Amounts owed |
| `snapshots` | `{ month, assets, liabilities, netWorth }[]` | `month` is `YYYY-MM` |
| `debts` | `{ id, name, balance, interestRate, minimumPayment, startingBalance }[]` | `interestRate` is a percent |
| `payoffMethod` | `"snowball"` \| `"avalanche"` | Smallest balance first, or highest interest first |
| `extraPayment` | number | Extra monthly amount applied after minimums |
| `income` | `{ id, name, amount }[]` | Monthly income sources |
| `expenses` | `{ id, name, amount }[]` | Monthly expenses, including giving and savings |
| `goals` | `{ id, name, kind, targetAmount, currentAmount, dueDate }[]` | `kind` is `emergency`, `savings`, `investing`, `giving`, or `other`. `dueDate` is `YYYY-MM-DD` |
| `gamePlan` | string | One-line money note |

## Claude ritual

Onboarding can copy a guided goal-setting prompt for Claude. Ask Claude to return the plan in the export shape, then paste Claude's final answer into Load my plan. The loader strips markdown fences and extra text around the plan.

The monthly routine button opens Claude with the current goals, habits, and recent completion stats.
