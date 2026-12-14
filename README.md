# إدارة أموالي – Personal Finance (Arabic RTL PWA)

Static React + TypeScript + Vite app. No backend. Data lives only in your browser's IndexedDB.

## Run locally
```
npm install
npm test      # accounting tests
npm run dev
```

## Deploy to GitHub Pages
1. Create a repo (e.g. `finance-app`) and push this folder to the `main` branch.
2. Repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Push to `main`; the workflow `.github/workflows/deploy.yml` tests, builds and deploys.
4. Open `https://<user>.github.io/<repo>/` (Actions tab shows the status).
Asset paths are relative (`base: './'`), so any repo name works.

## Install on Android
Open the Pages URL in Chrome → ⋮ menu → **Install app** / Add to Home screen. Works offline after the first visit.

## Privacy
- Everything stays on your device (IndexedDB). Nothing is sent anywhere.
- Data is **per device and per browser** and is NOT synced. Use Reports → Export JSON regularly, and Import on another device.
- `.gitignore` blocks backup/CSV files; never commit them.

## Accounting rules
Income adds to an account; expense subtracts; transfers/savings move money between accounts and are never income or expense; apartment payments reduce cash and the liability, not expenses; gold is an asset only, never in account balances. Net worth = cash + assets − remaining apartment.

## PDF
Reports → "Print / Save as PDF" uses the browser, which renders Arabic RTL correctly.
