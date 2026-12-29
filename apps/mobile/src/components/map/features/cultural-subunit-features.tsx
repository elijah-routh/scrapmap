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
import {
  ATLAS_LAYER_IDS,
  COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT,
  isCountriesFilter,
} from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const SUBUNIT_BORDER = '#4e6ba5';
const SUBUNIT_LABEL = '#3f4a3c';
const SUBUNIT_LABEL_HALO = '#f3efe4';
const SUBUNIT_OUTLINE = '#d18b35';
const SUBUNIT_OUTLINE_FILL = '#f4c76a';

function selectedSubunitFilter(geometryId: string): FilterSpecification {
  return ['==', ['to-string', ['get', 'ne_id']], geometryId];
}

const subunitPolygons =
  require('@/assets/GeoJSON/Cultural/50m_subunits_borders.json') as FeatureCollection;
const subunitLabels =
  require('@/assets/GeoJSON/Cultural/50m_subunits_labels.json') as FeatureCollection;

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
    adminLevel: 'subunit',
  };
}

/** Country and territory outlines and names from Natural Earth subunits. */
export const culturalSubunitFeatures: MapFeature = {
  id: 'cultural-subunits',
  order: 18,
  render: ({ mapFilterMode, onSelectRegion, selectedRegion }) => {
    if (!isCountriesFilter(mapFilterMode)) {
      return null;
    }

    const showSubunitHighlight =
      selectedRegion?.adminLevel === 'subunit' ? selectedRegion : null;

    return (
      <>
        <GeoJSONSource
          id="cultural-subunit-borders-source"
          data={subunitPolygons}
          tolerance={0.25}
        >
          <Layer
            id={ATLAS_LAYER_IDS.subunitBorders}
            type="line"
            layout={{
              'line-cap': 'round',
              'line-join': 'round',
            }}
            paint={{
              'line-color': SUBUNIT_BORDER,
              'line-width': [
                'interpolate',
                ['linear'],
                ['zoom'],
                0,
                1,
                4,
                1,
                8,
                1.25,
              ],
              'line-opacity': 0.85,
            }}
          />
          {showSubunitHighlight ? (
            <>
              <Layer
                id={ATLAS_LAYER_IDS.subunitOutlineFill}
                type="fill"
                filter={selectedSubunitFilter(showSubunitHighlight.geometryId)}
                paint={{
                  'fill-color': SUBUNIT_OUTLINE_FILL,
                  'fill-opacity': 0.18,
                }}
              />
              <Layer
                id={ATLAS_LAYER_IDS.subunitOutline}
                type="line"
                filter={selectedSubunitFilter(showSubunitHighlight.geometryId)}
                layout={{
                  'line-cap': 'round',
                  'line-join': 'round',
                }}
                paint={{
                  'line-color': SUBUNIT_OUTLINE,
                  'line-width': 3,
                  'line-opacity': 0.95,
                }}
              />
            </>
          ) : null}
        </GeoJSONSource>

        <GeoJSONSource
          id="cultural-subunit-labels-source"
          data={subunitLabels}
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
            id={ATLAS_LAYER_IDS.subunitLabels}
            type="symbol"
            minzoom={COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT}
            layout={{
              'text-field': ['get', 'name'],
              'text-font': MAP_LABEL_FONTS,
              'text-size': [
                'interpolate',
                ['linear'],
                ['zoom'],
                1,
                10,
                4,
                12,
                8,
                14,
              ],
              'text-allow-overlap': false,
              'text-padding': 4,
              'symbol-sort-key': ['to-number', ['get', 'scalerank']],
            }}
            paint={{
              'text-color': SUBUNIT_LABEL,
              'text-halo-color': SUBUNIT_LABEL_HALO,
              'text-halo-width': 1.25,
            }}
          />
        </GeoJSONSource>
      </>
    );
  },
};