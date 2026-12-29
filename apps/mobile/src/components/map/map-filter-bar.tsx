import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { MapFilterMode } from '@/constants/atlas-layers';

const MAP_FILTER_MODES: { id: MapFilterMode; label: string }[] = [
  { id: 'biomes', label: 'Biomes' },
  { id: 'ecoregions', label: 'Ecoregions' },
  { id: 'land', label: 'Land' },
  { id: 'countries', label: 'Countries' },
];

type MapFilterBarProps = {
  mapFilterMode: MapFilterMode;
  onSelectMapFilterMode: (mode: MapFilterMode) => void;
};

export function MapFilterBar({
  mapFilterMode,
  onSelectMapFilterMode,
}: MapFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
    >
      {MAP_FILTER_MODES.map((mode) => (
        <Pressable
          key={mode.id}
          onPress={() => onSelectMapFilterMode(mode.id)}
          style={[
            styles.filter,
            mapFilterMode === mode.id && styles.selected,
          ]}
        >
          <Text
            style={[
              styles.text,
              mapFilterMode === mode.id && styles.selectedText,
            ]}
          >
            {mode.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  filter: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    elevation: 3,
  },
  selected: {
    backgroundColor: '#537A5A',
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  selectedText: {
    color: '#FFFFFF',
  },
});
