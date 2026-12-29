import {
  GeoJSONSource,
  Layer,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type {
  ExpressionSpecification,
  FilterSpecification,
} from '@maplibre/maplibre-gl-style-spec';
import type { NativeSyntheticEvent } from 'react-native';

import type {
  AdminLabelLevel,
  MapFeature,
  RegionLabelPress,
} from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  WATER_LAKE_LABEL_BASE_ZOOM,
  WATER_RIVER_LABEL_BASE_ZOOM,
} from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const LAKE_LABEL = '#2d5f7a';
const RIVER_LABEL = '#3d6d85';
const WATER_LABEL_HALO = '#f3efe4';

const waterLabels =
  require('@/assets/GeoJSON/Physical/water-labels.json') as FeatureCollection;

/**
 * ScrapMap label threshold: high base zoom plus NE `min_zoom` steps above rank ~1.
 * (NE values alone appear far too early for this atlas.)
 */
function waterLabelEffectiveMinZoom(
  baseZoom: number,
): ExpressionSpecification {
  return [
    '+',
    baseZoom,
    [
      '*',
      0.5,
      [
        'max',
        0,
        [
          '-',
          ['coalesce', ['to-number', ['get', 'min_zoom']], 4],
          1,
        ],
      ],
    ],
  ];
}

export function waterLabelMinZoomFilter(
  baseZoom: number = WATER_LAKE_LABEL_BASE_ZOOM,
): FilterSpecification {
  return ['<=', waterLabelEffectiveMinZoom(baseZoom), ['zoom']];
}

function waterKindFilter(
  kind: 'lake' | 'river',
  baseZoom: number,
): FilterSpecification {
  return [
    'all',
    ['<=', waterLabelEffectiveMinZoom(baseZoom), ['zoom']],
    ['==', ['get', 'feature_kind'], kind],
  ];
}

function labelFromPress(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = event.nativeEvent.features?.[0];
  const name = feature?.properties?.name;
  const geometryId = feature?.properties?.ne_id ?? feature?.id;
  const kind = feature?.properties?.feature_kind;

  const adminLevel: AdminLabelLevel | null =
    kind === 'lake' ? 'lake' : kind === 'river' ? 'river' : null;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    geometryId == null ||
    !adminLevel
  ) {
    return null;
  }

  return {
    geometryId: String(geometryId),
    name,
    adminLevel,
  };
}

/** Lake and river names at high zoom when geography labels are on. */
export const waterLabelFeatures: MapFeature = {
  id: 'water-labels',
  order: 21,
  render: ({ mapView, onSelectRegion }) => {
    if (mapView.activeLabel !== 'geography') {
      return null;
    }

    return (
      <GeoJSONSource
        id="water-labels-source"
        data={waterLabels}
        hitbox={{ top: 14, right: 14, bottom: 14, left: 14 }}
        onPress={(event) => {
          const label = labelFromPress(event);
          if (!label) {
            return;
          }

          event.stopPropagation();
          onSelectRegion?.(label);
        }}
      >
        <Layer
          id={ATLAS_LAYER_IDS.lakeLabels}
          type="symbol"
          minzoom={WATER_LAKE_LABEL_BASE_ZOOM}
          filter={waterKindFilter('lake', WATER_LAKE_LABEL_BASE_ZOOM)}
          layout={{
            'text-field': ['get', 'name'],
            'text-font': MAP_LABEL_FONTS,
            'text-size': [
              'match',
              ['to-number', ['get', 'scalerank']],
              0,
              13,
              1,
              12,
              11,
            ],
            'text-allow-overlap': false,
            'text-padding': 3,
            'symbol-sort-key': [
              '*',
              -1,
              waterLabelEffectiveMinZoom(WATER_LAKE_LABEL_BASE_ZOOM),
            ],
          }}
          paint={{
            'text-color': LAKE_LABEL,
            'text-halo-color': WATER_LABEL_HALO,
            'text-halo-width': 1.25,
          }}
        />
        <Layer
          id={ATLAS_LAYER_IDS.riverLabels}
          type="symbol"
          minzoom={WATER_RIVER_LABEL_BASE_ZOOM}
          filter={waterKindFilter('river', WATER_RIVER_LABEL_BASE_ZOOM)}
          layout={{
            'text-field': ['get', 'name'],
            'text-font': MAP_LABEL_FONTS,
            'text-size': [
              'match',
              ['to-number', ['get', 'scalerank']],
              0,
              11,
              1,
              10,
              9,
            ],
            'text-allow-overlap': false,
            'text-padding': 2,
            'symbol-sort-key': [
              '*',
              -1,
              waterLabelEffectiveMinZoom(WATER_RIVER_LABEL_BASE_ZOOM),
            ],
          }}
          paint={{
            'text-color': RIVER_LABEL,
            'text-halo-color': WATER_LABEL_HALO,
            'text-halo-width': 1.1,
          }}
        />
      </GeoJSONSource>
    );
  },
};