import type { PressEventWithFeatures } from '@maplibre/maplibre-react-native';

import type { FeatureCollection } from 'geojson';
import type { NativeSyntheticEvent } from 'react-native';

import type { RegionLabelPress } from '@/components/map/features/map-feature';

const countryLabels =
  require('@/assets/GeoJSON/Cultural/50m_countries_labels.json') as FeatureCollection;

const countryNameByNeId = new Map<string, string>();

for (const feature of countryLabels.features ?? []) {
  const neId = feature.properties?.ne_id;
  const name = feature.properties?.name;

  if (neId != null && typeof name === 'string' && name.trim()) {
    countryNameByNeId.set(String(neId), name.trim());
  }
}

function countryPress(
  geometryId: string,
  name: string,
): RegionLabelPress {
  return {
    geometryId,
    name: name || countryNameByNeId.get(geometryId) || geometryId,
    adminLevel: 'country',
  };
}

/** Country name label tap (Countries label chip on). */
export function countryPressFromLabelEvent(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = event.nativeEvent.features?.[0];
  const name = feature?.properties?.name;
  const geometryId = feature?.properties?.ne_id ?? feature?.id;

  if (geometryId == null) {
    return null;
  }

  if (typeof name !== 'string' || !name.trim()) {
    return countryPress(String(geometryId), '');
  }

  return countryPress(String(geometryId), name.trim());
}

/** Country basemap fill tap (Countries basemap chip, no label chips). */
export function countryPressFromFillEvent(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = event.nativeEvent.features?.[0];
  const geometryId = feature?.properties?.ne_id ?? feature?.id;

  if (geometryId == null) {
    return null;
  }

  return countryPress(String(geometryId), '');
}