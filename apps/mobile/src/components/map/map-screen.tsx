import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { WorldMap } from '../world-map';
import { MapBottomPanel } from './map-bottom-panel';
import { MapFilterBar } from './map-filter-bar';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { MapFilterMode } from '@/constants/atlas-layers';
import { getLocationBySource } from '@/content/location-database';
import { NATURAL_EARTH_SOURCE } from '@/content/location-content';

export function MapScreen() {
  const db = useSQLiteContext();
  const [mapFilterMode, setMapFilterMode] =
    useState<MapFilterMode>('biomes');
  const [selection, setSelection] = useState<SelectedRegion | null>(null);

  const handleSelectRegion = useCallback(
    (press: RegionLabelPress) => {
      getLocationBySource(db, NATURAL_EARTH_SOURCE, press.geometryId)
        .then((location) => {
          setSelection({
            locationId: location?.id ?? press.geometryId,
            geometryId: press.geometryId,
            name: location?.name || press.name,
            adminLevel: press.adminLevel,
          });
        })
        .catch(() => {
          setSelection({
            locationId: press.geometryId,
            geometryId: press.geometryId,
            name: press.name,
            adminLevel: press.adminLevel,
          });
        });
    },
    [db],
  );

  return (
    <View style={styles.container}>
      <WorldMap
        mapFilterMode={mapFilterMode}
        selectedRegion={selection}
        onSelectRegion={handleSelectRegion}
      />

      <View style={styles.topContainer}>
        <MapFilterBar
          mapFilterMode={mapFilterMode}
          onSelectMapFilterMode={setMapFilterMode}
        />
      </View>

      <MapBottomPanel
        selection={selection}
        onClearSelection={() => setSelection(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
  },
});
