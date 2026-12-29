import type { PressEventWithFeatures } from '@maplibre/maplibre-react-native';

import type { Feature } from 'geojson';
import type { NativeSyntheticEvent } from 'react-native';

import type { RegionLabelPress } from '@/components/map/features/map-feature';

function readStringProperty(
  properties: Record<string, unknown> | undefined,
  keys: readonly string[],
): string | null {
  if (!properties) {
    return null;
  }

  for (const key of keys) {
    const value = properties[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }

  return null;
}

function isOceanBasemapFeature(
  properties: Record<string, unknown> | undefined,
): boolean {
  return properties != null && properties.depth != null;
}

/** MapLibre RN press events omit `feature.layer`; identify ecoregions by PMTiles attrs. */
function isEcoregionBasemapFeature(
  properties: Record<string, unknown> | undefined,
): boolean {
  if (!properties || isOceanBasemapFeature(properties)) {
    return false;
  }

  if (
    readStringProperty(properties, [
      'ECO_NAME',
      'eco_name',
      'Ecoregion',
      'ECOREGION',
    ])
  ) {
    return true;
  }

  return properties.COLOR != null || properties.BIOME_NUM != null;
}

function ecoregionFeatureAtPress(features: Feature[] | undefined): Feature | null {
  if (!features?.length) {
    return null;
  }

  for (const candidate of features) {
    const properties = candidate.properties as Record<string, unknown> | undefined;
    if (isEcoregionBasemapFeature(properties)) {
      return candidate;
    }
  }

  return null;
}

const ECOREGION_ID_KEYS = ['ECO_ID', 'eco_id', 'OBJECTID', 'id'] as const;
const ECOREGION_NAME_KEYS = [
  'ECO_NAME',
  'eco_name',
  'Ecoregion',
  'ECOREGION',
  'name',
] as const;

function ecoregionIdentity(
  properties: Record<string, unknown> | undefined,
  feature: Feature,
  fallbackName: string,
): { geometryId: string; vectorMatchProperty: string } {
  for (const key of ECOREGION_ID_KEYS) {
    const value = readStringProperty(properties, [key]);
    if (value) {
      return { geometryId: value, vectorMatchProperty: key };
    }
  }

  for (const key of ECOREGION_NAME_KEYS) {
    const value = readStringProperty(properties, [key]);
    if (value) {
      return { geometryId: value, vectorMatchProperty: key };
    }
  }

  if (feature.id != null) {
    return {
      geometryId: String(feature.id),
      vectorMatchProperty: 'id',
    };
  }

  return { geometryId: fallbackName, vectorMatchProperty: 'ECO_NAME' };
}

/** Ecoregion basemap fill tap (Ecoregions basemap chip, no label chips). */
export function ecoregionPressFromFillEvent(
  event: NativeSyntheticEvent<PressEventWithFeatures>,
): RegionLabelPress | null {
  const feature = ecoregionFeatureAtPress(event.nativeEvent.features);
  if (!feature) {
    return null;
  }

  const properties = feature.properties as Record<string, unknown> | undefined;
  const name =
    readStringProperty(properties, [...ECOREGION_NAME_KEYS]) ?? 'Ecoregion';
  const { geometryId, vectorMatchProperty } = ecoregionIdentity(
    properties,
    feature,
    name,
  );

  return {
    geometryId,
    name,
    adminLevel: 'ecoregion',
    vectorMatchProperty,
  };
}