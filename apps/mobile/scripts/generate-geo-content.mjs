/**
 * Rebuilds location content without erasing authored descriptions.
 *
 * Run from apps/mobile:
 *   node scripts/generate-geo-content.mjs
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));

function run(scriptName) {
  const result = spawnSync(
    process.execPath,
    [path.join(scriptsDir, scriptName)],
    { stdio: 'inherit' },
  );

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run('import-locations.mjs');
run('build-content-db.mjs');
