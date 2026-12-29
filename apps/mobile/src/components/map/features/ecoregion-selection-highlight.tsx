import { Layer, VectorSource } from '@maplibre/maplibre-react-native';

import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';

import type { MapFeature, SelectedRegion } from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  ATLAS_SOURCE_LAYERS,
} from '@/constants/atlas-layers';
import {
  ATLAS_PMTILES_URL,
  ATLAS_SOURCE_MAX_ZOOM,
} from '@/constants/map';

const ECOREGION_OUTLINE = '#c45c2a';
const ECOREGION_OUTLINE_FILL = '#f4c76a';

export function selectedEcoregionFilter(
  geometryId: string,
  vectorMatchProperty?: string,
): FilterSpecification {
  if (vectorMatchProperty) {
    return [
      '==',
      ['to-string', ['get', vectorMatchProperty]],
      geometryId,
    ];
  }

  return [
    'any',
    ['==', ['to-string', ['get', 'ECO_ID']], geometryId],
    ['==', ['to-string', ['get', 'eco_id']], geometryId],
    ['==', ['to-string', ['get', 'OBJECTID']], geometryId],
    ['==', ['to-string', ['get', 'id']], geometryId],
    ['==', ['to-string', ['get', 'ECO_NAME']], geometryId],
    ['==', ['to-string', ['get', 'eco_name']], geometryId],
    ['==', ['to-string', ['get', 'Ecoregion']], geometryId],
    ['==', ['to-string', ['get', 'ECOREGION']], geometryId],
    ['==', ['to-string', ['get', 'name']], geometryId],
  ];
}

type EcoregionSelectionHighlightProps = {
  selectedRegion: SelectedRegion;
};

function EcoregionSelectionHighlight({
  selectedRegion,
}: EcoregionSelectionHighlightProps) {
  const filter = selectedEcoregionFilter(
    selectedRegion.geometryId,
    selectedRegion.vectorMatchProperty,
  );

  return (
    <VectorSource
      id="atlas-ecoregion-selection-source"
      url={ATLAS_PMTILES_URL}
      minzoom={0}
      maxzoom={ATLAS_SOURCE_MAX_ZOOM}
    >
      <Layer
        id={ATLAS_LAYER_IDS.ecoregionOutlineFill}
        type="fill"
        source-layer={ATLAS_SOURCE_LAYERS.ecoregions}
        filter={filter}
        paint={{
          'fill-color': ECOREGION_OUTLINE_FILL,
          'fill-opacity': 0.35,
        }}
      />
      <Layer
        id={ATLAS_LAYER_IDS.ecoregionOutline}
        type="line"
        source-layer={ATLAS_SOURCE_LAYERS.ecoregions}
        filter={filter}
        layout={{
          'line-cap': 'round',
          'line-join': 'round',
        }}
        paint={{
          'line-color': ECOREGION_OUTLINE,
          'line-width': 2.5,
          'line-opacity': 0.95,
        }}
      />
    </VectorSource>
  );
}

/** Selected ecoregion outline from atlas PMTiles. */
export const ecoregionSelectionHighlightFeature: MapFeature = {
  id: 'ecoregion-selection-highlight',
  order: 22,
  render: ({ mapView, selectedRegion }) => {
    if (selectedRegion?.adminLevel !== 'ecoregion') {
      return null;
    }

    const thematicBasemap =
      mapView.landFill === 'ecoregions' || mapView.landFill === 'biomes';
    if (!thematicBasemap) {
      return null;
    }

    return <EcoregionSelectionHighlight selectedRegion={selectedRegion} />;
  },
};