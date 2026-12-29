import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrowseListRow } from '@/components/account/browse-list-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  BROWSE_CATEGORIES,
  GEOGRAPHY_LOCATION_KINDS,
  type BrowseCategoryId,
  browseCategoryTitle,
} from '@/content/browse-categories';
import {
  listPublishedLocations,
  type LocationListItem,
} from '@/content/location-database';
import { locationKindLabel } from '@/content/location-kind-labels';
import { listFavoriteBrowseRows } from '@/content/favorites-browse';
import { listSubunitsForBrowse, type SubunitBrowseItem } from '@/content/subunit-browse';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useFavorites } from '@/contexts/favorites-context';
import { useTheme } from '@/hooks/use-theme';

type ListRow =
  | { type: 'location'; item: LocationListItem }
  | { type: 'subunit'; item: SubunitBrowseItem };

function isBrowseCategoryId(value: string): value is BrowseCategoryId {
  return BROWSE_CATEGORIES.some((category) => category.id === value);
}

export default function AccountBrowseListScreen() {
  const { category: categoryParam } = useLocalSearchParams<{ category: string }>();
  const categoryId: BrowseCategoryId =
    typeof categoryParam === 'string' && isBrowseCategoryId(categoryParam)
      ? categoryParam
      : 'all';
  const db = useSQLiteContext();
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const { favoriteIds, refreshFavorites } = useFavorites();
  const [rows, setRows] = useState<ListRow[]>([]);
  const [loading, setLoading] = useState(true);

  const title = browseCategoryTitle(categoryId);

  const emptyMessage =
    categoryId === 'favorites'
      ? 'No favorites yet. Tap the heart on a place to save it here.'
      : 'No published places yet.';

  useFocusEffect(
    useCallback(() => {
      void refreshFavorites();
    }, [refreshFavorites]),
  );

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);

      async function load() {
        if (categoryId === 'favorites') {
          const favorites = await listFavoriteBrowseRows(db);
          if (!cancelled) {
            setRows(favorites);
            setLoading(false);
          }
          return;
        }

      if (categoryId === 'countries') {
        const subunits = listSubunitsForBrowse().map((item) => ({
          type: 'subunit' as const,
          item,
        }));

        if (!cancelled) {
          setRows(subunits);
          setLoading(false);
        }
        return;
      }

      const kinds =
        categoryId === 'geography'
          ? GEOGRAPHY_LOCATION_KINDS
          : categoryId === 'wonders'
            ? (['wonder'] as const)
            : undefined;

      const locations = await listPublishedLocations(db, kinds);
      if (cancelled) {
        return;
      }

      setRows(
        locations.map((item) => ({
          type: 'location' as const,
          item,
        })),
      );
      setLoading(false);
      }

      void load();

      return () => {
        cancelled = true;
      };
    }, [categoryId, db, favoriteIds]),
  );

  const listPadding = useMemo(
    () => ({
      paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.two,
    }),
    [safeAreaInsets.bottom],
  );

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen options={{ title }} />

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator />
        </View>
      ) : rows.length === 0 ? (
        <View style={styles.loading}>
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            {emptyMessage}
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(row) =>
            row.type === 'location' ? row.item.id : row.item.placeId
          }
          contentContainerStyle={listPadding}
          style={{ backgroundColor: theme.background }}
          renderItem={({ item: row }) => {
            if (row.type === 'subunit') {
              return (
                <BrowseListRow
                  title={row.item.name}
                  subtitle="Country / territory"
                  placeId={row.item.placeId}
                  onPress={() => {
                    router.push({
                      pathname: '/account/place/[placeId]',
                      params: { placeId: row.item.placeId },
                    });
                  }}
                />
              );
            }

            const subtitle =
              row.item.summary.trim() ||
              locationKindLabel(row.item.kind);

            return (
              <BrowseListRow
                title={row.item.name}
                subtitle={subtitle}
                placeId={row.item.id}
                onPress={() => {
                  router.push({
                    pathname: '/account/place/[placeId]',
                    params: { placeId: row.item.id },
                  });
                }}
              />
            );
          }}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  emptyText: {
    textAlign: 'center',
    maxWidth: 280,
  },
});