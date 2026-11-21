import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { MapSelection } from '@/types/map-selection';

type MapSelectionContextValue = {
  selection: MapSelection | null;
  setSelection: (selection: MapSelection | null) => void;
};

const MapSelectionContext = createContext<MapSelectionContextValue | null>(null);

export function MapSelectionProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const value = useMemo(
    () => ({ selection, setSelection }),
    [selection]
  );

  return (
    <MapSelectionContext.Provider value={value}>
      {children}
    </MapSelectionContext.Provider>
  );
}

export function useMapSelection() {
  const value = useContext(MapSelectionContext);

  if (!value) {
    throw new Error('useMapSelection must be used within MapSelectionProvider');
  }

  return value;
}
