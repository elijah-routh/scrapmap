import type { SQLiteDatabase } from 'expo-sqlite';

import { isSubunitPlaceId } from '@/content/browse-categories';
import { listFavoritePlaceIds } from '@/content/favorites-database';
import { getLocationById } from '@/content/location-database';
import type { LocationListItem } from '@/content/location-database';
import { getSubunitBrowseItem } from '@/content/subunit-browse';
import type { SubunitBrowseItem } from '@/content/subunit-browse';

export type FavoriteBrowseRow =
  | { type: 'location'; item: LocationListItem }
  | { type: 'subunit'; item: SubunitBrowseItem };

export async function listFavoriteBrowseRows(
  contentDb: SQLiteDatabase,
): Promise<FavoriteBrowseRow[]> {
  const placeIds = await listFavoritePlaceIds();
  const rows: FavoriteBrowseRow[] = [];

  for (const placeId of placeIds) {
    if (isSubunitPlaceId(placeId)) {
      const subunit = getSubunitBrowseItem(placeId);
      if (subunit) {
        rows.push({ type: 'subunit', item: subunit });
      }
      continue;
    }

    const location = await getLocationById(contentDb, placeId);
    if (!location) {
      continue;
    }

    rows.push({
      type: 'location',
      item: {
        id: location.id,
        kind: location.kind,
        name: location.name,
        summary: location.summary,
      },
    });
  }

  return rows;
}