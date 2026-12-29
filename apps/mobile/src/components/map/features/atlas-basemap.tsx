import { Layer, VectorSource } from '@maplibre/maplibre-react-native';

import { ecoregionPressFromFillEvent } from '@/components/map/features/ecoregion-map-press';
import type { MapFeature } from '@/components/map/features/map-feature';
import { allowsBasemapPolygonSelection } from '@/components/map/map-basemap-selection';
import {
  ATLAS_LAYER_IDS,
  ATLAS_SOURCE_ID,
  ATLAS_SOURCE_LAYERS,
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
  render: ({ mapView, onSelectRegion }) => {
    const { landFill } = mapView;
    const showThematicFill =
      landFill === 'biomes' || landFill === 'ecoregions';
    const ecoregionPressable =
      landFill === 'ecoregions' && allowsBasemapPolygonSelection(mapView);

    return (
    <VectorSource
      id={ATLAS_SOURCE_ID}
      url={ATLAS_PMTILES_URL}
      minzoom={0}
      maxzoom={ATLAS_SOURCE_MAX_ZOOM}
      hitbox={
        ecoregionPressable ? { top: 12, right: 12, bottom: 12, left: 12 } : undefined
      }
      onPress={
        ecoregionPressable
          ? (event) => {
              const region = ecoregionPressFromFillEvent(event);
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
          visibility: showThematicFill ? 'visible' : 'none',
        }}
        paint={{
          'fill-color':
            landFill === 'biomes'
              ? BIOME_FILL_COLOR
              : ECOREGION_FILL_COLOR,
          'fill-opacity': 0.92,
        }}
      />
    </VectorSource>
    );
  },
};
