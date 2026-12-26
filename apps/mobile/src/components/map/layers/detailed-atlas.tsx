import { MapFeatureManager } from '@/components/map/features/map-feature-manager';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { LandColorMode } from '@/constants/atlas-layers';

type DetailedAtlasProps = {
  landColorMode: LandColorMode;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

/** Draws the registered atlas and overlay features. */
export function DetailedAtlas({
  landColorMode,
  selectedRegion,
  onSelectRegion,
}: DetailedAtlasProps) {
  return (
    <MapFeatureManager
      context={{ landColorMode, selectedRegion, onSelectRegion }}
    />
  );
}
