import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import {
  listStars,
  removeStar,
  starDestination,
  type StarredDestination,
} from '@/db/stars';
import { destinationKey, type MapSelection } from '@/types/map-selection';

export function useStars() {
  const db = useSQLiteContext();
  const [stars, setStars] = useState<StarredDestination[]>([]);

  const refreshStars = useCallback(async () => {
    setStars(await listStars(db));
  }, [db]);

  useEffect(() => {
    void refreshStars();
  }, [refreshStars]);

  const toggleStar = useCallback(
    async (selection: MapSelection) => {
      const key = destinationKey(selection);
      const existing = await db.getFirstAsync<{ key: string }>(
        'SELECT key FROM stars WHERE key = ?',
        key
      );

      if (existing) {
        await removeStar(db, key);
        setStars((current) => current.filter((star) => star.key !== key));
        return;
      }

      const saved = await starDestination(db, selection);
      setStars((current) => [saved, ...current.filter((star) => star.key !== key)]);
    },
    [db]
  );

  return { stars, refreshStars, toggleStar };
}
