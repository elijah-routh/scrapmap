import type { LocationKind } from '@/content/location-content';

const KIND_LABELS: Record<LocationKind, string> = {
  region: 'Region',
  lake: 'Lake',
  river: 'River',
  point: 'Point',
  wonder: 'Wonder',
};

export function locationKindLabel(kind: LocationKind): string {
  return KIND_LABELS[kind];
}