/**
 * Non-destructive location import.
 *
 * Matches incoming geography to existing ScrapMap IDs, keeps authored
 * names, descriptions, and photos, and retires missing source features
 * without deleting their content.
 *
 * Run from apps/mobile:
 *   node scripts/import-locations.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const CATALOG_PATH = path.resolve('assets/content/locations.json');
const REGION_LABELS_PATH = path.resolve(
  'assets/GeoJSON/Physical/region-labels.json',
);
const REGION_CONTENT_PATH = path.resolve('assets/content/region-content.json');
const POINT_CONTENT_PATH = path.resolve('assets/content/point-content.json');
const WONDER_CONTENT_PATH = path.resolve('assets/content/wonder-content.json');
const POINTS_PATH = path.resolve(
  'assets/GeoJSON/Physical/50m-physical-points_labels.json',
);
const LAKES_PATH = path.resolve('assets/GeoJSON/Physical/lakes.json');
const RIVERS_PATH = path.resolve('assets/GeoJSON/Physical/rivers.json');
const WONDERS_PATH = path.resolve('assets/GeoJSON/Wonders/map_wonders_336.json');

const NATURAL_EARTH_SOURCE = 'naturalearth';
const WONDER_SOURCE = 'scrapmap-wonder';

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }

  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sourceKey(source, sourceId) {
  return `${source}:${sourceId}`;
}

function mintLocationId(usedIds) {
  let id = '';

  do {
    id = `sm_${crypto.randomBytes(8).toString('hex')}`;
  } while (usedIds.has(id));

  usedIds.add(id);
  return id;
}

function textOrEmpty(value) {
  return typeof value === 'string' ? value : '';
}

function photoOrNull(value) {
  return typeof value === 'string' && value.trim() ? value : null;
}

function collectNamedFeatures(featureCollection, options) {
  const records = [];
  const seen = new Set();

  for (const feature of featureCollection.features ?? []) {
    const properties = feature.properties ?? {};
    const sourceId = properties[options.idKey];
    const name = properties[options.nameKey];

    if (sourceId == null || typeof name !== 'string' || !name.trim()) {
      continue;
    }

    const id = String(sourceId);

    if (seen.has(id)) {
      continue;
    }

    seen.add(id);
    records.push({
      source: options.source,
      sourceId: id,
      kind: options.kind,
      name: name.trim(),
      legacy: options.legacy?.(properties, name.trim()) ?? null,
    });
  }

  return records;
}

function indexCatalogBySource(catalog) {
  const bySource = new Map();

  for (const location of Object.values(catalog.locations ?? {})) {
    for (const source of location.sources ?? []) {
      bySource.set(sourceKey(source.name, source.id), location);
    }
  }

  return bySource;
}

function legacyRegionContent(regionContent, sourceId) {
  return regionContent[sourceId] ?? null;
}

function legacyPointContent(pointContent, name) {
  return pointContent[name] ?? null;
}

function legacyWonderContent(wonderContent, sourceId) {
  return wonderContent[sourceId] ?? null;
}

function authoredFields(existing, legacy, sourceName) {
  if (existing) {
    return {
      name: existing.name || sourceName,
      summary: textOrEmpty(existing.summary),
      description: textOrEmpty(existing.description),
      photo: photoOrNull(existing.photo),
    };
  }

  if (legacy) {
    return {
      name:
        typeof legacy.name === 'string' && legacy.name.trim()
          ? legacy.name.trim()
          : sourceName,
      summary: textOrEmpty(legacy.summary),
      description: textOrEmpty(legacy.description),
      photo: photoOrNull(legacy.photo),
    };
  }

  return {
    name: sourceName,
    summary: '',
    description: '',
    photo: null,
  };
}

function stripContentIdsFromRegionLabels() {
  const labels = readJson(REGION_LABELS_PATH, null);

  if (!labels?.features) {
    return 0;
  }

  let stripped = 0;

  for (const feature of labels.features) {
    if (feature.properties?.scrapmap_id == null) {
      continue;
    }

    delete feature.properties.scrapmap_id;
    stripped += 1;
  }

  if (stripped > 0) {
    fs.writeFileSync(REGION_LABELS_PATH, `${JSON.stringify(labels)}\n`);
  }

  return stripped;
}

const existingCatalog = readJson(CATALOG_PATH, {
  version: 1,
  locations: {},
});
const regionContent = readJson(REGION_CONTENT_PATH, {});
const pointContent = readJson(POINT_CONTENT_PATH, {});
const wonderContent = readJson(WONDER_CONTENT_PATH, {});

const incoming = [
  ...collectNamedFeatures(readJson(REGION_LABELS_PATH, { features: [] }), {
    source: NATURAL_EARTH_SOURCE,
    idKey: 'ne_id',
    nameKey: 'name',
    kind: 'region',
    legacy: (properties) =>
      legacyRegionContent(regionContent, String(properties.ne_id)),
  }),
  ...collectNamedFeatures(readJson(POINTS_PATH, { features: [] }), {
    source: NATURAL_EARTH_SOURCE,
    idKey: 'ne_id',
    nameKey: 'name',
    kind: 'point',
    legacy: (_properties, name) => legacyPointContent(pointContent, name),
  }),
  ...collectNamedFeatures(readJson(LAKES_PATH, { features: [] }), {
    source: NATURAL_EARTH_SOURCE,
    idKey: 'ne_id',
    nameKey: 'name',
    kind: 'lake',
  }),
  ...collectNamedFeatures(readJson(RIVERS_PATH, { features: [] }), {
    source: NATURAL_EARTH_SOURCE,
    idKey: 'ne_id',
    nameKey: 'name',
    kind: 'river',
  }),
  ...collectNamedFeatures(readJson(WONDERS_PATH, { features: [] }), {
    source: WONDER_SOURCE,
    idKey: 'id',
    nameKey: 'name',
    kind: 'wonder',
    legacy: (properties) =>
      legacyWonderContent(wonderContent, String(properties.id)),
  }),
];

const existingBySource = indexCatalogBySource(existingCatalog);
const usedIds = new Set(Object.keys(existingCatalog.locations ?? {}));
const nextLocations = {};
const seenSources = new Set();

let added = 0;
let matched = 0;

for (const record of incoming) {
  const key = sourceKey(record.source, record.sourceId);
  seenSources.add(key);

  const existing = existingBySource.get(key);
  const fields = authoredFields(existing, record.legacy, record.name);
  const id = existing?.id ?? mintLocationId(usedIds);

  if (existing) {
    matched += 1;
  } else {
    added += 1;
  }

  nextLocations[id] = {
    id,
    kind: record.kind,
    name: fields.name,
    summary: fields.summary,
    description: fields.description,
    photo: fields.photo,
    status: 'published',
    sources: [{ name: record.source, id: record.sourceId }],
  };
}

let retired = 0;

for (const location of Object.values(existingCatalog.locations ?? {})) {
  const stillPresent = (location.sources ?? []).some((source) =>
    seenSources.has(sourceKey(source.name, source.id)),
  );

  if (stillPresent || nextLocations[location.id]) {
    continue;
  }

  nextLocations[location.id] = {
    ...location,
    status: 'retired',
  };
  retired += 1;
}

const nextCatalog = {
  version: 1,
  locations: Object.fromEntries(
    Object.entries(nextLocations).sort(([left], [right]) =>
      left.localeCompare(right),
    ),
  ),
};

fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
fs.writeFileSync(CATALOG_PATH, `${JSON.stringify(nextCatalog, null, 2)}\n`);

const stripped = stripContentIdsFromRegionLabels();

console.log(`Added ${added} locations`);
console.log(`Matched ${matched} locations`);
console.log(`Retired ${retired} locations`);
console.log(`Removed content IDs from ${stripped} region labels`);
console.log(`Wrote ${Object.keys(nextCatalog.locations).length} -> ${CATALOG_PATH}`);
