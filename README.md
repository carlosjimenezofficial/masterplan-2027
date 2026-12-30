# Inventory of Your Life

A bilingual 2027 life planner (English and Mexican Spanish) for goals, habits, vision, finances, journal, and a monthly review. The Spanish name is Inventario de tu vida. Everything stays in the browser.

## Run

```bash
npm install
npm run dev
```

## Giveaway flow

1. New visitors see a short setup, or Quick start with sample data.
2. Generate my plan with Claude shows four steps: copy the prompt, open Claude, copy Claude's final answer, then paste it and click Load my plan. A free Claude account works.
3. Save a backup of my plan / Load my plan lives in Settings and on the setup screen. Load accepts pasted text or a plan file.

Plan file format: [docs/JSON_SCHEMA.md](docs/JSON_SCHEMA.md)

## Wheel of Life N/A

A Wheel of Life area can be marked N/A when it does not apply. In a plan file, set that area in `wheelScores` to `null`:

```json
"wheelScores": {
  "partner": null
}
```

`partner` is the Partner/Spouse area. Import also accepts `"N/A"` and `{ "na": true }` for the same meaning. The app saves N/A as `null`.

## Private link import

A plan can be loaded from a URL hash. The hash stays in the browser and is never sent to a server. After the app reads it, the hash is removed from the address bar with `history.replaceState`.

Open:

```text
https://inventory-of-your-life.apps.grok.bot/#import=<payload>
```

Two encodings are accepted:

1. **Raw base64url of the plan text.** Encode the UTF-8 plan string with standard base64, then replace `+` with `-`, `/` with `_`, and drop `=` padding.
2. **Shorter gzip form.** Gzip the UTF-8 plan bytes, then base64url-encode those gzip bytes and prefix the payload with `gz.`

The app also accepts a gzip payload without the `gz.` prefix when the decoded bytes start with the gzip magic bytes `1f 8b`.

If this browser already has a non-sample plan, the app asks before replacing it. Sample data is replaced without that question. The loaded plan is saved in `localStorage` under `masterplan-2027-v1`.

Generate a raw payload:

```bash
python3 - <<'PY'
import base64, pathlib
raw = pathlib.Path('my-inventory-of-your-life.json').read_bytes()
print(base64.urlsafe_b64encode(raw).decode().rstrip('='))
PY
```

Generate a gzip payload:

```bash
python3 - <<'PY'
import base64, gzip, pathlib
raw = pathlib.Path('my-inventory-of-your-life.json').read_bytes()
print('gz.' + base64.urlsafe_b64encode(gzip.compress(raw)).decode().rstrip('='))
PY
```

Do not commit a private plan file to this repository.

## Privacy

- No accounts and no server storage.
- The public app ships a generic sample persona, not a private inventory.
- Finances stay in this browser and can be masked with Hide amounts.
- Currency figures in other imported plan text are redacted.
- A `#import=` link is decoded only in the browser.
