import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { WorldMap } from '../world-map';
import { MapFilterBar } from './map-filter-bar';
import type { LandColorMode } from '@/constants/atlas-layers';

export function MapScreen() {
  const [landColorMode, setLandColorMode] = useState<LandColorMode>('biomes');

  return (
    <View style={styles.container}>
      <WorldMap landColorMode={landColorMode} />

      <View style={styles.topContainer}>
        <MapFilterBar
          landColorMode={landColorMode}
          onSelectLandColorMode={setLandColorMode}
        />
      </View>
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
