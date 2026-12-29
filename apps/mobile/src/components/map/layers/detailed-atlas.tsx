import { MapFeatureManager } from '@/components/map/features/map-feature-manager';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { LandColorMode } from '@/constants/atlas-layers';

type DetailedAtlasProps = {
  landColorMode: LandColorMode;
  showCountries?: boolean;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

/** Draws the registered atlas and overlay features. */
export function DetailedAtlas({
  landColorMode,
  showCountries,
  selectedRegion,
  onSelectRegion,
}: DetailedAtlasProps) {
  return (
    <MapFeatureManager
      context={{ landColorMode, showCountries, selectedRegion, onSelectRegion }}
    />
  );
}
