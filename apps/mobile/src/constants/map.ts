import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';

/** Roughly the whole world, centered on the equator. */
export const WORLD_VIEW = {
  center: [0, 0] as [number, number],
  zoom: 2,
};

export const WORLD_MIN_ZOOM = 0;

/**
 * Camera may zoom past the archive. Vector tiles stay sharp while
 * MapLibre enlarges the zoom-6 geometry.
 */
export const WORLD_MAX_ZOOM = 9;

/**
 * Bundled archive. `pmtiles://` selects the PMTiles reader; `asset://` reads
 * the file from the native app bundle.
 */
export const ATLAS_PMTILES_URL = 'pmtiles://asset://atlas.pmtiles';

/** QGIS export contains tiles through this zoom. */
export const ATLAS_SOURCE_MAX_ZOOM = 6;

/** Prevents MapLibre from loading a hosted basemap. Atlas vectors are added as a VectorSource. */
export const OFFLINE_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#8eb9d4',
      },
    },
  ],
};
