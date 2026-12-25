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

/**
 * Bundled transparent hillshade. Same `pmtiles://asset://` reader as the atlas.
 */
export const HILLSHADE_PMTILES_URL = 'pmtiles://asset://hillshade.pmtiles';

/** Hillshade export contains 256px tiles through this zoom. */
export const HILLSHADE_SOURCE_MAX_ZOOM = 6;

export const HILLSHADE_TILE_SIZE = 256;

/** Font stacks must match a face served by `glyphs` in the map style. */
export const MAP_LABEL_FONTS = ['Open Sans Regular', 'Arial Unicode MS Regular'];

/**
 * Prevents MapLibre from loading a hosted basemap. Atlas vectors are added as a
 * VectorSource. Glyphs remain so symbol layers can draw labels.
 */
export const OFFLINE_MAP_STYLE: StyleSpecification = {
  version: 8,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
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
