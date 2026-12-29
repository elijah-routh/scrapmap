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
  countryFill: 'atlas-country-fill',
  ecoregions: 'atlas-ecoregions',
  ecoregionOutlineFill: 'atlas-ecoregion-outline-fill',
  ecoregionOutline: 'atlas-ecoregion-outline',
  hillshade: 'atlas-hillshade',
  lakes: 'atlas-lakes',
  rivers: 'atlas-rivers',
  regionLabels: 'atlas-region-labels',
  lakeLabels: 'atlas-lake-labels',
  riverLabels: 'atlas-river-labels',
  regionOutlineFill: 'atlas-region-outline-fill',
  regionOutline: 'atlas-region-outline',
  countryLabels: 'atlas-country-labels',
  countryOutlineFill: 'atlas-country-outline-fill',
  countryOutline: 'atlas-country-outline',
  subunitBorders: 'atlas-subunit-borders',
  subunitOutlineFill: 'atlas-subunit-outline-fill',
  subunitOutline: 'atlas-subunit-outline',
  subunitLabels: 'atlas-subunit-labels',
  wonderMarkers: 'atlas-wonder-markers',
  wonderLabels: 'atlas-wonder-labels',
} as const;

/** Country names fade out above this zoom; subunit names start appearing at this zoom. */
export const COUNTRY_SUBUNIT_LABEL_ZOOM_SPLIT = 4;

/**
 * Map zoom before lake/river labels may appear (Geography chip).
 * Smaller NE `min_zoom` values still appear first; larger ones add +0.5 zoom steps.
 */
export const WATER_LAKE_LABEL_BASE_ZOOM = 4;

/** Rivers are denser; labels start slightly later than lakes. */
export const WATER_RIVER_LABEL_BASE_ZOOM = 3;

