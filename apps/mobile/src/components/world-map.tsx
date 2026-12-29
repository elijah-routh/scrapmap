import { Camera, Map } from '@maplibre/maplibre-react-native';
import { StyleSheet, View } from 'react-native';

import { DetailedAtlas } from '@/components/map/layers/detailed-atlas';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { MapViewSettings } from '@/components/map/map-layer-settings';
import {
  OFFLINE_MAP_STYLE,
  WORLD_MAX_ZOOM,
  WORLD_MIN_ZOOM,
  WORLD_VIEW,
} from '@/constants/map';

type WorldMapProps = {
  mapView: MapViewSettings;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

export function WorldMap({
  mapView,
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
          mapView={mapView}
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
