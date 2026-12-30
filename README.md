# Inventory of Your Life

A bilingual 2027 life planner (English and Mexican Spanish) for goals, habits, vision, finances, journal, and a monthly review. The Spanish name is Inventario de tu vida. Everything stays in the browser.

## Run

```bash
npm install
npm run dev
```

## Giveaway flow

1. New visitors see a short setup, or Quick start with sample data.
2. Generate my plan with Claude opens a guided ritual. Paste the JSON back with Import.
3. Import / Export JSON lives in Settings and on the setup screen.

Schema: [docs/JSON_SCHEMA.md](docs/JSON_SCHEMA.md)

## Privacy

- No accounts and no server storage.
- The public app ships a generic sample persona, not a private inventory.
- Finances stay in this browser and can be masked with Hide amounts.
- Currency figures in other imported plan text are redacted.
