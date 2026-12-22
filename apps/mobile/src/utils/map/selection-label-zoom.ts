import type { FeatureCollection } from 'geojson';

import {
  classifyRegionLabelKind,
  focusedWonderZoomRange,
  LABEL_ZOOM,
  regionZoomRangeForKind,
} from '@/constants/map-label-tiers';
import type { MapSelection } from '@/types/map-selection';
import type { RegionLabelData } from '@/utils/map/region-label-placement';

const wonderPoints =
  require('@/assets/GeoJSON/Wonders/map_wonders_336.json') as FeatureCollection;

const wonderPriorityById = new Map<string, unknown>();

for (const feature of wonderPoints.features) {
  const id = feature.properties?.id ?? feature.id;

  if (typeof id === 'string') {
    wonderPriorityById.set(id, feature.properties?.priority);
  }
}

export type LabelZoomRange = {
  min: number;
  max: number;
};

/**
 * Zoom window in which this place's map label is drawn.
 * Pins have no label.
 */
export function labelZoomRangeForSelection(
  selection: MapSelection,
  options: {
    wondersOnly: boolean;
    regionCandidates: RegionLabelData[];
  },
): LabelZoomRange | null {
  switch (selection.type) {
    case 'pin':
      return null;
    case 'point':
      return LABEL_ZOOM.point;
    case 'wonder': {
      const priority = wonderPriorityById.get(selection.id);

      return options.wondersOnly
        ? focusedWonderZoomRange(priority)
        : LABEL_ZOOM.wonder;
    }
    case 'region': {
      const region = options.regionCandidates.find(
        (candidate) => String(candidate.id) === String(selection.id),
      );

      if (!region) {
        return null;
      }

      return regionZoomRangeForKind(
        classifyRegionLabelKind(region.featureClass, region.scalerank),
      );
    }
  }
}
