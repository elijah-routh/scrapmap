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
import type { LandColorMode } from '@/constants/atlas-layers';
import { getLocationBySource } from '@/content/location-database';
import { NATURAL_EARTH_SOURCE } from '@/content/location-content';

export function MapScreen() {
  const db = useSQLiteContext();
  const [landColorMode, setLandColorMode] = useState<LandColorMode>('biomes');
  const [showCountries, setShowCountries] = useState(false);
  const [selection, setSelection] = useState<SelectedRegion | null>(null);

  const handleSelectRegion = useCallback(
    (press: RegionLabelPress) => {
      getLocationBySource(db, NATURAL_EARTH_SOURCE, press.geometryId)
        .then((location) => {
          if (!location) {
            return;
          }

          setSelection({
            locationId: location.id,
            geometryId: press.geometryId,
            name: location.name || press.name,
          });
        })
        .catch(() => {
          setSelection(null);
        });
    },
    [db],
  );

  return (
    <View style={styles.container}>
      <WorldMap
        landColorMode={landColorMode}
        showCountries={showCountries}
        selectedRegion={selection}
        onSelectRegion={handleSelectRegion}
      />

      <View style={styles.topContainer}>
        <MapFilterBar
          landColorMode={landColorMode}
          showCountries={showCountries}
          onSelectLandColorMode={setLandColorMode}
          onToggleCountries={() => setShowCountries((current) => !current)}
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
