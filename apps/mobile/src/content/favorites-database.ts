import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const USER_DATABASE_NAME = 'scrapmap-user.db';

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function getUserDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await openDatabaseAsync(USER_DATABASE_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS favorites (
          place_id TEXT PRIMARY KEY NOT NULL,
          created_at INTEGER NOT NULL
        );
      `);
      return db;
    })();
  }

  return databasePromise;
}

/** ScrapMap place ids from account/map (`location.id` or `subunit:{ne_id}`). */
export async function listFavoritePlaceIds(): Promise<string[]> {
  const db = await getUserDatabase();
  const rows = await db.getAllAsync<{ place_id: string }>(
    `SELECT place_id FROM favorites ORDER BY created_at DESC`,
  );

  return rows.map((row) => row.place_id);
}

export async function countFavorites(): Promise<number> {
  const db = await getUserDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM favorites`,
  );

  return row?.count ?? 0;
}

export async function isFavoritePlace(placeId: string): Promise<boolean> {
  const db = await getUserDatabase();
  const row = await db.getFirstAsync<{ place_id: string }>(
    `SELECT place_id FROM favorites WHERE place_id = ?`,
    placeId,
  );

  return row != null;
}

export async function addFavoritePlace(placeId: string): Promise<void> {
  const db = await getUserDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO favorites (place_id, created_at) VALUES (?, ?)`,
    placeId,
    Date.now(),
  );
}

export async function removeFavoritePlace(placeId: string): Promise<void> {
  const db = await getUserDatabase();
  await db.runAsync(`DELETE FROM favorites WHERE place_id = ?`, placeId);
}

export async function toggleFavoritePlace(
  placeId: string,
): Promise<boolean> {
  const favorite = await isFavoritePlace(placeId);
  if (favorite) {
    await removeFavoritePlace(placeId);
    return false;
  }

  await addFavoritePlace(placeId);
  return true;
}