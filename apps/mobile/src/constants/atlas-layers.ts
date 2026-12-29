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
  hillshade: 'atlas-hillshade',
  lakes: 'atlas-lakes',
  rivers: 'atlas-rivers',
  regionLabels: 'atlas-region-labels',
  regionOutlineFill: 'atlas-region-outline-fill',
  regionOutline: 'atlas-region-outline',
  countryLabels: 'atlas-country-labels',
  countryOutlineFill: 'atlas-country-outline-fill',
  countryOutline: 'atlas-country-outline',
  subunitBorders: 'atlas-subunit-borders',
  subunitOutlineFill: 'atlas-subunit-outline-fill',
  subunitOutline: 'atlas-subunit-outline',
  subunitLabels: 'atlas-subunit-labels',
} as const;

/** Country names fade out above this zoom; subunit names start appearing at this zoom. */
export const COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT = 4;

export type LandColorMode = 'biomes' | 'ecoregions' | 'land';

/** Top-level map filter chips in the filter bar. */
export type MapFilterMode = LandColorMode | 'countries';

export function landColorModeFromFilter(
  filter: MapFilterMode,
): LandColorMode {
  return filter === 'countries' ? 'land' : filter;
}

export function isCountriesFilter(filter: MapFilterMode): boolean {
  return filter === 'countries';
}
