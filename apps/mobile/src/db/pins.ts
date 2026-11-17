import { Directory, File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { NewUserPin, UserPin } from '@/types/user-pin';

const DATABASE_VERSION = 1;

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
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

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

async function copyPinPhoto(sourceUri: string) {
  const directory = new Directory(Paths.document, 'pin-photos');

  if (!directory.exists) {
    directory.create();
  }

  const destination = new File(directory, `${Date.now()}.jpg`);
  await new File(sourceUri).copy(destination);
  return destination.uri;
}
