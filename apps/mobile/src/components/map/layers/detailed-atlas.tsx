import { MapFeatureManager } from '@/components/map/features/map-feature-manager';
import type {
  RegionLabelPress,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import type { MapViewSettings } from '@/components/map/map-layer-settings';

type DetailedAtlasProps = {
  mapView: MapViewSettings;
  selectedRegion?: SelectedRegion | null;
  onSelectRegion?: (region: RegionLabelPress) => void;
};

/** Draws the registered atlas and overlay features. */
export function DetailedAtlas({
  mapView,
  selectedRegion,
  onSelectRegion,
}: DetailedAtlasProps) {
  return (
    <MapFeatureManager
      context={{ mapView, selectedRegion, onSelectRegion }}
    />
  );
}
