import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { insertPin, listPins } from '@/db/pins';
import type { NewUserPin, UserPin } from '@/types/user-pin';

export function usePins() {
  const db = useSQLiteContext();
  const [pins, setPins] = useState<UserPin[]>([]);

  const refreshPins = useCallback(async () => {
    setPins(await listPins(db));
  }, [db]);

  useEffect(() => {
    void refreshPins();
  }, [refreshPins]);

  const addPin = useCallback(
    async (pin: NewUserPin) => {
      const saved = await insertPin(db, pin);
      setPins((current) => [saved, ...current]);
      return saved;
    },
    [db]
  );

  return { pins, addPin, refreshPins };
}
