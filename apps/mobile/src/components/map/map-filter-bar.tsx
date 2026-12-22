import { ScrollView, Text, Pressable, StyleSheet } from 'react-native';

import type { MapSelection } from '@/types/map-selection';

export const MAP_FILTERS = ['Explore', 'My Map', 'Wonders'] as const;

export type MapFilter = (typeof MAP_FILTERS)[number];

type MapFilterBarProps = {
  selected: MapFilter;
  onSelect: (filter: MapFilter) => void;
};

export function MapFilterBar({ selected, onSelect }: MapFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
    >
      {MAP_FILTERS.map((filter) => (
        <Pressable
          key={filter}
          onPress={() => onSelect(filter)}
          style={[
            styles.filter,
            selected === filter && styles.selected,
          ]}
        >
          <Text
            style={[
              styles.text,
              selected === filter && styles.selectedText,
            ]}
          >
            {filter}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function selectionMatchesFilter(
  selection: MapSelection | null,
  filter: MapFilter,
) {
  if (!selection || filter === 'Explore') {
    return true;
  }

  if (filter === 'My Map') {
    return selection.type === 'pin';
  }

  return selection.type === 'wonder';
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
