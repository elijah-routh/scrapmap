import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';

import { countryPressFromFillEvent } from '@/components/map/features/country-map-press';
import type { MapFeature } from '@/components/map/features/map-feature';
import { allowsBasemapPolygonSelection } from '@/components/map/map-basemap-selection';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';
import { COUNTRY_MAPCOLOR_FILL } from '@/constants/country-colors';

const countryPolygons =
  require('@/assets/GeoJSON/Cultural/50m_countries_borders.json') as FeatureCollection;

/** Admin-0 country fills using Natural Earth mapcolor13. */
export const countryBasemapFeatures: MapFeature = {
  id: 'country-basemap-fill',
  order: 2,
  render: ({ mapView, onSelectRegion }) => {
    const basemapCountries = mapView.landFill === 'countries';
    const fillPressable =
      basemapCountries && allowsBasemapPolygonSelection(mapView);

    return (
      <GeoJSONSource
        id="country-basemap-fill-source"
        data={countryPolygons}
        tolerance={0.25}
        hitbox={
          fillPressable ? { top: 8, right: 8, bottom: 8, left: 8 } : undefined
        }
        onPress={
          fillPressable
            ? (event) => {
                const region = countryPressFromFillEvent(event);
                if (!region) {
                  return;
                }

                event.stopPropagation();
                onSelectRegion?.(region);
              }
            : undefined
        }
      >
        <Layer
          id={ATLAS_LAYER_IDS.countryFill}
          type="fill"
          layout={{
            visibility:
              mapView.landFill === 'countries' ? 'visible' : 'none',
          }}
          paint={{
            'fill-color': COUNTRY_MAPCOLOR_FILL,
            'fill-opacity': 0.92,
          }}
        />
      </GeoJSONSource>
    );
  },
};