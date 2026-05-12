# QA Automation Challenge — WhatsApp Recruitment Flow

End-to-end automation for a Talent Acquisition platform: vacancy and candidate
management in a React UI, plus a real WhatsApp qualification flow driven by the
backend bot. Tests run on Playwright + Cucumber and orchestrate a second
WhatsApp account through a small HTTP bridge so that scenarios can deterministically
"reply" as the candidate.

## Tech Stack

- **Frontend**: React + Vite (`http://localhost:5173`)
- **Backend**: Express + `whatsapp-web.js` (`http://localhost:3000`)
- **Automation**: Playwright + Cucumber.js (Gherkin), Page Object Model
- **Candidate Bridge**: `whatsapp-web.js` exposed over HTTP at `http://localhost:3001`
- **Reporting**: Cucumber HTML + Allure (optional)

## Repository layout

```
qa-automation-challenge/
├── backend/                 # Express API + WhatsApp bot (state in JSON files)
├── frontend/                # React app (vacancies + candidates UI)
└── automation/
    ├── features/
    │   ├── smoke/           # Vacancy and candidate happy-path
    │   └── regression/      # WhatsApp qualification scenarios
    ├── pages/               # Page Object Model (BasePage + VacanciesPage + CandidatesPage)
    ├── steps/               # Glue between Gherkin and page objects
    ├── support/
    │   ├── config.js        # Centralized env (URLs, phone numbers)
    │   ├── world.js         # Cucumber World (page objects, config)
    │   ├── hooks.js         # Browser lifecycle + DB seed restore
    │   ├── candidateWhatsApp.js   # HTTP bridge to send messages as the candidate
    │   └── seeds/           # Original DB snapshot used to reset backend state
    ├── .env.example
    ├── cucumber.json
    └── package.json
```

## Architecture & technical decisions

### 1. Page Object Model

`pages/BasePage.js` provides shared utilities (`goto` with retries, `pollUntil`).
`VacanciesPage` and `CandidatesPage` extend it and expose business-level methods
(`ensureVacancyExists`, `clickAddCandidate`, `waitForStatus`, …). Step files
contain **no raw selectors and no URLs**; they only orchestrate page objects:

```js
Given('a vacancy {string} exists', async function (name) {
  await this.vacanciesPage.ensureVacancyExists(name);
});
```

Page objects are instantiated once per scenario in the `Before` hook and
attached to the Cucumber World as `this.vacanciesPage` / `this.candidatesPage`.

### 2. Candidate WhatsApp Bridge

`support/candidateWhatsApp.js` runs as a long-lived process that owns the
candidate's WhatsApp session and exposes `POST /send`. Tests reply as the
candidate by hitting the bridge instead of automating WhatsApp Web inside each
scenario, which avoids Puppeteer file locks and concurrent-session issues, and
keeps Gherkin steps focused on business logic.

### 3. Deterministic data isolation (state restore)

The backend persists state in JSON files (`backend/src/data/*.json`). The bot
matches incoming WhatsApp messages to a candidate **by phone number** and
returns the first match, so accumulated test data from previous runs would
hijack new scenarios (every test candidate uses `CANDIDATE_PHONE`).

To guarantee isolation, `support/hooks.js` overwrites
`backend/src/data/{candidates,vacancies}.json` with the snapshots in
`support/seeds/` **before every scenario** and again on `AfterAll`. The backend
re-reads the JSON files on every request, so no restart is required.

### 4. Smart polling

`waitForCandidateRow` and `waitForStatus` replace fixed timeouts with bounded
polling that surfaces useful logs (`expected vs got` per attempt). The candidate
row is scoped to `tr[data-testid^="candidate-row-"]` to avoid header/foreign
matches.

### 5. Environment-driven configuration

`support/config.js` is the single source of truth. URLs and phone numbers are
read from `.env`, with sensible defaults for URLs and **fail-fast validation**
for required phone numbers. No hardcoded URLs, no hardcoded phone numbers in
the test code.

## Setup

### Prerequisites

- Node.js 18+
- Two WhatsApp accounts: **#1 Server bot**, **#2 Candidate simulator**

### 1. Install dependencies

```bash
cd backend     && npm install
cd ../frontend && npm install
cd ../automation && npm install
npx playwright install chromium
```

### 2. Environment

```bash
# automation/.env  (copy from .env.example)
SERVER_WA_PHONE=549XXXXXXXXXX     # Phone of WhatsApp account #1 (server bot)
CANDIDATE_PHONE=549XXXXXXXXXX     # Phone of WhatsApp account #2 (candidate)
# Optional overrides:
# FRONTEND_URL=http://localhost:5173
# BACKEND_URL=http://localhost:3000
# BRIDGE_URL=http://localhost:3001
# BRIDGE_PORT=3001
```

The backend has its own `.env` (`backend/.env.example` → `backend/.env`).

### 3. Start the four processes (one terminal each)

```bash
# 1) Backend (scan QR with WhatsApp #1 the first time)
cd backend && npm run dev

# 2) Frontend
cd frontend && npm run dev

# 3) Candidate WA bridge (scan QR with WhatsApp #2 the first time)
cd automation && node support/candidateWhatsApp.js

# 4) Tests (after the three above are ready)
cd automation && npx cucumber-js
```

> **Tip:** The candidate bridge keeps its session in `automation/candidate-session/`.
> Don't delete that folder unless you want to re-scan the QR.

## Running the tests

```bash
cd automation
npx cucumber-js                                   # everything
npx cucumber-js features/smoke                    # smoke only
npx cucumber-js features/regression               # WhatsApp regression only
HEADED=false npx cucumber-js                      # headless run (Linux/macOS)
$env:HEADED='false'; npx cucumber-js              # headless run (PowerShell)
```

A run produces `reports/report.html` and Allure raw results under
`allure-results/`. Both directories are gitignored.

```bash
npm run report   # generates and opens an Allure report
```

## Scenarios covered

**Smoke**

- Create a new vacancy and verify it appears in the table.
- Add a candidate to a vacancy and verify status `contactado` in the UI.

**Regression — WhatsApp qualification**

- Accept → 6 years experience → `aprobado`.
- Reject → `descalificado`.
- Accept → 3 years experience → `descalificado`.
- Accept → invalid experience → bot re-asks → valid number → `aprobado`.

## Useful scripts

```bash
# Reset the backend state to the seed snapshot without restarting the backend
npm run reset:db        # see automation/package.json
```

## Troubleshooting

- **`Missing required env var "SERVER_WA_PHONE"`** — Copy `.env.example` to
  `.env` and fill in both phone numbers.
- **The candidate row never reaches the expected status** — Check the backend
  log: it should print `Handling message for candidate <id>` whenever the
  bridge sends a reply. If the id doesn't match the just-created candidate,
  the JSON DB has stale rows; the `Before` hook handles this automatically,
  but you can run `npm run reset:db` manually if needed.
- **`page.click: Timeout waiting for [data-testid="..."]`** — Confirm the
  frontend is up at `FRONTEND_URL` and that the testid still exists in the
  current build (`automation/README.md` has the canonical list).
