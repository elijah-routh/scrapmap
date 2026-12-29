import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import type { FeatureCollection, Point } from 'geojson';

import type { MapFeature } from '@/components/map/features/map-feature';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';
import { MAP_LABEL_FONTS } from '@/constants/map';

const COUNTRY_BORDER = '#4a4338';
const COUNTRY_LABEL = '#2f382c';
const COUNTRY_LABEL_HALO = '#f3efe4';

const countryPolygons =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@/assets/GeoJSON/Cultural/50m_subunits.geojson') as FeatureCollection;

/** Natural Earth stores the preferred label spot beside each subunit polygon. */
const countryLabels: FeatureCollection<Point> = {
  type: 'FeatureCollection',
  features: countryPolygons.features.flatMap((feature) => {
    const properties = feature.properties ?? {};
    const name = properties.NAME;
    const longitude = Number(properties.LABEL_X);
    const latitude = Number(properties.LABEL_Y);

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude)
    ) {
      return [];
    }

    return [
      {
        type: 'Feature' as const,
        properties,
        geometry: {
          type: 'Point' as const,
          coordinates: [longitude, latitude],
        },
      },
    ];
  }),
};

/** Country subunit borders and names, shown only while Countries is on. */
export const countryFeatures: MapFeature = {
  id: 'countries',
  order: 21,
  render: ({ showCountries }) => {
    if (!showCountries) {
      return null;
    }

    return (
      <>
        <GeoJSONSource
          id="country-borders-source"
          data={countryPolygons}
          tolerance={0}
        >
          <Layer
            id={ATLAS_LAYER_IDS.countryBorders}
            type="line"
            layout={{
              'line-cap': 'round',
              'line-join': 'round',
            }}
            paint={{
              'line-color': COUNTRY_BORDER,
              'line-width': 1,
              'line-opacity': 0.85,
            }}
          />
        </GeoJSONSource>

        <GeoJSONSource id="country-labels-source" data={countryLabels}>
          <Layer
            id={ATLAS_LAYER_IDS.countryLabels}
            type="symbol"
            layout={{
              'text-field': ['get', 'NAME'],
              'text-font': MAP_LABEL_FONTS,
              'text-size': [
                'interpolate',
                ['linear'],
                ['zoom'],
                2,
                [
                  'match',
                  ['to-number', ['get', 'LABELRANK']],
                  2,
                  12,
                  3,
                  11,
                  10,
                ],
                6,
                [
                  'match',
                  ['to-number', ['get', 'LABELRANK']],
                  2,
                  14,
                  3,
                  13,
                  12,
                ],
              ],
              'text-allow-overlap': false,
              'text-padding': 4,
              'text-max-width': 8,
              'symbol-sort-key': ['to-number', ['get', 'LABELRANK']],
            }}
            paint={{
              'text-color': COUNTRY_LABEL,
              'text-halo-color': COUNTRY_LABEL_HALO,
              'text-halo-width': 1.25,
              'text-opacity': [
                'case',
                ['>=', ['zoom'], ['to-number', ['get', 'MIN_LABEL']]],
                1,
                0,
              ],
            }}
          />
        </GeoJSONSource>
      </>
    );
  },
};
