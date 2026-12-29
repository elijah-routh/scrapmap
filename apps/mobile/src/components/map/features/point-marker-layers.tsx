import { Layer } from '@maplibre/maplibre-react-native';

import type { FilterSpecification } from '@maplibre/maplibre-gl-style-spec';

type PointMarkerDotLayerProps = {
  layerId: string;
  color: string;
  filter?: FilterSpecification;
  minzoom?: number;
  maxzoom?: number;
};

/**
 * Per-feature zoom property: show the dot while map zoom is below this value.
 * Pair with {@link pointMarkerLabelZoomFilter} on a symbol layer.
 */
export function pointMarkerDotZoomFilter(
  featureZoomProperty = 'minZoom',
): FilterSpecification {
  return [
    '>',
    ['coalesce', ['to-number', ['get', featureZoomProperty]], 0],
    ['zoom'],
  ];
}

/** Show labels once map zoom reaches each feature's visibility threshold. */
export function pointMarkerLabelZoomFilter(
  featureZoomProperty = 'minZoom',
): FilterSpecification {
  return [
    '<=',
    ['coalesce', ['to-number', ['get', featureZoomProperty]], 0],
    ['zoom'],
  ];
}

/** MapLibre circle layer for low-zoom point markers. */
export function PointMarkerDotLayer({
  layerId,
  color,
  filter,
  minzoom,
  maxzoom,
}: PointMarkerDotLayerProps) {
  return (
    <Layer
      id={layerId}
      type="circle"
      filter={filter}
      minzoom={minzoom}
      maxzoom={maxzoom}
      paint={{
        'circle-color': color,
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          0,
          2.5,
          4,
          4,
          8,
          5.5,
        ],
        'circle-stroke-width': 1,
        'circle-stroke-color': '#ffffff',
        'circle-opacity': 0.92,
      }}
    />
  );
}