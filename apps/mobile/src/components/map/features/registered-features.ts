import { atlasBasemapFeature } from '@/components/map/features/atlas-basemap';
import { bathymetryFeatures } from '@/components/map/features/bathymetry-features';
import { culturalCountryFeatures } from '@/components/map/features/cultural-country-features';
import { culturalSubunitFeatures } from '@/components/map/features/cultural-subunit-features';
import { geoRegionFeatures } from '@/components/map/features/geo-region-features';
import { hillshadeFeatures } from '@/components/map/features/hillshade-features';
import type { MapFeature } from '@/components/map/features/map-feature';
import { waterFeatures } from '@/components/map/features/water-features';

/** Features drawn on the atlas, in any order. The manager sorts by `order`. */
export const REGISTERED_MAP_FEATURES: readonly MapFeature[] = [
  atlasBasemapFeature,
  bathymetryFeatures,
  hillshadeFeatures,
  waterFeatures,
  culturalCountryFeatures,
  culturalSubunitFeatures,
  geoRegionFeatures,
];
