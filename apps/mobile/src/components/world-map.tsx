import { useEffect, useState, useRef, useMemo } from 'react';

import {
  Camera,
  Map,
  Marker,
  type CameraRef,
} from '@maplibre/maplibre-react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  StyleSheet,
  View,
} from 'react-native';

import { PhotoHighlightMarker } from '@/components/map/photo-highlight-marker';
import { DetailedAtlas } from '@/components/map/layers/detailed-atlas';

import { PhysicalLabels } from '@/components/map/layers/physical-labels';
import { WonderLabels } from '@/components/map/layers/wonder-labels';

import { SelectedRegionOutline } from
  '@/components/map/layers/selected-region-outline';

import { usePhotoHighlights } from '@/hooks/use-photo-highlights';
import { destinationKey, type MapSelection } from '@/types/map-selection';
import type { UserPin } from '@/types/user-pin';
import type { MapFilter } from '@/components/map/map-filter-bar';

import {
  OFFLINE_MAP_STYLE,
  WORLD_MAX_ZOOM,
  WORLD_MIN_ZOOM,
  WORLD_VIEW,
} from '@/constants/map';

import {
  emptyPointCollection,
  pixelsToLatitudeDegrees,
} from '@/utils/map/label-offset-placement';
import { buildPlacedLabelLayers } from '@/utils/map/label-placement-sources';
import { collectPhotoHighlightPool } from '@/utils/map/photo-highlight-pool';
import { labelZoomRangeForSelection } from '@/utils/map/selection-label-zoom';

import {
  mapBoundsChanged,
  type MapBounds,
  type RegionLabelData,
} from '@/utils/map/region-label-placement';

const regionCandidates =
  require('@/assets/GeoJSON/Physical/region-label-candidates.json') as RegionLabelData[];

const EMPTY_LABELS = emptyPointCollection();

/** Matches the selected-feature snap in the bottom sheet. */
const SELECTED_SHEET_FRACTION = 0.5;

// --------------------------------------------------
// Props
// --------------------------------------------------

type WorldMapProps = {
  selection: MapSelection | null;
  onSelectFeature: (selection: MapSelection) => void;
  isPlacingPin: boolean;
  draftPin: [number, number] | null;
  pins: UserPin[];
  mapFilter: MapFilter;
  onPlacePin: (lngLat: [number, number]) => void;
};

type MapViewport = {
  bounds: MapBounds;
  zoom: number;
};

// --------------------------------------------------
// Component
// --------------------------------------------------

export function WorldMap({
  selection,
  onSelectFeature,
  isPlacingPin,
  draftPin,
  pins,
  mapFilter,
  onPlacePin,
}: WorldMapProps) {
  const [viewport, setViewport] =
    useState<MapViewport | null>(null);

  const mapRef = useRef<React.ElementRef<typeof Map>>(null);
  const cameraRef = useRef<CameraRef>(null);
  const mapHeight = useRef(0);

  function updateViewport(next: MapViewport) {
    setViewport((previous) => {
      if (
        previous &&
        !mapBoundsChanged(previous.bounds, next.bounds) &&
        Math.abs(previous.zoom - next.zoom) < 0.0001
      ) {
        return previous;
      }

      return next;
    });
  }

  async function syncViewportFromMap(
    bounds?: MapBounds
  ) {
    const resolvedBounds =
      bounds ?? (await mapRef.current?.getBounds());

    const zoom = await mapRef.current?.getZoom();

    if (!resolvedBounds || zoom == null) {
      return;
    }

    updateViewport({ bounds: resolvedBounds, zoom });
  }

  async function focusAbovePanel(target: MapSelection) {
    const height = mapHeight.current;

    if (!mapRef.current || height === 0) {
      return;
    }

    const currentZoom =
      (await mapRef.current.getZoom()) ??
      viewport?.zoom ??
      WORLD_VIEW.zoom;

    const labelRange = labelZoomRangeForSelection(target, {
      wondersOnly: mapFilter === 'Wonders',
      regionCandidates,
    });

    const zoom =
      labelRange != null && currentZoom < labelRange.min
        ? Math.min(labelRange.min, WORLD_MAX_ZOOM)
        : undefined;

    const sheetShift = (height * SELECTED_SHEET_FRACTION) / 2;
    let center: [number, number];

    if (zoom != null) {
      const [longitude, latitude] = target.center;
      center = [
        longitude,
        latitude - pixelsToLatitudeDegrees(sheetShift, zoom, latitude),
      ];
    } else {
      const featurePoint = await mapRef.current.project(target.center);
      center = await mapRef.current.unproject([
        featurePoint[0],
        featurePoint[1] + sheetShift,
      ]);
    }

    cameraRef.current?.easeTo({
      center,
      duration: 450,
      ...(zoom != null ? { zoom } : {}),
    });
  }

  useEffect(() => {
    if (!selection) {
      return;
    }

    void focusAbovePanel(selection);
  }, [selection]);

  const showPlaces = mapFilter === 'Explore';
  const showWonders = mapFilter === 'Explore' || mapFilter === 'Wonders';

  const placedLabels = useMemo(() => {
    if (!viewport) {
      return {
        regionLabels: EMPTY_LABELS,
        physicalPoints: EMPTY_LABELS,
        wonderPoints: EMPTY_LABELS,
      };
    }

    return buildPlacedLabelLayers(
      viewport.bounds,
      viewport.zoom,
      {
        regionCandidates,
        showRegions: showPlaces,
        showPoints: showPlaces,
        showWonders,
        wondersOnly: mapFilter === 'Wonders',
      }
    );
  }, [viewport, showPlaces, showWonders, mapFilter]);

  const photoPool = useMemo(() => {
    if (!viewport || isPlacingPin) {
      return [];
    }

    const pool = collectPhotoHighlightPool({
      bounds: viewport.bounds,
      zoom: viewport.zoom,
      regionCandidates,
      pins,
      showRegions: showPlaces,
      showPoints: showPlaces,
      showWonders,
      showPins: mapFilter !== 'Wonders',
      wondersOnly: mapFilter === 'Wonders',
    });

    if (!selection) {
      return pool;
    }

    const selectedKey = destinationKey(selection);
    return pool.filter((item) => item.key !== selectedKey);
  }, [viewport, isPlacingPin, pins, showPlaces, showWonders, mapFilter, selection]);

  const photoHighlights = usePhotoHighlights(photoPool);

  return (
    <View
      style={styles.container}
      onLayout={(event) => {
        const nextHeight = event.nativeEvent.layout.height;
        const hadHeight = mapHeight.current > 0;
        mapHeight.current = nextHeight;

        if (!hadHeight && selection) {
          void focusAbovePanel(selection);
        }
      }}
    >
      <Map
        ref={mapRef}
        style={styles.map}
        mapStyle={OFFLINE_MAP_STYLE}
        androidView="texture"

        onDidFinishLoadingMap={() => {
          void syncViewportFromMap();
        }}

        onRegionDidChange={(event) => {
          const native = event.nativeEvent as {
            bounds?: MapBounds;
            zoom?: number;
            zoomLevel?: number;
          };

          const zoom =
            native.zoom ??
            native.zoomLevel ??
            viewport?.zoom ??
            WORLD_VIEW.zoom;

          if (native.bounds) {
            updateViewport({ bounds: native.bounds, zoom });
            return;
          }

          void syncViewportFromMap();
        }}

        onPress={(event) => {
          if (!isPlacingPin) return;
          onPlacePin(event.nativeEvent.lngLat);
        }}
      >
        <Camera
          ref={cameraRef}
          initialViewState={WORLD_VIEW}
          minZoom={WORLD_MIN_ZOOM}
          maxZoom={WORLD_MAX_ZOOM}
        />

        <DetailedAtlas />

        {/* Highlight selected geographical region */}
        <SelectedRegionOutline
          selection={selection}
        />

        {/* Interactive geographical labels */}
        <PhysicalLabels
          showPoints={showPlaces}
          showRegions={showPlaces}
          interactive={!isPlacingPin}
          regionLabels={placedLabels.regionLabels}
          pointLabels={placedLabels.physicalPoints}
          onLabelPress={onSelectFeature}
        />

        <WonderLabels
          visible={showWonders}
          interactive={!isPlacingPin}
          wonderLabels={placedLabels.wonderPoints}
          onLabelPress={onSelectFeature}
        />

        {pins.map((pin) => (
          <Marker
            key={pin.id}
            lngLat={[pin.longitude, pin.latitude]}
            anchor="bottom"
            onPress={(event) => {
              event.stopPropagation();
              if (isPlacingPin) return;

              onSelectFeature({
                type: 'pin',
                id: pin.id,
                name: pin.name,
                description: pin.description,
                photoUri: pin.photoUri,
                center: [pin.longitude, pin.latitude],
              });
            }}
          >
            <Ionicons name="location" size={36} color="#537A5A" />
          </Marker>
        ))}

        {draftPin && (
          <Marker lngLat={draftPin} anchor="bottom">
            <Ionicons name="location" size={36} color="#8C5A3A" />
          </Marker>
        )}

        {photoHighlights.map((highlight) => (
          <PhotoHighlightMarker
            key={highlight.key}
            highlight={highlight}
            onPress={onSelectFeature}
          />
        ))}
      </Map>
    </View>
  );
}

// --------------------------------------------------
// Styles
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },
});
