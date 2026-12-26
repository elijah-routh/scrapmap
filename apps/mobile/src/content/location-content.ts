/** Geographic kinds that can carry ScrapMap location content. */
export type LocationKind =
  | 'region'
  | 'lake'
  | 'river'
  | 'point'
  | 'wonder';

/** Publication state for a location record. */
export type LocationStatus = 'draft' | 'published' | 'retired';

/** External identity used to match a location across imports. */
export type LocationSource = {
  name: string;
  id: string;
};

/** Authored content for one clickable or mappable place. */
export type LocationContent = {
  id: string;
  kind: LocationKind;
  name: string;
  summary: string;
  description: string;
  photo: string | null;
  status: LocationStatus;
  sources: LocationSource[];
};

/** On-disk catalog keyed by permanent ScrapMap location ID. */
export type LocationCatalog = {
  version: 1;
  locations: Record<string, LocationContent>;
};

export const NATURAL_EARTH_SOURCE = 'naturalearth';
export const WONDER_SOURCE = 'scrapmap-wonder';
