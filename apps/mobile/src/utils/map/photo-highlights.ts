import type { ImageSource } from 'expo-image';

import { LABEL_ZOOM } from '@/constants/map-label-tiers';
import type { MapSelection } from '@/types/map-selection';

export const PHOTO_HIGHLIGHT_MIN = 1;
export const PHOTO_HIGHLIGHT_MAX = 3;

/** A few seconds, jittered, between one photo leaving and another arriving. */
export const PHOTO_SWAP_DELAY_MS = {
  min: 2500,
  max: 6000,
} as const;

export type PhotoSource = ImageSource | number;

export type PhotoHighlight = {
  key: string;
  photo: PhotoSource;
  selection: MapSelection;
};

/**
 * True when a label's zoom window overlaps the current zoom through the map max.
 * Places that only appear once you zoom in stay eligible. Places you have already
 * zoomed past do not.
 */
export function zoomWindowReachesCurrentOrHigher(
  minZoom: number,
  maxZoom: number,
  currentZoom: number,
  mapMaxZoom: number = LABEL_ZOOM.MAP_MAX,
): boolean {
  return maxZoom >= currentZoom && minZoom <= mapMaxZoom;
}

export function randomSwapDelayMs(random: () => number = Math.random): number {
  const span = PHOTO_SWAP_DELAY_MS.max - PHOTO_SWAP_DELAY_MS.min;
  return PHOTO_SWAP_DELAY_MS.min + random() * span;
}

function randomInt(
  min: number,
  max: number,
  random: () => number,
): number {
  return min + Math.floor(random() * (max - min + 1));
}

function pickOne<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function pickRandomSubset<T>(
  items: T[],
  count: number,
  random: () => number,
): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = copy[index];
    copy[index] = copy[swapIndex];
    copy[swapIndex] = current;
  }

  return copy.slice(0, count);
}

export function initialPhotoHighlights(
  pool: PhotoHighlight[],
  random: () => number = Math.random,
): PhotoHighlight[] {
  if (pool.length === 0) {
    return [];
  }

  const count = randomInt(
    PHOTO_HIGHLIGHT_MIN,
    Math.min(PHOTO_HIGHLIGHT_MAX, pool.length),
    random,
  );

  return pickRandomSubset(pool, count, random);
}

/** Keep highlights that are still eligible, using the latest pool objects. */
export function refreshPhotoHighlights(
  shown: PhotoHighlight[],
  pool: PhotoHighlight[],
): PhotoHighlight[] {
  const byKey = new Map(pool.map((item) => [item.key, item]));

  return shown.flatMap((item) => {
    const next = byKey.get(item.key);
    return next ? [next] : [];
  });
}

/**
 * Drop photos that left the view. When none remain and the pool is non-empty,
 * draw a fresh random set of one to three.
 */
export function photoHighlightsForPool(
  shown: PhotoHighlight[],
  pool: PhotoHighlight[],
  random: () => number = Math.random,
): PhotoHighlight[] {
  if (pool.length === 0) {
    return [];
  }

  const kept = refreshPhotoHighlights(shown, pool);

  if (kept.length === 0) {
    return initialPhotoHighlights(pool, random);
  }

  if (kept.length > PHOTO_HIGHLIGHT_MAX) {
    return pickRandomSubset(kept, PHOTO_HIGHLIGHT_MAX, random);
  }

  return kept;
}

/**
 * One visible photo leaves and another takes its place, or the count steps
 * between 1 and 3. With a single eligible photo, the set stays as it is.
 */
export function swapPhotoHighlights(
  shown: PhotoHighlight[],
  pool: PhotoHighlight[],
  random: () => number = Math.random,
): PhotoHighlight[] {
  if (pool.length === 0) {
    return [];
  }

  const current = refreshPhotoHighlights(shown, pool);

  if (current.length === 0) {
    return initialPhotoHighlights(pool, random);
  }

  const maxCount = Math.min(PHOTO_HIGHLIGHT_MAX, pool.length);
  const shownKeys = new Set(current.map((item) => item.key));
  const hidden = pool.filter((item) => !shownKeys.has(item.key));
  const actions: Array<'swap' | 'up' | 'down'> = [];

  if (hidden.length > 0) {
    actions.push('swap');
  }

  if (hidden.length > 0 && current.length < maxCount) {
    actions.push('up');
  }

  if (current.length > PHOTO_HIGHLIGHT_MIN) {
    actions.push('down');
  }

  if (actions.length === 0) {
    return current;
  }

  const action = pickOne(actions, random);

  if (action === 'down') {
    const index = Math.floor(random() * current.length);
    return current.filter((_, itemIndex) => itemIndex !== index);
  }

  if (action === 'up') {
    return [...current, pickOne(hidden, random)];
  }

  const index = Math.floor(random() * current.length);
  const replacement = pickOne(hidden, random);

  return current.map((item, itemIndex) =>
    itemIndex === index ? replacement : item,
  );
}
