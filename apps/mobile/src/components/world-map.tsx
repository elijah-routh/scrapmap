import { Camera, Map } from '@maplibre/maplibre-react-native';
import { StyleSheet, View } from 'react-native';

import { DetailedAtlas } from '@/components/map/layers/detailed-atlas';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { LandColorMode } from '@/constants/atlas-layers';
import {
  OFFLINE_MAP_STYLE,
  WORLD_MAX_ZOOM,
  WORLD_MIN_ZOOM,
  WORLD_VIEW,
} from '@/constants/map';

type WorldMapProps = {
  landColorMode: LandColorMode;
  showCountries?: boolean;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

export function WorldMap({
  landColorMode,
  showCountries,
  selectedRegion,
  onSelectRegion,
}: WorldMapProps) {
  return (
    <View style={styles.container}>
      <Map
        style={styles.map}
        mapStyle={OFFLINE_MAP_STYLE}
        androidView="texture"
      >
        <Camera
          initialViewState={WORLD_VIEW}
          minZoom={WORLD_MIN_ZOOM}
          maxZoom={WORLD_MAX_ZOOM}
        />
        <DetailedAtlas
          landColorMode={landColorMode}
          showCountries={showCountries}
          selectedRegion={selectedRegion}
          onSelectRegion={onSelectRegion}
        />
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
