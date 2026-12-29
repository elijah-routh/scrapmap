import {
  GeoJSONSource,
  Layer,
} from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';

import { countryPressFromLabelEvent } from '@/components/map/features/country-map-press';
import type { MapFeature } from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT,
} from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const COUNTRY_LABEL = '#2f3830';
const COUNTRY_LABEL_HALO = '#f3efe4';

const countryLabels =
  require('@/assets/GeoJSON/Cultural/50m_countries_labels.json') as FeatureCollection;

/** Sovereign country names at coarse zoom (Natural Earth admin-0 countries). */
export const culturalCountryFeatures: MapFeature = {
  id: 'cultural-countries',
  order: 17,
  render: ({ mapView, onSelectRegion }) => {
    if (mapView.activeLabel !== 'countries') {
      return null;
    }

    return (
      <GeoJSONSource
        id="cultural-country-labels-source"
        data={countryLabels}
        hitbox={{ top: 18, right: 18, bottom: 18, left: 18 }}
        onPress={(event) => {
          const region = countryPressFromLabelEvent(event);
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
    );
  },
};