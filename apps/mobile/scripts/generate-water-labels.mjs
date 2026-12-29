import fs from 'node:fs';
import path from 'node:path';

import { length } from '@turf/length';
import { pointOnFeature } from '@turf/point-on-feature';

// Run from apps/mobile:
//   node scripts/generate-water-labels.mjs

const LAKES_PATH = path.resolve('assets/GeoJSON/Physical/lakes.json');
const RIVERS_PATH = path.resolve('assets/GeoJSON/Physical/rivers.json');
const OUTPUT_PATH = path.resolve('assets/GeoJSON/Physical/water-labels.json');

const lakes = JSON.parse(fs.readFileSync(LAKES_PATH, 'utf8'));
const rivers = JSON.parse(fs.readFileSync(RIVERS_PATH, 'utf8'));

/** @type {object[]} */
const labelFeatures = [];

for (const feature of lakes.features ?? []) {
  const properties = feature.properties ?? {};
  const name = properties.name;
  const geometry = feature.geometry;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    !geometry ||
    (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')
  ) {
    continue;
  }

  const labelPoint = pointOnFeature(feature);
  const minZoom = Number(properties.min_zoom);
  const scalerank = Number(properties.scalerank);

  labelFeatures.push({
    type: 'Feature',
    properties: {
      name: name.trim(),
      ne_id: properties.ne_id,
      feature_kind: 'lake',
      scalerank: Number.isFinite(scalerank) ? scalerank : 6,
      min_zoom: Number.isFinite(minZoom) ? minZoom : 4,
    },
    geometry: labelPoint.geometry,
  });
}

/** @type {Map<number, { name: string, min_zoom: number, scalerank: number, lengthKm: number, coordinates: number[] }>} */
const riverByNeId = new Map();

for (const feature of rivers.features ?? []) {
  const properties = feature.properties ?? {};
  const name = properties.name;
  const geometry = feature.geometry;
  const neId = properties.ne_id;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    neId == null ||
    !geometry ||
    geometry.type !== 'LineString'
  ) {
    continue;
  }

  const segmentKm = length(feature, { units: 'kilometers' });
  const coordinates = geometry.coordinates;
  const midpoint = coordinates[Math.floor(coordinates.length / 2)];

  if (!midpoint) {
    continue;
  }

  const minZoom = Number(properties.min_zoom);
  const scalerank = Number(properties.scalerank);
  const existing = riverByNeId.get(neId);

  if (!existing || segmentKm > existing.lengthKm) {
    riverByNeId.set(neId, {
      name: name.trim(),
      min_zoom: Number.isFinite(minZoom) ? minZoom : 4.7,
      scalerank: Number.isFinite(scalerank) ? scalerank : 6,
      lengthKm: segmentKm,
      coordinates: midpoint,
    });
  }
}

for (const [neId, river] of riverByNeId.entries()) {
  labelFeatures.push({
    type: 'Feature',
    properties: {
      name: river.name,
      ne_id: neId,
      feature_kind: 'river',
      scalerank: river.scalerank,
      min_zoom: river.min_zoom,
    },
    geometry: {
      type: 'Point',
      coordinates: river.coordinates,
    },
  });
}

labelFeatures.sort((left, right) =>
  String(left.properties.name).localeCompare(String(right.properties.name)),
);

fs.writeFileSync(
  OUTPUT_PATH,
  `${JSON.stringify({ type: 'FeatureCollection', features: labelFeatures }, null, 2)}\n`,
);

console.log(
  `Wrote ${labelFeatures.length} water labels (${lakes.features?.length ?? 0} lake polygons, ${riverByNeId.size} rivers) -> ${OUTPUT_PATH}`,
);