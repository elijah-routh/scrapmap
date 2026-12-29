import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FavoriteHeartButton } from '@/components/account/favorite-heart-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import {
  SUBUNIT_PLACEHOLDER_DESCRIPTION,
  isSubunitPlaceId,
} from '@/content/browse-categories';
import { getLocationById } from '@/content/location-database';
import { locationKindLabel } from '@/content/location-kind-labels';
import type { LocationContent } from '@/content/location-content';
import { getSubunitBrowseItem } from '@/content/subunit-browse';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AccountPlaceScreen() {
  const { placeId: placeIdParam } = useLocalSearchParams<{ placeId: string }>();
  const rawPlaceId = Array.isArray(placeIdParam) ? placeIdParam[0] : placeIdParam;
  const placeId = rawPlaceId ? decodeURIComponent(rawPlaceId) : undefined;
  const db = useSQLiteContext();
  const theme = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<LocationContent | null>(null);
  const [subunitName, setSubunitName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLocation(null);
    setSubunitName(null);

    async function load() {
      if (!placeId) {
        setLoading(false);
        return;
      }

      if (isSubunitPlaceId(placeId)) {
        const subunit = getSubunitBrowseItem(placeId);
        if (!cancelled) {
          setSubunitName(subunit?.name ?? 'Unknown place');
          setLoading(false);
        }
        return;
      }

      const content = await getLocationById(db, placeId);
      if (!cancelled) {
        setLocation(content);
        setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [db, placeId]);

  const title = subunitName ?? location?.name ?? 'Place';

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={{
        paddingTop: Spacing.four,
        paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
        paddingHorizontal: Spacing.four,
      }}
    >
      <Stack.Screen
        options={{
          title,
          headerRight: () =>
            placeId ? <FavoriteHeartButton placeId={placeId} /> : null,
        }}
      />

      <ThemedView style={styles.container}>
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator />
          </View>
        ) : subunitName ? (
          <>
            <ThemedText type="subtitle">{subunitName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Country / territory
            </ThemedText>
            <ThemedText>{SUBUNIT_PLACEHOLDER_DESCRIPTION}</ThemedText>
          </>
        ) : location ? (
          <>
            <ThemedText type="subtitle">{location.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {locationKindLabel(location.kind)}
            </ThemedText>
            {location.summary ? (
              <ThemedText type="smallBold">Summary</ThemedText>
            ) : null}
            {location.summary ? (
              <ThemedText>{location.summary}</ThemedText>
            ) : null}
            {location.description ? (
              <ThemedText type="smallBold">Description</ThemedText>
            ) : null}
            {location.description ? (
              <ThemedText>{location.description}</ThemedText>
            ) : null}
          </>
        ) : (
          <ThemedText themeColor="textSecondary">
            This published place could not be loaded.
          </ThemedText>
        )}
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
  loading: {
    paddingVertical: Spacing.six,
    alignItems: 'center',
  },
});