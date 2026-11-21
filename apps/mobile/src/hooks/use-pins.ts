import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { deletePin, insertPin, listPins, updatePin, type PinEdits } from '@/db/pins';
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

  const editPin = useCallback(
    async (id: number, edits: PinEdits) => {
      const saved = await updatePin(db, id, edits);
      setPins((current) => current.map((pin) => (pin.id === id ? saved : pin)));
      return saved;
    },
    [db]
  );

  const removePin = useCallback(
    async (id: number) => {
      await deletePin(db, id);
      setPins((current) => current.filter((pin) => pin.id !== id));
    },
    [db]
  );

  return { pins, addPin, editPin, removePin, refreshPins };
}
