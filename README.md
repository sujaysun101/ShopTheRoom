# ShopTheRoom

Room-to-bundle shopping application (React 19 + TypeScript + Vite + Express + `@google/genai`) paired with deterministic Python pricing and budget-fit validators (`tools/`).

## Features

- **Room discovery UI (`App.tsx`, `components/`, `pages/`)**: Interactive room browsing, product lookup, and bundle building.
- **Express server (`server.ts`)**: Local API entry point via `tsx`.
- **Budget & catalog guardrails (`tools/`)**: Deterministic Python checks (`budget_fit.py`, `room_products.py`, `room_total_summary.py`) preventing unpriced `$0` defaults and over-budget bundles.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Lucide icons, Motion.
- **Server / AI**: Express 5 (`tsx`), `@google/genai`.
- **Data / Rules**: `firebase-blueprint.json` and `firestore.rules` (see `ROADMAP.md` for standalone MongoDB + Qdrant migration targets).

## Getting Started

```bash
npm install
npm run lint    # tsc --noEmit
npm run dev     # tsx server.ts
npm run build   # vite build
```

Run Python pricing utility tests:

```bash
python3 -B -m unittest discover -s tests
```

Included helpers: `tools/budget_fit.py`, `tools/room_products.py`, `tools/room_total_summary.py`, and `tools/room_quote_export.py` (formula-safe CSV and JSON room quote exports).
