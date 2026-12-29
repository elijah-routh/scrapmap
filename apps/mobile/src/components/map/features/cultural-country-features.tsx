import {
  GeoJSONSource,
  Layer,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';
import type { NativeSyntheticEvent } from 'react-native';

import type {
  AdminLabelLevel,
  MapFeature,
  RegionLabelPress,
} from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT,
  isCountriesFilter,
} from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const COUNTRY_LABEL = '#2f3830';
const COUNTRY_LABEL_HALO = '#f3efe4';
const COUNTRY_OUTLINE = '#d18b35';
const COUNTRY_OUTLINE_FILL = '#f4c76a';

const countryPolygons =
  require('@/assets/GeoJSON/Cultural/50m_countries_borders.json') as FeatureCollection;
const countryLabels =
  require('@/assets/GeoJSON/Cultural/50m_countries_labels.json') as FeatureCollection;

function selectedCountryFilter(geometryId: string): FilterSpecification {
  return ['==', ['to-string', ['get', 'ne_id']], geometryId];
}

function labelPressFromEvent(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
  adminLevel: AdminLabelLevel,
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
    adminLevel,
  };
}

/** Sovereign country names at coarse zoom (Natural Earth admin-0 countries). */
export const culturalCountryFeatures: MapFeature = {
  id: 'cultural-countries',
  order: 17,
  render: ({ mapFilterMode, onSelectRegion, selectedRegion }) => {
    if (!isCountriesFilter(mapFilterMode)) {
      return null;
    }

    const showCountryHighlight =
      selectedRegion?.adminLevel === 'country' ? selectedRegion : null;

    return (
      <>
        {showCountryHighlight ? (
          <GeoJSONSource
            id="cultural-country-selection-source"
            data={countryPolygons}
            tolerance={0}
          >
            <Layer
              id={ATLAS_LAYER_IDS.countryOutlineFill}
              type="fill"
              filter={selectedCountryFilter(showCountryHighlight.geometryId)}
              paint={{
                'fill-color': COUNTRY_OUTLINE_FILL,
                'fill-opacity': 0.18,
              }}
            />
            <Layer
              id={ATLAS_LAYER_IDS.countryOutline}
              type="line"
              filter={selectedCountryFilter(showCountryHighlight.geometryId)}
              layout={{
                'line-cap': 'round',
                'line-join': 'round',
              }}
              paint={{
                'line-color': COUNTRY_OUTLINE,
                'line-width': 3,
                'line-opacity': 0.95,
              }}
            />
          </GeoJSONSource>
        ) : null}

        <GeoJSONSource
          id="cultural-country-labels-source"
          data={countryLabels}
          hitbox={{ top: 18, right: 18, bottom: 18, left: 18 }}
          onPress={(event) => {
            const region = labelPressFromEvent(event, 'country');
            if (!region) {
              return;
            }

            event.stopPropagation();
            onSelectRegion?.(region);
          }}
        >
          <Layer
            id={ATLAS_LAYER_IDS.countryLabels}
            type="symbol"
            maxzoom={COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT}
            layout={{
              'text-field': ['get', 'name'],
              'text-font': MAP_LABEL_FONTS,
              'text-size': [
                'interpolate',
                ['linear'],
                ['zoom'],
                1,
                11,
                4,
                13,
              ],
              'text-transform': 'uppercase',
              'text-letter-spacing': 0.04,
              'text-allow-overlap': false,
              'text-padding': 4,
              'symbol-sort-key': ['to-number', ['get', 'scalerank']],
            }}
            paint={{
              'text-color': COUNTRY_LABEL,
              'text-halo-color': COUNTRY_LABEL_HALO,
              'text-halo-width': 1.35,
            }}
          />
        </GeoJSONSource>
      </>
    );
  },
};