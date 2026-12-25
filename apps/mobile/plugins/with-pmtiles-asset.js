const fs = require('fs');
const path = require('path');

const {
  IOSConfig,
  withAppBuildGradle,
  withDangerousMod,
  withXcodeProject,
} = require('expo/config-plugins');

const PMTILES_ASSETS = [
  {
    sourceRelativePath: 'assets/tiles/atlas.pmtiles',
    fileName: 'atlas.pmtiles',
  },
  {
    sourceRelativePath: 'assets/tiles/hillshade.pmtiles',
    fileName: 'hillshade.pmtiles',
  },
];
const GRADLE_MARKER = 'offline-atlas-pmtiles';
const GRADLE_COPY_MARKER = 'offline-atlas-pmtiles-copy';
const GRADLE_COPY_BLOCK = `
// ${GRADLE_COPY_MARKER}: refresh the bundled PMTiles archives on every native build
tasks.register("copyAtlasPmtiles", Copy) {
    from("../../assets/tiles/atlas.pmtiles")
    from("../../assets/tiles/hillshade.pmtiles")
    into("src/main/assets")
}
tasks.named("preBuild").configure { dependsOn("copyAtlasPmtiles") }
`;
const EXISTING_COPY_BLOCK =
  /\/\/ offline-atlas-pmtiles-copy:[\s\S]*?tasks\.named\("preBuild"\)\.configure \{ dependsOn\("copyAtlasPmtiles"\) \}\n?/;

function readGradleContents(modResults) {
  return typeof modResults === 'string' ? modResults : modResults.contents;
}

function writeGradleContents(modResults, contents) {
  if (typeof modResults === 'string') {
    return contents;
  }

  return {
    ...modResults,
    contents,
  };
}

function assertPmtilesExist(projectRoot) {
  return PMTILES_ASSETS.map((asset) => {
    const source = path.join(projectRoot, asset.sourceRelativePath);

    if (!fs.existsSync(source)) {
      throw new Error(
        `Offline map archive not found at ${source}. MapLibre expects it as asset://${asset.fileName}.`,
      );
    }

    return {
      ...asset,
      source,
    };
  });
}

/**
 * `asset://*.pmtiles` is opened from the APK assets root. Copy the archives
 * there, and keep `.pmtiles` uncompressed so MapLibre can read byte ranges.
 */
function withAndroidPmtiles(config) {
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      if (config.modRequest.introspect) {
        return config;
      }

      const assets = assertPmtilesExist(config.modRequest.projectRoot);
      const assetsDir = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'assets',
      );

      await fs.promises.mkdir(assetsDir, { recursive: true });
      await Promise.all(
        assets.map((asset) =>
          fs.promises.copyFile(
            asset.source,
            path.join(assetsDir, asset.fileName),
          ),
        ),
      );
      return config;
    },
  ]);

  config = withAppBuildGradle(config, (config) => {
    assertPmtilesExist(config.modRequest.projectRoot);

    let contents = readGradleContents(config.modResults);

    if (EXISTING_COPY_BLOCK.test(contents)) {
      contents = contents.replace(EXISTING_COPY_BLOCK, GRADLE_COPY_BLOCK.trimStart());
    } else if (!contents.includes(GRADLE_COPY_MARKER)) {
      contents += GRADLE_COPY_BLOCK;
    }

    if (!contents.includes(GRADLE_MARKER)) {
      const noCompressLine = `\n        // ${GRADLE_MARKER}: allow range reads of bundled pmtiles\n        noCompress += "pmtiles"`;

      if (/androidResources\s*\{/.test(contents)) {
        contents = contents.replace(
          /androidResources\s*\{/,
          (match) => `${match}${noCompressLine}`,
        );
      } else {
        const block = `
    androidResources {
        // ${GRADLE_MARKER}: allow range reads of bundled pmtiles
        noCompress += "pmtiles"
    }
`;
        const updated = contents.replace(
          /android\s*\{/,
          (match) => `${match}${block}`,
        );

        if (updated === contents) {
          throw new Error(
            'Could not find the android block in app/build.gradle while bundling PMTiles archives.',
          );
        }

        contents = updated;
      }
    }

    config.modResults = writeGradleContents(config.modResults, contents);
    return config;
  });

  return config;
}

/**
 * iOS `asset://` reads files from the app bundle. Copy the archives next to
 * the app sources and add them to the Resources build phase.
 */
function withIosPmtiles(config) {
  return withXcodeProject(config, async (config) => {
    const assets = assertPmtilesExist(config.modRequest.projectRoot);

    if (config.modRequest.introspect) {
      return config;
    }

    const sourceRoot = IOSConfig.Paths.getSourceRoot(config.modRequest.projectRoot);
    await fs.promises.mkdir(sourceRoot, { recursive: true });

    const project = config.modResults;
    IOSConfig.XcodeUtils.ensureGroupRecursively(project, 'Resources');

    for (const asset of assets) {
      const destination = path.join(sourceRoot, asset.fileName);
      await fs.promises.copyFile(asset.source, destination);

      const filepath = path
        .relative(config.modRequest.platformProjectRoot, destination)
        .split(path.sep)
        .join('/');

      IOSConfig.XcodeUtils.addResourceFileToGroup({
        filepath,
        groupName: 'Resources',
        project,
        isBuildFile: true,
      });
    }

    return config;
  });
}

/** Bundles atlas and hillshade PMTiles so the map can open pmtiles://asset:// archives. */
function withPmtilesAsset(config) {
  config = withAndroidPmtiles(config);
  config = withIosPmtiles(config);
  return config;
}

module.exports = withPmtilesAsset;
