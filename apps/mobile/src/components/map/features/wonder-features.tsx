import {
  GeoJSONSource,
  Layer,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { NativeSyntheticEvent } from 'react-native';

import type {
  MapFeature,
  RegionLabelPress,
} from '@/components/map/features/map-feature';
import {
  PointMarkerDotLayer,
  pointMarkerDotZoomFilter,
  pointMarkerLabelZoomFilter,
} from '@/components/map/features/point-marker-layers';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const WONDER_MARKER = '#3b7dd8';
const WONDER_LABEL = '#5c4a7a';
const WONDER_LABEL_HALO = '#f3efe4';

const wonders =
  require('@/assets/GeoJSON/Wonders/map_wonders_336.json') as FeatureCollection;

function wonderFromPress(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = event.nativeEvent.features?.[0];
  const name = feature?.properties?.name;
  const geometryId =
    feature?.properties?.id ?? feature?.id ?? feature?.properties?.ne_id;

  if (typeof name !== 'string' || !name.trim() || geometryId == null) {
    return null;
  }

  return {
    geometryId: String(geometryId),
    name,
    adminLevel: 'wonder',
  };
}

/** Natural and cultural wonder names from bundled ScrapMap wonder points. */
export const wonderFeatures: MapFeature = {
  id: 'wonders',
  order: 19,
  render: ({ mapView, onSelectRegion }) => {
    if (mapView.activeLabel !== 'wonders') {
      return null;
    }

    return (
      <GeoJSONSource
        id="wonders-source"
        data={wonders}
        hitbox={{ top: 20, right: 20, bottom: 20, left: 20 }}
        onPress={(event) => {
          const wonder = wonderFromPress(event);
          if (!wonder) {
            return;
          }

          event.stopPropagation();
          onSelectRegion?.(wonder);
        }}
      >
        <PointMarkerDotLayer
          layerId={ATLAS_LAYER_IDS.wonderMarkers}
          color={WONDER_MARKER}
          filter={pointMarkerDotZoomFilter()}
        />
        <Layer
          id={ATLAS_LAYER_IDS.wonderLabels}
          type="symbol"
          filter={pointMarkerLabelZoomFilter()}
          layout={{
            'text-field': ['get', 'name'],
            'text-font': MAP_LABEL_FONTS,
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              2,
              10,
              5,
              12,
              8,
              14,
            ],
            'text-allow-overlap': false,
            'text-padding': 4,
            'text-letter-spacing': 0.02,
          }}
          paint={{
            'text-color': WONDER_LABEL,
            'text-halo-color': WONDER_LABEL_HALO,
            'text-halo-width': 1.25,
          }}
        />
      </GeoJSONSource>
    );
  },
};