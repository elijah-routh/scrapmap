import type { ExpressionSpecification } from '@maplibre/maplibre-gl-style-spec';

/**
 * Natural Earth admin-0 mapcolor13 palette (ColorBrewer qualitative).
 * `mapcolor` on country border features is sourced from MAPCOLOR13.
 */
export const MAPCOLOR13_FILL_COLORS: Record<number, string> = {
  1: '#8dd3c7',
  2: '#ffffb3',
  3: '#bebada',
  4: '#fb8072',
  5: '#80b1d3',
  6: '#fdb462',
  7: '#b3de69',
  8: '#fccde5',
  9: '#d9d9d9',
  10: '#bc80bd',
  11: '#ccebc5',
  12: '#ffed6f',
  13: '#a6cee3',
};

export const COUNTRY_MAPCOLOR_FILL: ExpressionSpecification = [
  'match',
  ['to-number', ['coalesce', ['get', 'mapcolor'], 9]],
  1,
  MAPCOLOR13_FILL_COLORS[1],
  2,
  MAPCOLOR13_FILL_COLORS[2],
  3,
  MAPCOLOR13_FILL_COLORS[3],
  4,
  MAPCOLOR13_FILL_COLORS[4],
  5,
  MAPCOLOR13_FILL_COLORS[5],
  6,
  MAPCOLOR13_FILL_COLORS[6],
  7,
  MAPCOLOR13_FILL_COLORS[7],
  8,
  MAPCOLOR13_FILL_COLORS[8],
  9,
  MAPCOLOR13_FILL_COLORS[9],
  10,
  MAPCOLOR13_FILL_COLORS[10],
  11,
  MAPCOLOR13_FILL_COLORS[11],
  12,
  MAPCOLOR13_FILL_COLORS[12],
  13,
  MAPCOLOR13_FILL_COLORS[13],
  MAPCOLOR13_FILL_COLORS[9],
];