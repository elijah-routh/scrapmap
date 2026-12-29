import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  BASEMAP_CHIP_OPTIONS,
  LABEL_CHIP_OPTIONS,
  type MapLabelLayer,
  type MapViewSettings,
  type SelectableLandFill,
  isBasemapChipSelected,
  isLabelChipSelected,
  toggleLandFillChip,
  toggleLabelChip,
} from '@/components/map/map-layer-settings';

type MapLayersButtonProps = {
  mapView: MapViewSettings;
  onChangeMapView: (mapView: MapViewSettings) => void;
};

export function MapLayersButton({
  mapView,
  onChangeMapView,
}: MapLayersButtonProps) {
  const [filtersVisible, setFiltersVisible] = useState(false);

  const handleBasemapPress = (chip: SelectableLandFill) => {
    onChangeMapView({
      ...mapView,
      landFill: toggleLandFillChip(mapView.landFill, chip),
    });
  };

  const handleLabelPress = (chip: MapLabelLayer) => {
    onChangeMapView({
      ...mapView,
      activeLabel: toggleLabelChip(mapView.activeLabel, chip),
    });
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Map layers"
        accessibilityState={{ expanded: filtersVisible }}
        onPress={() => setFiltersVisible((visible) => !visible)}
        style={({ pressed }) => [
          styles.layersButton,
          filtersVisible && styles.layersButtonActive,
          pressed && styles.layersButtonPressed,
        ]}
      >
        <Text
          style={[
            styles.layersButtonText,
            filtersVisible && styles.layersButtonTextActive,
          ]}
        >
          Layers
        </Text>
      </Pressable>

      {filtersVisible ? (
        <View style={styles.filterRows}>
          <FilterChipRow
            chips={BASEMAP_CHIP_OPTIONS}
            isSelected={(id) =>
              isBasemapChipSelected(mapView.landFill, id as SelectableLandFill)
            }
            onPressChip={(id) => handleBasemapPress(id as SelectableLandFill)}
          />
          <FilterChipRow
            chips={LABEL_CHIP_OPTIONS}
            isSelected={(id) =>
              isLabelChipSelected(mapView.activeLabel, id as MapLabelLayer)
            }
            onPressChip={(id) => handleLabelPress(id as MapLabelLayer)}
          />
        </View>
      ) : null}
    </View>
  );
}

type ChipOption = { id: string; label: string };

function FilterChipRow({
  chips,
  isSelected,
  onPressChip,
}: {
  chips: readonly ChipOption[];
  isSelected: (id: string) => boolean;
  onPressChip: (id: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipRow}
    >
      {chips.map((chip) => {
        const selected = isSelected(chip.id);

        return (
          <Pressable
            key={chip.id}
            onPress={() => onPressChip(chip.id)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  layersButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  layersButtonActive: {
    backgroundColor: '#537A5A',
  },
  layersButtonPressed: {
    opacity: 0.92,
  },
  layersButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  layersButtonTextActive: {
    color: '#FFFFFF',
  },
  filterRows: {
    marginTop: 8,
    gap: 6,
  },
  chipRow: {
    flexGrow: 0,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  chipSelected: {
    backgroundColor: '#537A5A',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
});