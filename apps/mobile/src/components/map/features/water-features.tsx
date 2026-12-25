import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';

import type { MapFeature } from '@/components/map/features/map-feature';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';

/**
 * Highest Natural Earth scalerank to draw for lakes and rivers.
 * `null` shows every rank. Lower ranks are more important.
 */
export const WATER_MAX_SCALERANK: number | null = null;

const LAKE_FILL = '#7eafd0';
const RIVER_LINE = '#5d8eae';

const lakes =
  require('@/assets/GeoJSON/Physical/lakes.json') as FeatureCollection;
const rivers =
  require('@/assets/GeoJSON/Physical/rivers.json') as FeatureCollection;

/** Scale-rank filter for lake and river geometry. */
export function waterScaleRankFilter(
  maxScaleRank: number | null = WATER_MAX_SCALERANK,
): FilterSpecification | undefined {
  if (maxScaleRank == null) {
    return undefined;
  }

  return [
    '<=',
    ['coalesce', ['to-number', ['get', 'scalerank']], maxScaleRank],
    maxScaleRank,
  ];
}

/**
 * Lakes and rivers from the original 50m Natural Earth geometry.
 * The PMTiles export collapsed some river joins into undrawable points.
 */
export const waterFeatures: MapFeature = {
  id: 'water',
  order: 10,
  render: () => {
    const filter = waterScaleRankFilter();

    return (
      <>
        <GeoJSONSource id="lakes-source" data={lakes} tolerance={0}>
          <Layer
            id={ATLAS_LAYER_IDS.lakes}
            type="fill"
            {...(filter ? { filter } : {})}
            paint={{
              'fill-color': LAKE_FILL,
            }}
          />
        </GeoJSONSource>

        <GeoJSONSource id="rivers-source" data={rivers} tolerance={0}>
          <Layer
            id={ATLAS_LAYER_IDS.rivers}
            type="line"
            {...(filter ? { filter } : {})}
            layout={{
              'line-cap': 'round',
              'line-join': 'round',
            }}
            paint={{
              'line-color': RIVER_LINE,
              'line-width': 1.2,
            }}
          />
        </GeoJSONSource>
      </>
    );
  },
};
