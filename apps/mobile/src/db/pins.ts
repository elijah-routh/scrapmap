import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { NewUserPin, UserPin } from '@/types/user-pin';
import { removeStar, renameStar } from '@/db/stars';

export type PinEdits = {
  name: string;
  description: string;
  photoUri: string | null;
};

const DATABASE_VERSION = 2;

const LIST_PINS = `
  SELECT
    id,
    name,
    description,
    photo_uri AS photoUri,
    longitude,
    latitude,
    created_at AS createdAt
  FROM pins
  ORDER BY created_at DESC
`;

export async function migratePinsDb(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  let currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  if (currentVersion === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE IF NOT EXISTS pins (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        photo_uri TEXT,
        longitude REAL NOT NULL,
        latitude REAL NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);
    currentVersion = 1;
  }

  if (currentVersion === 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS stars (
        key TEXT PRIMARY KEY NOT NULL,
        kind TEXT NOT NULL,
        ref TEXT NOT NULL,
        name TEXT NOT NULL,
        longitude REAL NOT NULL,
        latitude REAL NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);
    currentVersion = 2;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

export async function listPins(db: SQLiteDatabase) {
  return db.getAllAsync<UserPin>(LIST_PINS);
}

export async function insertPin(db: SQLiteDatabase, pin: NewUserPin) {
  const photoUri = pin.photoUri ? await copyPinPhoto(pin.photoUri) : null;
  const createdAt = Date.now();

  const result = await db.runAsync(
    `INSERT INTO pins (name, description, photo_uri, longitude, latitude, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    pin.name.trim(),
    pin.description.trim(),
    photoUri,
    pin.longitude,
    pin.latitude,
    createdAt
  );

  return {
    id: result.lastInsertRowId,
    name: pin.name.trim(),
    description: pin.description.trim(),
    photoUri,
    longitude: pin.longitude,
    latitude: pin.latitude,
    createdAt,
  } satisfies UserPin;
}

export async function updatePin(db: SQLiteDatabase, id: number, edits: PinEdits) {
  const existing = await db.getFirstAsync<UserPin>(
    `SELECT
      id,
      name,
      description,
      photo_uri AS photoUri,
      longitude,
      latitude,
      created_at AS createdAt
    FROM pins
    WHERE id = ?`,
    id
  );

  if (!existing) {
    throw new Error('Pin not found');
  }

  let photoUri = edits.photoUri;

  if (edits.photoUri && edits.photoUri !== existing.photoUri) {
    photoUri = await copyPinPhoto(edits.photoUri);
    if (existing.photoUri) {
      deleteStoredPhoto(existing.photoUri);
    }
  }

  const name = edits.name.trim();
  const description = edits.description.trim();

  await db.runAsync(
    'UPDATE pins SET name = ?, description = ?, photo_uri = ? WHERE id = ?',
    name,
    description,
    photoUri,
    id
  );
  await renameStar(db, `pin:${id}`, name);

  return {
    ...existing,
    name,
    description,
    photoUri,
  } satisfies UserPin;
}

export async function deletePin(db: SQLiteDatabase, id: number) {
  const existing = await db.getFirstAsync<{ photoUri: string | null }>(
    'SELECT photo_uri AS photoUri FROM pins WHERE id = ?',
    id
  );

  await db.runAsync('DELETE FROM pins WHERE id = ?', id);
  await removeStar(db, `pin:${id}`);

  if (existing?.photoUri) {
    deleteStoredPhoto(existing.photoUri);
  }
}

function deleteStoredPhoto(uri: string) {
  const file = new File(uri);

  if (file.exists) {
    file.delete();
  }
}

async function copyPinPhoto(sourceUri: string) {
  const directory = new Directory(Paths.document, 'pin-photos');

  if (!directory.exists) {
    directory.create();
  }

  const destination = new File(directory, `${Date.now()}.jpg`);
  await new File(sourceUri).copy(destination);
  return destination.uri;
}
