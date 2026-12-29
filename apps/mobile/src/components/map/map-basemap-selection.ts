import type { MapViewSettings } from '@/components/map/map-layer-settings';

/** Basemap polygons are tappable only when every label chip is off. */
export function allowsBasemapPolygonSelection(
  mapView: MapViewSettings,
): boolean {
  return mapView.activeLabel === 'none';
}