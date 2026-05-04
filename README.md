# Teacher Expense Tracker

A personal-use PWA for tracking classroom expenses. Data lives in IndexedDB on your phone — no server, no account.

## Run locally

```
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Edit anything in `src/` and the page hot-reloads.

## Build for production

```
npm run build
npm run preview
```

`npm run preview` serves `dist/` on `http://localhost:4173`.

## Deploy to Vercel (one-time setup)

1. Push this `app/` folder to a new GitHub repo (private is fine).
   - On Windows in Git Bash:
     ```
     cd "/c/Users/Owner/ClaudeCode Projects/teacher-expense-tracker/app"
     git init
     git add .
     git commit -m "Initial commit"
     gh repo create teacher-expense-tracker --private --source=. --push
     ```
   - If you don't have `gh`, create the repo on github.com and follow its push instructions.
2. Go to https://vercel.com → "Add New" → "Project" → import the repo.
3. Vercel auto-detects Vite. Click **Deploy**.
4. Done. You get a `<something>.vercel.app` URL.

## Install on iPhone

1. Open the Vercel URL in **Safari** (not Chrome — only Safari can install PWAs on iOS).
2. Tap the **Share** button → **Add to Home Screen** → **Add**.
3. Open the app from your home screen. It runs fullscreen, offline, and is exempt from Safari's 7-day storage eviction.

## Backup & restore

In Settings:

- **Back up to file** — generates a JSON snapshot (expenses + photos + preferences). On iOS the share sheet appears; tap **Save to Files** → **iCloud Drive**.
- **Restore from file** — pick a backup JSON to replace your current data. You'll get a confirmation prompt with the expense count.

Recommended cadence: back up monthly, plus before any phone upgrade or iOS update.

## Tax-time CSV export

On the **Summary** tab, pick the year, then **Export {year} as CSV**. The CSV contains all rows for that year. Photos are not in the CSV (they stay in the app and the JSON backup).

## Updating the app

When you push a new commit to GitHub, Vercel auto-rebuilds and deploys. The app's service worker is configured with `registerType: 'autoUpdate'`, so the next time you open the app on your phone (with internet), it picks up the new version automatically.

## Files

```
src/
  App.jsx                      root state, routing, theming
  main.jsx                     entry point, persistent-storage request
  styles.css                   theme tokens + glass styles
  components/
    primitives.jsx             Icon, Toggle, Sheet, ConfirmDialog, Chip, …
    ExpensesView.jsx           Expenses tab
    SummaryView.jsx            Summary tab + CSV export button
    EntrySheet.jsx             Add/edit expense + category picker
    SettingsSheet.jsx          Appearance, categories, backup/restore
  lib/
    storage.js                 IndexedDB wrapper (idb-keyval)
    backup.js                  JSON export/import
    csv.js                     Year-filtered CSV + iOS share sheet
    categories.js              Preset categories + accent-tinted colors
    format.js                  fmtMoney, dates, uid
    seed.js                    Demo data on first launch
public/
  favicon.svg, icon-*.png      App icons
scripts/
  gen-icons.mjs                Regenerates PNG icons from SVG (requires sharp)
```
