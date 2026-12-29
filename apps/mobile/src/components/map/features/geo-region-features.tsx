import {
  GeoJSONSource,
  Layer,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';
import type { NativeSyntheticEvent } from 'react-native';

import type {
  MapFeature,
  RegionLabelPress,
} from '@/components/map/features/map-feature';
import { ATLAS_LAYER_IDS, isCountriesFilter } from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

/**
 * Highest Natural Earth scalerank to draw for geographic regions.
 * Lower ranks are more important.
 */
export const GEO_REGION_MAX_SCALERANK = 3;

const REGION_LABEL = '#3f4a3c';
const REGION_LABEL_HALO = '#f3efe4';
const REGION_OUTLINE = '#d18b35';
const REGION_OUTLINE_FILL = '#f4c76a';

const regionLabels =
  require('@/assets/GeoJSON/Physical/region-labels.json') as FeatureCollection;
const regionPolygons =
  require('@/assets/GeoJSON/Physical/50m-physical-regions_labels.json') as FeatureCollection;

function selectedRegionFilter(geometryId: string): FilterSpecification {
  return ['==', ['to-string', ['get', 'NE_ID']], geometryId];
}

/** Scale-rank filter for geographic region labels. */
export function geoRegionScaleRankFilter(
  maxScaleRank: number = GEO_REGION_MAX_SCALERANK,
): FilterSpecification {
  return [
    '<=',
    ['coalesce', ['to-number', ['get', 'scalerank']], maxScaleRank],
    maxScaleRank,
  ];
}

function regionFromPress(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = event.nativeEvent.features?.[0];
  const name = feature?.properties?.name;
  const geometryId = feature?.properties?.ne_id ?? feature?.id;

  if (typeof name !== 'string' || !name.trim() || geometryId == null) {
    return null;
  }

  return {
    geometryId: String(geometryId),
    name,
    adminLevel: 'region',
  };
}

/** Geographic region names, one label point per region. */
export const geoRegionFeatures: MapFeature = {
  id: 'geo-regions',
  order: 20,
  render: ({ mapFilterMode, onSelectRegion, selectedRegion }) => {
    const showRegionLabels = !isCountriesFilter(mapFilterMode);

    return (
    <>
      {showRegionLabels &&
      selectedRegion?.adminLevel === 'region' ? (
        <GeoJSONSource
          id="geo-region-outlines-source"
          data={regionPolygons}
          tolerance={0}
        >
          <Layer
            id={ATLAS_LAYER_IDS.regionOutlineFill}
            type="fill"
            filter={selectedRegionFilter(selectedRegion!.geometryId)}
            paint={{
              'fill-color': REGION_OUTLINE_FILL,
              'fill-opacity': 0.18,
            }}
          />
          <Layer
            id={ATLAS_LAYER_IDS.regionOutline}
            type="line"
            filter={selectedRegionFilter(selectedRegion!.geometryId)}
            layout={{
              'line-cap': 'round',
              'line-join': 'round',
            }}
            paint={{
              'line-color': REGION_OUTLINE,
              'line-width': 3,
              'line-opacity': 0.95,
            }}
          />
        </GeoJSONSource>
      ) : null}

      {showRegionLabels ? (
        <GeoJSONSource
          id="geo-regions-source"
          data={regionLabels}
          hitbox={{ top: 16, right: 16, bottom: 16, left: 16 }}
          onPress={(event) => {
            const region = regionFromPress(event);
            if (!region) {
              return;
            }

            event.stopPropagation();
            onSelectRegion?.(region);
          }}
        >
          <Layer
            id={ATLAS_LAYER_IDS.regionLabels}
            type="symbol"
            filter={geoRegionScaleRankFilter()}
            layout={{
              'text-field': ['get', 'name'],
              'text-font': MAP_LABEL_FONTS,
              'text-size': [
                'match',
                ['to-number', ['get', 'scalerank']],
                0,
                14,
                12,
              ],
              'text-transform': 'uppercase',
              'text-allow-overlap': false,
              'text-padding': 4,
              'symbol-sort-key': ['to-number', ['get', 'scalerank']],
            }}
            paint={{
              'text-color': REGION_LABEL,
              'text-halo-color': REGION_LABEL_HALO,
              'text-halo-width': 1.25,
            }}
          />
        </GeoJSONSource>
      ) : null}
    </>
    );
  },
};
