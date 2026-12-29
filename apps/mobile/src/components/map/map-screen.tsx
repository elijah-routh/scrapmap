import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { WorldMap } from '../world-map';
import { MapBottomPanel } from './map-bottom-panel';
import { MapLayersButton } from './map-layers-button';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import {
  DEFAULT_MAP_VIEW_SETTINGS,
  type MapViewSettings,
} from '@/components/map/map-layer-settings';
import { getLocationBySource } from '@/content/location-database';
import {
  NATURAL_EARTH_SOURCE,
  WONDER_SOURCE,
} from '@/content/location-content';

export function MapScreen() {
  const db = useSQLiteContext();
  const [mapView, setMapView] = useState<MapViewSettings>(
    DEFAULT_MAP_VIEW_SETTINGS,
  );
  const [selection, setSelection] = useState<SelectedRegion | null>(null);

  const handleSelectRegion = useCallback(
    (press: RegionLabelPress) => {
      if (press.adminLevel === 'ecoregion') {
        setSelection({
          locationId: press.geometryId,
          geometryId: press.geometryId,
          name: press.name,
          adminLevel: press.adminLevel,
          vectorMatchProperty: press.vectorMatchProperty,
        });
        return;
      }

      const source =
        press.adminLevel === 'wonder'
          ? WONDER_SOURCE
          : NATURAL_EARTH_SOURCE;

      getLocationBySource(db, source, press.geometryId)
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
        mapView={mapView}
        selectedRegion={selection}
        onSelectRegion={handleSelectRegion}
      />

      <View style={styles.topContainer}>
        <MapLayersButton mapView={mapView} onChangeMapView={setMapView} />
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
