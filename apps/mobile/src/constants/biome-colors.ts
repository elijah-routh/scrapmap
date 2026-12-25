import type { ExpressionSpecification } from '@maplibre/maplibre-gl-style-spec';

/** Atlas palette keyed by RESOLVE BIOME_NUM. */
export const BIOME_FILL_COLORS: Record<number, string> = {
  1: '#3d6b45',
  2: '#6f8a45',
  3: '#4f7a58',
  4: '#5d7d4e',
  5: '#3f6a5c',
  6: '#6d8f86',
  7: '#c2b15a',
  8: '#d2c56a',
  9: '#8fb7a4',
  10: '#b7a57a',
  11: '#c5d5c8',
  12: '#c4845a',
  13: '#d2b48a',
  14: '#3f8f78',
};

export const BIOME_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['to-number', ['get', 'BIOME_NUM']],
  1,
  BIOME_FILL_COLORS[1],
  2,
  BIOME_FILL_COLORS[2],
  3,
  BIOME_FILL_COLORS[3],
  4,
  BIOME_FILL_COLORS[4],
  5,
  BIOME_FILL_COLORS[5],
  6,
  BIOME_FILL_COLORS[6],
  7,
  BIOME_FILL_COLORS[7],
  8,
  BIOME_FILL_COLORS[8],
  9,
  BIOME_FILL_COLORS[9],
  10,
  BIOME_FILL_COLORS[10],
  11,
  BIOME_FILL_COLORS[11],
  12,
  BIOME_FILL_COLORS[12],
  13,
  BIOME_FILL_COLORS[13],
  14,
  BIOME_FILL_COLORS[14],
  '#8a9a6a',
];

export const ECOREGION_FILL_COLOR: ExpressionSpecification = [
  'coalesce',
  ['get', 'COLOR'],
  '#8a9a6a',
];

/**
 * Depth is stored as a string in atlas.pmtiles, with some numeric values.
 * Match on the string form so both encodings color the same bands.
 */
export const BATHYMETRY_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['to-string', ['get', 'depth']],
  '0',
  '#8eb9d4',
  '200',
  '#6eadd0',
  '1000',
  '#4f94be',
  '2000',
  '#3f7fad',
  '3000',
  '#356d9a',
  '4000',
  '#2c5c88',
  '5000',
  '#254e76',
  '6000',
  '#1f4266',
  '7000',
  '#1a3756',
  '8000',
  '#152d48',
  '9000',
  '#11243b',
  '10000',
  '#0d1c30',
  '#8eb9d4',
];
