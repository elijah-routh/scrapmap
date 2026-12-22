import type { SQLiteDatabase } from 'expo-sqlite';

import { destinationKey } from '@/types/map-selection';
import type { MapSelection } from '@/types/map-selection';

export type StarredDestination = {
  key: string;
  kind: MapSelection['type'];
  ref: string;
  name: string;
  longitude: number;
  latitude: number;
  createdAt: number;
};

const LIST_STARS = `
  SELECT
    key,
    kind,
    ref,
    name,
    longitude,
    latitude,
    created_at AS createdAt
  FROM stars
  ORDER BY created_at DESC
`;

export async function listStars(db: SQLiteDatabase) {
  return db.getAllAsync<StarredDestination>(LIST_STARS);
}

export async function starDestination(db: SQLiteDatabase, selection: MapSelection) {
  const createdAt = Date.now();
  const record = {
    key: destinationKey(selection),
    kind: selection.type,
    ref: selection.type === 'point' ? selection.name : String(selection.id),
    name: selection.name,
    longitude: selection.center[0],
    latitude: selection.center[1],
    createdAt,
  };

  await db.runAsync(
    `INSERT INTO stars (key, kind, ref, name, longitude, latitude, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       name = excluded.name,
       longitude = excluded.longitude,
       latitude = excluded.latitude`,
    record.key,
    record.kind,
    record.ref,
    record.name,
    record.longitude,
    record.latitude,
    record.createdAt
  );

  return record;
}

export async function removeStar(db: SQLiteDatabase, key: string) {
  await db.runAsync('DELETE FROM stars WHERE key = ?', key);
}

export async function renameStar(db: SQLiteDatabase, key: string, name: string) {
  await db.runAsync('UPDATE stars SET name = ? WHERE key = ?', name, key);
}
