/**
 * Builds the offline content database from the authored location catalog.
 *
 * Run from apps/mobile:
 *   node scripts/build-content-db.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const CATALOG_PATH = path.resolve('assets/content/locations.json');
const DATABASE_PATH = path.resolve('assets/content/scrapmap-content.db');

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const locations = Object.values(catalog.locations ?? {});

if (fs.existsSync(DATABASE_PATH)) {
  fs.unlinkSync(DATABASE_PATH);
}

const db = new DatabaseSync(DATABASE_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE locations (
    id TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    photo TEXT,
    status TEXT NOT NULL
  );

  CREATE TABLE location_sources (
    location_id TEXT NOT NULL,
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    PRIMARY KEY (source, source_id),
    FOREIGN KEY (location_id) REFERENCES locations(id)
  );

  CREATE INDEX idx_locations_kind ON locations(kind);
  CREATE INDEX idx_locations_status ON locations(status);
`);

const insertLocation = db.prepare(`
  INSERT INTO locations (
    id, kind, name, summary, description, photo, status
  ) VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const insertSource = db.prepare(`
  INSERT INTO location_sources (location_id, source, source_id)
  VALUES (?, ?, ?)
`);

db.exec('BEGIN');

for (const location of locations) {
  insertLocation.run(
    location.id,
    location.kind,
    location.name,
    location.summary ?? '',
    location.description ?? '',
    location.photo ?? null,
    location.status ?? 'published',
  );

  for (const source of location.sources ?? []) {
    insertSource.run(location.id, source.name, String(source.id));
  }
}

db.exec('COMMIT');
db.close();

console.log(`Wrote ${locations.length} locations -> ${DATABASE_PATH}`);
