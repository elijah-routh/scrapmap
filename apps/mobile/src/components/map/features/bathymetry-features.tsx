import { Layer, VectorSource } from '@maplibre/maplibre-react-native';

import type { ExpressionSpecification } from '@maplibre/maplibre-gl-style-spec';

import type { MapFeature } from '@/components/map/features/map-feature';
import {
  ATLAS_LAYER_IDS,
  ATLAS_SOURCE_LAYERS,
} from '@/constants/atlas-layers';
import { BATHYMETRY_FILL_COLOR } from '@/constants/biome-colors';
import {
  ATLAS_PMTILES_URL,
  ATLAS_SOURCE_MAX_ZOOM,
} from '@/constants/map';

/**
 * Depth is a string on most atlas features and a number on some tiles.
 * Convert it so shallow bands sort below deeper bands.
 */
const BATHYMETRY_SORT_KEY: ExpressionSpecification = [
  'to-number',
  ['get', 'depth'],
  0,
];

/**
 * Ocean depth bands from the bundled atlas.
 * Drawn under land so continent fills still cover the coast.
 * Deeper bands paint last so nested polygons keep the darker color.
 */
export const bathymetryFeatures: MapFeature = {
  id: 'bathymetry',
  order: 1,
  render: () => (
    <VectorSource
      id="bathymetry"
      url={ATLAS_PMTILES_URL}
      minzoom={0}
      maxzoom={ATLAS_SOURCE_MAX_ZOOM}
    >
      <Layer
        id={ATLAS_LAYER_IDS.bathymetry}
        type="fill"
        source-layer={ATLAS_SOURCE_LAYERS.bathymetry}
        beforeId={ATLAS_LAYER_IDS.land}
        layout={{
          'fill-sort-key': BATHYMETRY_SORT_KEY,
        }}
        paint={{
          'fill-color': BATHYMETRY_FILL_COLOR,
        }}
      />
    </VectorSource>
  ),
};
