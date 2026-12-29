import type { ReactNode } from 'react';

import type { MapViewSettings } from '@/components/map/map-layer-settings';

export type AdminLabelLevel =
  | 'country'
  | 'subunit'
  | 'region'
  | 'lake'
  | 'river'
  | 'ecoregion'
  | 'wonder';

/** A map label press, identified by the source geometry ID. */
export type RegionLabelPress = {
  geometryId: string;
  name: string;
  adminLevel: AdminLabelLevel;
  /** Atlas vector-tile property matched by {@link geometryId} (ecoregion highlight). */
  vectorMatchProperty?: string;
};

/** A geographic region chosen in the UI, identified by ScrapMap content ID. */
export type SelectedRegion = {
  locationId: string;
  geometryId: string;
  name: string;
  adminLevel: AdminLabelLevel;
  vectorMatchProperty?: string;
};

/** Shared inputs every map feature can read while drawing. */
export type MapFeatureContext = {
  mapView: MapViewSettings;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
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
