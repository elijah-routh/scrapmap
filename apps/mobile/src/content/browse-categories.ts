import type { LocationKind } from '@/content/location-content';

export type BrowseCategoryId = 'all' | 'geography' | 'wonders' | 'countries';

export type BrowseCategory = {
  id: BrowseCategoryId;
  title: string;
  description: string;
};

export const BROWSE_CATEGORIES: BrowseCategory[] = [
  {
    id: 'all',
    title: 'Everything',
    description: 'All published places in ScrapMap',
  },
  {
    id: 'geography',
    title: 'Geography',
    description: 'Regions, lakes, and rivers',
  },
  {
    id: 'wonders',
    title: 'Wonders',
    description: 'Natural and cultural wonders',
  },
  {
    id: 'countries',
    title: 'Countries',
    description: 'Country and territory names (subunits)',
  },
];

export const GEOGRAPHY_LOCATION_KINDS: LocationKind[] = [
  'region',
  'lake',
  'river',
];

export const SUBUNIT_PLACEHOLDER_DESCRIPTION =
  'Country content is coming soon. This entry is shown from map subunit data for now.';

/** Route id prefix for subunit list/detail rows (not in SQLite). */
export const SUBUNIT_PLACE_ID_PREFIX = 'subunit:';

export function isSubunitPlaceId(placeId: string): boolean {
  return placeId.startsWith(SUBUNIT_PLACE_ID_PREFIX);
}

export function subunitPlaceId(neId: number | string): string {
  return `${SUBUNIT_PLACE_ID_PREFIX}${neId}`;
}

export function browseCategoryTitle(id: BrowseCategoryId): string {
  return BROWSE_CATEGORIES.find((category) => category.id === id)?.title ?? id;
}