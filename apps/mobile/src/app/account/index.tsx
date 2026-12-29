import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrowseCategoryCard } from '@/components/account/browse-category-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  BROWSE_CATEGORIES,
  GEOGRAPHY_LOCATION_KINDS,
  type BrowseCategoryId,
} from '@/content/browse-categories';
import { countFavorites } from '@/content/favorites-database';
import { countPublishedLocations } from '@/content/location-database';
import { subunitBrowseCount } from '@/content/subunit-browse';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useFavorites } from '@/contexts/favorites-context';
import { useTheme } from '@/hooks/use-theme';

export default function AccountScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const db = useSQLiteContext();
  const { refreshFavorites } = useFavorites();
  const [counts, setCounts] = useState<Partial<Record<BrowseCategoryId, number>>>(
    {},
  );

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function loadCounts() {
        await refreshFavorites();

        const [favorites, all, geography, wonders] = await Promise.all([
          countFavorites(),
          countPublishedLocations(db),
          countPublishedLocations(db, GEOGRAPHY_LOCATION_KINDS),
          countPublishedLocations(db, ['wonder']),
        ]);

        if (cancelled) {
          return;
        }

        setCounts({
          favorites,
          all,
          geography,
          wonders,
          countries: subunitBrowseCount(),
        });
      }

      void loadCounts();

      return () => {
        cancelled = true;
      };
    }, [db, refreshFavorites]),
  );

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={{
        paddingTop: safeAreaInsets.top + Spacing.four,
        paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
        paddingHorizontal: Spacing.four,
      }}
    >
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle">Account</ThemedText>
        <ThemedText themeColor="textSecondary">
          Browse ScrapMap places by category.
        </ThemedText>

        <View style={styles.grid}>
          {BROWSE_CATEGORIES.map((category) => {
            const count = counts[category.id];
            const countLabel =
              count == null ? undefined : `${count.toLocaleString()} places`;

            return (
              <BrowseCategoryCard
                key={category.id}
                category={category}
                countLabel={countLabel}
                onPress={() => {
                  router.push({
                    pathname: '/account/list/[category]',
                    params: { category: category.id },
                  });
                }}
              />
            );
          })}
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
});