import type { ReactNode } from 'react';

import type { LandColorMode } from '@/constants/atlas-layers';

/** A geographic region chosen from a map label. */
export type SelectedRegion = {
  id: string;
  name: string;
};

/** Shared inputs every map feature can read while drawing. */
export type MapFeatureContext = {
  landColorMode: LandColorMode;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: SelectedRegion) => void;
};

/**
 * One drawable map concern, such as the atlas basemap or lakes and rivers.
 * The manager sorts features by `order` and asks each one for its layers.
 */
export type MapFeature = {
  id: string;
  /** Lower numbers draw first. */
  order: number;
  render: (context: MapFeatureContext) => ReactNode;
};
