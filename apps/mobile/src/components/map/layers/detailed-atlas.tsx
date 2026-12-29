import { MapFeatureManager } from '@/components/map/features/map-feature-manager';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { MapFilterMode } from '@/constants/atlas-layers';

type DetailedAtlasProps = {
  mapFilterMode: MapFilterMode;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

/** Draws the registered atlas and overlay features. */
export function DetailedAtlas({
  mapFilterMode,
  selectedRegion,
  onSelectRegion,
}: DetailedAtlasProps) {
  return (
    <MapFeatureManager
      context={{ mapFilterMode, selectedRegion, onSelectRegion }}
    />
  );
}
