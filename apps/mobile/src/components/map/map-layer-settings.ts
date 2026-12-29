export type SelectableLandFill = 'biomes' | 'ecoregions' | 'countries';

export type LandFillMode = SelectableLandFill | 'none';

export type MapLabelLayer = 'geography' | 'countries' | 'wonders';

export type MapLabelMode = MapLabelLayer | 'none';

export type MapViewSettings = {
  landFill: LandFillMode;
  activeLabel: MapLabelMode;
};

export const DEFAULT_MAP_VIEW_SETTINGS: MapViewSettings = {
  landFill: 'biomes',
  activeLabel: 'geography',
};

export const BASEMAP_CHIP_OPTIONS: { id: SelectableLandFill; label: string }[] = [
  { id: 'biomes', label: 'Biomes' },
  { id: 'ecoregions', label: 'Ecoregions' },
  { id: 'countries', label: 'Countries' },
];

export const LABEL_CHIP_OPTIONS: { id: MapLabelLayer; label: string }[] = [
  { id: 'geography', label: 'Geography' },
  { id: 'countries', label: 'Countries' },
  { id: 'wonders', label: 'Wonders' },
];

export function toggleLandFillChip(
  current: LandFillMode,
  chip: SelectableLandFill,
): LandFillMode {
  return current === chip ? 'none' : chip;
}

export function toggleLabelChip(
  current: MapLabelMode,
  chip: MapLabelLayer,
): MapLabelMode {
  return current === chip ? 'none' : chip;
}

export function isBasemapChipSelected(
  landFill: LandFillMode,
  chip: SelectableLandFill,
): boolean {
  return landFill === chip;
}

export function isLabelChipSelected(
  activeLabel: MapLabelMode,
  chip: MapLabelLayer,
): boolean {
  return activeLabel === chip;
}