import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  LocationContent,
  LocationKind,
  LocationStatus,
} from '@/content/location-content';

export type LocationListItem = {
  id: string;
  kind: LocationKind;
  name: string;
  summary: string;
};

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
     WHERE id = ? AND status = 'published'`,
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
     WHERE s.source = ? AND s.source_id = ?
       AND l.status = 'published'`,
    source,
    sourceId,
  );

  return row ? toLocationContent(row) : null;
}

function kindsPlaceholders(kinds: readonly LocationKind[]): {
  sql: string;
  params: string[];
} {
  if (kinds.length === 0) {
    return { sql: '', params: [] };
  }

  return {
    sql: `kind IN (${kinds.map(() => '?').join(', ')})`,
    params: [...kinds],
  };
}

/** Published locations for browse lists, ordered by name. */
export async function listPublishedLocations(
  db: SQLiteDatabase,
  kinds?: readonly LocationKind[],
): Promise<LocationListItem[]> {
  const filters = ["status = 'published'"];
  const params: string[] = [];

  if (kinds && kinds.length > 0) {
    const kindFilter = kindsPlaceholders(kinds);
    filters.push(kindFilter.sql);
    params.push(...kindFilter.params);
  }

  const rows = await db.getAllAsync<
    Pick<LocationRow, 'id' | 'kind' | 'name' | 'summary'>
  >(
    `SELECT id, kind, name, summary
     FROM locations
     WHERE ${filters.join(' AND ')}
     ORDER BY name COLLATE NOCASE ASC`,
    ...params,
  );

  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    name: row.name,
    summary: row.summary ?? '',
  }));
}

/** Count published rows, optionally restricted to kinds. */
export async function countPublishedLocations(
  db: SQLiteDatabase,
  kinds?: readonly LocationKind[],
): Promise<number> {
  const filters = ["status = 'published'"];
  const params: string[] = [];

  if (kinds && kinds.length > 0) {
    const kindFilter = kindsPlaceholders(kinds);
    filters.push(kindFilter.sql);
    params.push(...kindFilter.params);
  }

  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM locations WHERE ${filters.join(' AND ')}`,
    ...params,
  );

  return row?.count ?? 0;
}
