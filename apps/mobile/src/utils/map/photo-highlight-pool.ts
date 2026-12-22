import type { FeatureCollection } from 'geojson';

import {
  focusedWonderZoomRange,
  LABEL_ZOOM,
} from '@/constants/map-label-tiers';
import { pointPhotoSource } from '@/data/point-content';
import { regionPhotoSource } from '@/data/region-content';
import { wonderPhotoSource } from '@/data/wonder-content';
import { destinationKey, type MapSelection } from '@/types/map-selection';
import type { UserPin } from '@/types/user-pin';

import {
  zoomWindowReachesCurrentOrHigher,
  type PhotoHighlight,
  type PhotoSource,
} from '@/utils/map/photo-highlights';
import {
  generateVisibleRegionLabels,
  isPointVisible,
  type MapBounds,
  type RegionLabelData,
} from '@/utils/map/region-label-placement';

const geographyPoints =
  require('@/assets/GeoJSON/Physical/50m-physical-points_labels.json') as FeatureCollection;

const wonderPoints =
  require('@/assets/GeoJSON/Wonders/map_wonders_336.json') as FeatureCollection;

export type PhotoHighlightPoolOptions = {
  bounds: MapBounds;
  zoom: number;
  regionCandidates: RegionLabelData[];
  pins: UserPin[];
  showRegions: boolean;
  showPoints: boolean;
  showWonders: boolean;
  showPins: boolean;
  /** Wonders are the only labels, so they can appear further zoomed out. */
  wondersOnly: boolean;
};

function highlight(
  selection: MapSelection,
  photo: PhotoSource,
): PhotoHighlight {
  return {
    key: destinationKey(selection),
    photo,
    selection,
  };
}

function collectRegions(
  regionCandidates: RegionLabelData[],
  bounds: MapBounds,
  zoom: number,
): PhotoHighlight[] {
  const highlights: PhotoHighlight[] = [];
  const features = generateVisibleRegionLabels(regionCandidates, bounds).features;

  for (const feature of features) {
    const props = feature.properties ?? {};
    const minZoom = typeof props.labelMinZoom === 'number' ? props.labelMinZoom : 0;
    const maxZoom =
      typeof props.labelMaxZoom === 'number' ? props.labelMaxZoom : LABEL_ZOOM.MAP_MAX;

    if (!zoomWindowReachesCurrentOrHigher(minZoom, maxZoom, zoom)) {
      continue;
    }

    const id = props.id ?? feature.id;
    const name = props.displayName;

    if (
      (typeof id !== 'number' && typeof id !== 'string') ||
      typeof name !== 'string' ||
      !name.trim()
    ) {
      continue;
    }

    const photo = regionPhotoSource(id);

    if (!photo) {
      continue;
    }

    highlights.push(
      highlight(
        {
          type: 'region',
          id,
          name,
          center: feature.geometry.coordinates as [number, number],
        },
        photo,
      ),
    );
  }

  return highlights;
}

function collectPoints(bounds: MapBounds, zoom: number): PhotoHighlight[] {
  const range = LABEL_ZOOM.point;

  if (!zoomWindowReachesCurrentOrHigher(range.min, range.max, zoom)) {
    return [];
  }

  const highlights: PhotoHighlight[] = [];

  for (const feature of geographyPoints.features) {
    if (feature.geometry?.type !== 'Point') {
      continue;
    }

    const name = feature.properties?.name;

    if (typeof name !== 'string' || !name.trim()) {
      continue;
    }

    const coordinates = feature.geometry.coordinates as [number, number];

    if (!isPointVisible(coordinates, bounds)) {
      continue;
    }

    const photo = pointPhotoSource(name);

    if (!photo) {
      continue;
    }

    highlights.push(
      highlight(
        {
          type: 'point',
          name,
          center: coordinates,
        },
        photo,
      ),
    );
  }

  return highlights;
}

function collectWonders(
  bounds: MapBounds,
  zoom: number,
  wondersOnly: boolean,
): PhotoHighlight[] {
  const highlights: PhotoHighlight[] = [];

  for (const feature of wonderPoints.features) {
    if (feature.geometry?.type !== 'Point') {
      continue;
    }

    const name = feature.properties?.name;
    const wonderId = feature.properties?.id ?? feature.id;

    if (typeof name !== 'string' || !name.trim() || typeof wonderId !== 'string') {
      continue;
    }

    const range = wondersOnly
      ? focusedWonderZoomRange(feature.properties?.priority)
      : LABEL_ZOOM.wonder;

    if (!zoomWindowReachesCurrentOrHigher(range.min, range.max, zoom)) {
      continue;
    }

    const coordinates = feature.geometry.coordinates as [number, number];

    if (!isPointVisible(coordinates, bounds)) {
      continue;
    }

    const photo = wonderPhotoSource(wonderId);

    if (!photo) {
      continue;
    }

    highlights.push(
      highlight(
        {
          type: 'wonder',
          id: wonderId,
          name,
          center: coordinates,
        },
        photo,
      ),
    );
  }

  return highlights;
}

/** Pins have no label zoom window, so a photo stays eligible at every zoom. */
function collectPins(pins: UserPin[], bounds: MapBounds): PhotoHighlight[] {
  const highlights: PhotoHighlight[] = [];

  for (const pin of pins) {
    if (!pin.photoUri) {
      continue;
    }

    const center: [number, number] = [pin.longitude, pin.latitude];

    if (!isPointVisible(center, bounds)) {
      continue;
    }

    highlights.push(
      highlight(
        {
          type: 'pin',
          id: pin.id,
          name: pin.name,
          description: pin.description,
          photoUri: pin.photoUri,
          center,
        },
        { uri: pin.photoUri },
      ),
    );
  }

  return highlights;
}

export function collectPhotoHighlightPool(
  options: PhotoHighlightPoolOptions,
): PhotoHighlight[] {
  const highlights: PhotoHighlight[] = [];

  if (options.showRegions) {
    highlights.push(
      ...collectRegions(options.regionCandidates, options.bounds, options.zoom),
    );
  }

  if (options.showPoints) {
    highlights.push(...collectPoints(options.bounds, options.zoom));
  }

  if (options.showWonders) {
    highlights.push(
      ...collectWonders(options.bounds, options.zoom, options.wondersOnly),
    );
  }

  if (options.showPins) {
    highlights.push(...collectPins(options.pins, options.bounds));
  }

  return highlights;
}
