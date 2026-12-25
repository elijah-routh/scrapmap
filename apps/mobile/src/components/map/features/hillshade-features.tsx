import { Layer, RasterSource } from '@maplibre/maplibre-react-native';

import type { MapFeature } from '@/components/map/features/map-feature';
import { ATLAS_LAYER_IDS } from '@/constants/atlas-layers';
import {
  HILLSHADE_PMTILES_URL,
  HILLSHADE_SOURCE_MAX_ZOOM,
  HILLSHADE_TILE_SIZE,
} from '@/constants/map';

/** Soft overlay so the transparent shade darkens land without hiding biome color. */
const HILLSHADE_OPACITY = .7;

/**
 * Transparent shaded relief drawn over land and under water and labels.
 * The archive stores shade as alpha, so normal blending is enough.
 */
export const hillshadeFeatures: MapFeature = {
  id: 'hillshade',
  order: 5,
  render: () => (
    <RasterSource
      id="hillshade"
      url={HILLSHADE_PMTILES_URL}
      tileSize={HILLSHADE_TILE_SIZE}
      minzoom={0}
      maxzoom={HILLSHADE_SOURCE_MAX_ZOOM}
    >
      <Layer
        id={ATLAS_LAYER_IDS.hillshade}
        type="raster"
        paint={{
          'raster-opacity': HILLSHADE_OPACITY,
          'raster-resampling': 'linear',
        }}
      />
    </RasterSource>
  ),
};
