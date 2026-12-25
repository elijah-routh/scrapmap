import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { WorldMap } from '../world-map';
import { MapBottomPanel } from './map-bottom-panel';
import { MapFilterBar } from './map-filter-bar';
import type { SelectedRegion } from '@/components/map/features/map-feature';
import type { LandColorMode } from '@/constants/atlas-layers';

export function MapScreen() {
  const [landColorMode, setLandColorMode] = useState<LandColorMode>('biomes');
  const [selection, setSelection] = useState<SelectedRegion | null>(null);

  return (
    <View style={styles.container}>
      <WorldMap
        landColorMode={landColorMode}
        selectedRegion={selection}
        onSelectRegion={setSelection}
      />

      <View style={styles.topContainer}>
        <MapFilterBar
          landColorMode={landColorMode}
          onSelectLandColorMode={setLandColorMode}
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
