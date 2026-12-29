import { Layer, VectorSource } from '@maplibre/maplibre-react-native';

import type { MapFeature } from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  ATLAS_SOURCE_ID,
  ATLAS_SOURCE_LAYERS,
  landColorModeFromFilter,
} from '@/constants/atlas-layers';
import {
  BIOME_FILL_COLOR,
  ECOREGION_FILL_COLOR,
} from '@/constants/biome-colors';
import {
  ATLAS_PMTILES_URL,
  ATLAS_SOURCE_MAX_ZOOM,
} from '@/constants/map';

/** Ocean, land, and ecoregion fills from the bundled atlas. */
export const atlasBasemapFeature: MapFeature = {
  id: 'atlas-basemap',
  order: 0,
  render: ({ mapFilterMode }) => {
    const landColorMode = landColorModeFromFilter(mapFilterMode);

    return (
    <VectorSource
      id={ATLAS_SOURCE_ID}
      url={ATLAS_PMTILES_URL}
      minzoom={0}
      maxzoom={ATLAS_SOURCE_MAX_ZOOM}
    >
      <Layer
        id={ATLAS_LAYER_IDS.ocean}
        type="fill"
        source-layer={ATLAS_SOURCE_LAYERS.ocean}
        paint={{
          'fill-color': '#8eb9d4',
        }}
      />

      <Layer
        id={ATLAS_LAYER_IDS.land}
        type="fill"
        source-layer={ATLAS_SOURCE_LAYERS.land}
        paint={{
          'fill-color': '#cbb892',
        }}
      />

      <Layer
        id={ATLAS_LAYER_IDS.ecoregions}
        type="fill"
        source-layer={ATLAS_SOURCE_LAYERS.ecoregions}
        layout={{
          visibility: landColorMode === 'land' ? 'none' : 'visible',
        }}
        paint={{
          'fill-color':
            landColorMode === 'biomes'
              ? BIOME_FILL_COLOR
              : ECOREGION_FILL_COLOR,
          'fill-opacity': 0.92,
        }}
      />
    </VectorSource>
    );
  },
};
