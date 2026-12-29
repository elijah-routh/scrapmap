import type { FeatureCollection } from 'geojson';

import { subunitPlaceId } from '@/content/browse-categories';

const subunitLabels =
  require('@/assets/GeoJSON/Cultural/50m_subunits_labels.json') as FeatureCollection;

export type SubunitBrowseItem = {
  placeId: string;
  name: string;
  neId: number;
};

let cachedSubunits: SubunitBrowseItem[] | null = null;

function loadSubunitBrowseItems(): SubunitBrowseItem[] {
  if (cachedSubunits) {
    return cachedSubunits;
  }

  const items: SubunitBrowseItem[] = [];

  for (const feature of subunitLabels.features) {
    const name = feature.properties?.name;
    const neId = feature.properties?.ne_id;
    if (typeof name !== 'string' || typeof neId !== 'number') {
      continue;
    }

    items.push({
      placeId: subunitPlaceId(neId),
      name,
      neId,
    });
  }

  items.sort((left, right) => left.name.localeCompare(right.name));
  cachedSubunits = items;
  return items;
}

export function listSubunitsForBrowse(): SubunitBrowseItem[] {
  return loadSubunitBrowseItems();
}

export function getSubunitBrowseItem(
  placeId: string,
): SubunitBrowseItem | null {
  if (!placeId.startsWith('subunit:')) {
    return null;
  }

  const neId = Number(placeId.slice('subunit:'.length));
  if (!Number.isFinite(neId)) {
    return null;
  }

  return (
    loadSubunitBrowseItems().find((item) => item.neId === neId) ?? null
  );
}

export function subunitBrowseCount(): number {
  return loadSubunitBrowseItems().length;
}