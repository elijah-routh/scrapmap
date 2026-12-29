import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';

import type { MapFeature, SelectedRegion } from '@/components/map/features/map-feature';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';

const COUNTRY_OUTLINE = '#d18b35';
const COUNTRY_OUTLINE_FILL = '#f4c76a';

const countryPolygons =
  require('@/assets/GeoJSON/Cultural/50m_countries_borders.json') as FeatureCollection;

function selectedCountryFilter(geometryId: string): FilterSpecification {
  return ['==', ['to-string', ['get', 'ne_id']], geometryId];
}

type CountrySelectionHighlightProps = {
  selectedRegion: SelectedRegion;
};

export function CountrySelectionHighlight({
  selectedRegion,
}: CountrySelectionHighlightProps) {
  return (
    <GeoJSONSource
      id="country-selection-highlight-source"
      data={countryPolygons}
      tolerance={0}
    >
      <Layer
        id={ATLAS_LAYER_IDS.countryOutlineFill}
        type="fill"
        filter={selectedCountryFilter(selectedRegion.geometryId)}
        paint={{
          'fill-color': COUNTRY_OUTLINE_FILL,
          'fill-opacity': 0.18,
        }}
      />
      <Layer
        id={ATLAS_LAYER_IDS.countryOutline}
        type="line"
        filter={selectedCountryFilter(selectedRegion.geometryId)}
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
  );
}

/** Selected sovereign country outline (label or basemap fill). */
export const countrySelectionHighlightFeature: MapFeature = {
  id: 'country-selection-highlight',
  order: 18,
  render: ({ selectedRegion }) => {
    if (selectedRegion?.adminLevel !== 'country') {
      return null;
    }

    return <CountrySelectionHighlight selectedRegion={selectedRegion} />;
  },
};