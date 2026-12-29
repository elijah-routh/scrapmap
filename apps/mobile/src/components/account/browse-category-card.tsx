import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { BrowseCategory } from '@/content/browse-categories';
import { Spacing } from '@/constants/theme';
type BrowseCategoryCardProps = {
  category: BrowseCategory;
  countLabel?: string;
  onPress: () => void;
};

export function BrowseCategoryCard({
  category,
  countLabel,
  onPress,
}: BrowseCategoryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pressable,
        pressed && { opacity: 0.88 },
      ]}
    >
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">{category.title}</ThemedText>
        {countLabel ? (
          <ThemedText type="small" themeColor="textSecondary">
            {countLabel}
          </ThemedText>
        ) : null}
        <ThemedText type="small" themeColor="textSecondary">
          {category.description}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    minWidth: '46%',
  },
  card: {
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.one,
    minHeight: 108,
    justifyContent: 'center',
  },
});