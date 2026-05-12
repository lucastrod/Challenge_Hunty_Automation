#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../../backend/src/data');
const SEEDS_DIR = path.resolve(__dirname, './seeds');
const TARGETS = [
  { db: 'candidates.json', seed: 'candidates.seed.json' },
  { db: 'vacancies.json', seed: 'vacancies.seed.json' },
];

let restored = 0;
for (const { db, seed } of TARGETS) {
  const dbPath = path.join(DATA_DIR, db);
  const seedPath = path.join(SEEDS_DIR, seed);
  if (!fs.existsSync(seedPath)) {
    console.warn(`[reset:db] Seed not found: ${seedPath}`);
    continue;
  }
  if (!fs.existsSync(dbPath)) {
    console.warn(`[reset:db] DB not found: ${dbPath}`);
    continue;
  }
  fs.writeFileSync(dbPath, fs.readFileSync(seedPath, 'utf-8'), 'utf-8');
  console.log(`[reset:db] ${db} restored from ${seed}`);
  restored += 1;
}

if (restored === 0) {
  process.exit(1);
}
