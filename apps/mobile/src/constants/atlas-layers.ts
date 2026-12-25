/** Vector source id for the bundled atlas archive. */
export const ATLAS_SOURCE_ID = 'atlas';

/** Source-layer names as stored in atlas.pmtiles. */
export const ATLAS_SOURCE_LAYERS = {
  ocean: 'ne_50m_ocean',
  land: 'ne_50m_land',
  bathymetry: 'Bathymetry',
  ecoregions: 'ecoregions',
} as const;

export const ATLAS_LAYER_IDS = {
  ocean: 'atlas-ocean',
  bathymetry: 'atlas-bathymetry',
  land: 'atlas-land',
  ecoregions: 'atlas-ecoregions',
} as const;

export type LandColorMode = 'biomes' | 'ecoregions' | 'land';
