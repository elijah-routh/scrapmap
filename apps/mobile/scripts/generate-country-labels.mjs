import fs from 'node:fs';
import path from 'node:path';

// Run from apps/mobile:
//   node scripts/generate-country-labels.mjs

const INPUT_PATH = path.resolve(
  'assets/GeoJSON/Cultural/50m_countries.geojson',
);

const LABELS_OUTPUT_PATH = path.resolve(
  'assets/GeoJSON/Cultural/50m_countries_labels.json',
);

const BORDERS_OUTPUT_PATH = path.resolve(
  'assets/GeoJSON/Cultural/50m_countries_borders.json',
);

const countries = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8'));

/** @type {object[]} */
const labelFeatures = [];

/** @type {object[]} */
const borderFeatures = [];

for (const feature of countries.features ?? []) {
  const properties = feature.properties ?? {};
  const geometry = feature.geometry;

  if (
    !geometry ||
    (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')
  ) {
    continue;
  }

  const name = properties.ADMIN ?? properties.NAME;
  const neId = properties.NE_ID;
  const labelX = properties.LABEL_X;
  const labelY = properties.LABEL_Y;
  const scalerank = properties.scalerank;
  const normalizedScalerank =
    typeof scalerank === 'number' && Number.isFinite(scalerank) ? scalerank : 6;

  if (neId != null) {
    const mapcolor = properties.MAPCOLOR13 ?? properties.MAPCOLOR9 ?? 9;

    borderFeatures.push({
      type: 'Feature',
      properties: {
        ne_id: neId,
        scalerank: normalizedScalerank,
        adm0_a3: properties.ADM0_A3,
        mapcolor:
          typeof mapcolor === 'number' && Number.isFinite(mapcolor)
            ? mapcolor
            : 9,
      },
      geometry,
    });
  }

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    neId == null ||
    labelX == null ||
    labelY == null
  ) {
    continue;
  }

  labelFeatures.push({
    type: 'Feature',
    properties: {
      name: name.trim(),
      ne_id: neId,
      admin_level: 'country',
      scalerank: normalizedScalerank,
      min_label: properties.MIN_LABEL,
      max_label: properties.MAX_LABEL,
    },
    geometry: {
      type: 'Point',
      coordinates: [Number(labelX), Number(labelY)],
    },
  });
}

labelFeatures.sort((left, right) => {
  const rankDelta =
    (left.properties.scalerank ?? 6) - (right.properties.scalerank ?? 6);

  if (rankDelta !== 0) {
    return rankDelta;
  }

  return left.properties.name.localeCompare(right.properties.name);
});

const labels = {
  type: 'FeatureCollection',
  features: labelFeatures,
};

const borders = {
  type: 'FeatureCollection',
  features: borderFeatures,
};

fs.writeFileSync(LABELS_OUTPUT_PATH, `${JSON.stringify(labels)}\n`);
fs.writeFileSync(BORDERS_OUTPUT_PATH, `${JSON.stringify(borders)}\n`);

console.log(
  `Wrote ${labelFeatures.length} country labels to ${LABELS_OUTPUT_PATH}`,
);
console.log(
  `Wrote ${borderFeatures.length} country borders to ${BORDERS_OUTPUT_PATH}`,
);