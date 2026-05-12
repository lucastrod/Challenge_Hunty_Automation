const { BeforeAll, AfterAll, Before, After } = require('@cucumber/cucumber');
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { VacanciesPage } = require('../pages/VacanciesPage');
const { CandidatesPage } = require('../pages/CandidatesPage');

const HEADED = process.env.HEADED !== 'false';
const DATA_DIR = path.resolve(__dirname, '../../backend/src/data');
const SEEDS_DIR = path.resolve(__dirname, './seeds');
const RESTORE_TARGETS = [
  { db: 'candidates.json', seed: 'candidates.seed.json' },
  { db: 'vacancies.json', seed: 'vacancies.seed.json' },
];

let globalBrowser;

function restoreBackendDb() {
  for (const { db, seed } of RESTORE_TARGETS) {
    const dbPath = path.join(DATA_DIR, db);
    const seedPath = path.join(SEEDS_DIR, seed);
    if (!fs.existsSync(seedPath)) {
      console.warn(`[hooks] Seed file not found at ${seedPath}; skipping ${db} restore.`);
      continue;
    }
    if (!fs.existsSync(dbPath)) {
      console.warn(`[hooks] DB not found at ${dbPath}; skipping ${db} restore.`);
      continue;
    }
    fs.writeFileSync(dbPath, fs.readFileSync(seedPath, 'utf-8'), 'utf-8');
  }
  console.log('[hooks] Backend DBs restored from seeds.');
}

BeforeAll({ timeout: 30000 }, async function () {
  globalBrowser = await chromium.launch({ headless: !HEADED });
});

AfterAll(async function () {
  if (globalBrowser) await globalBrowser.close();
  restoreBackendDb();
});

Before(async function () {
  restoreBackendDb();
  this.context = await globalBrowser.newContext();
  this.page = await this.context.newPage();
  this.vacanciesPage = new VacanciesPage(this.page);
  this.candidatesPage = new CandidatesPage(this.page);
});

After(async function ({ result }) {
  if (result?.status === 'FAILED' && this.page) {
    try {
      const buffer = await this.page.screenshot({ fullPage: true });
      this.attach(buffer, 'image/png');
    } catch {}
  }
  if (this.page) await this.page.close().catch(() => {});
  if (this.context) await this.context.close().catch(() => {});
});
