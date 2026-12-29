import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { LandColorMode } from '@/constants/atlas-layers';

const LAND_COLOR_MODES: { id: LandColorMode; label: string }[] = [
  { id: 'biomes', label: 'Biomes' },
  { id: 'ecoregions', label: 'Ecoregions' },
  { id: 'land', label: 'Land' },
];

type MapFilterBarProps = {
  landColorMode: LandColorMode;
  showCountries: boolean;
  onSelectLandColorMode: (mode: LandColorMode) => void;
  onToggleCountries: () => void;
};

export function MapFilterBar({
  landColorMode,
  showCountries,
  onSelectLandColorMode,
  onToggleCountries,
}: MapFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
    >
      {LAND_COLOR_MODES.map((mode) => (
        <Pressable
          key={mode.id}
          onPress={() => onSelectLandColorMode(mode.id)}
          style={[
            styles.filter,
            landColorMode === mode.id && styles.selected,
          ]}
        >
          <Text
            style={[
              styles.text,
              landColorMode === mode.id && styles.selectedText,
            ]}
          >
            {mode.label}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: showCountries }}
        onPress={onToggleCountries}
        style={[styles.filter, showCountries && styles.selected]}
      >
        <Text style={[styles.text, showCountries && styles.selectedText]}>
          Countries
        </Text>
      </Pressable>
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
