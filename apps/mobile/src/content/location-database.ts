import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  LocationContent,
  LocationKind,
  LocationStatus,
} from '@/content/location-content';

type LocationRow = {
  id: string;
  kind: LocationKind;
  name: string;
  summary: string | null;
  description: string | null;
  photo: string | null;
  status: LocationStatus;
};

function toLocationContent(row: LocationRow): LocationContent {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    summary: row.summary ?? '',
    description: row.description ?? '',
    photo: row.photo,
    status: row.status,
    sources: [],
  };
}

/** Loads one location by its permanent ScrapMap ID. */
export async function getLocationById(
  db: SQLiteDatabase,
  locationId: string,
): Promise<LocationContent | null> {
  const row = await db.getFirstAsync<LocationRow>(
    `SELECT id, kind, name, summary, description, photo, status
     FROM locations
     WHERE id = ?`,
    locationId,
  );

  return row ? toLocationContent(row) : null;
}

/** Loads one location by the source identity stored on a map feature. */
export async function getLocationBySource(
  db: SQLiteDatabase,
  source: string,
  sourceId: string,
): Promise<LocationContent | null> {
  const row = await db.getFirstAsync<LocationRow>(
    `SELECT l.id, l.kind, l.name, l.summary, l.description, l.photo, l.status
     FROM locations l
     JOIN location_sources s ON s.location_id = l.id
     WHERE s.source = ? AND s.source_id = ?`,
    source,
    sourceId,
  );

  return row ? toLocationContent(row) : null;
}
