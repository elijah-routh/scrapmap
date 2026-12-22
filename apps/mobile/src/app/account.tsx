import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useMapSelection } from '@/hooks/use-map-selection';
import { usePins } from '@/hooks/use-pins';
import { useStars } from '@/hooks/use-stars';
import { useTheme } from '@/hooks/use-theme';
import type { StarredDestination } from '@/db/stars';
import type { MapSelection } from '@/types/map-selection';
import type { UserPin } from '@/types/user-pin';

export default function AccountScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const { pins, refreshPins } = usePins();
  const { stars, refreshStars } = useStars();
  const { setSelection } = useMapSelection();
  const navigation = useRouter();

  useFocusEffect(
    useCallback(() => {
      void refreshPins();
      void refreshStars();
    }, [refreshPins, refreshStars])
  );

  function openSelection(selection: MapSelection) {
    setSelection(selection);
    navigation.navigate('/');
  }

  function openStar(star: StarredDestination) {
    const center: [number, number] = [star.longitude, star.latitude];

    if (star.kind === 'pin') {
      const pin = pins.find((item) => String(item.id) === star.ref);
      if (!pin) {
        return;
      }

      openSelection({
        type: 'pin',
        id: pin.id,
        name: pin.name,
        description: pin.description,
        photoUri: pin.photoUri,
        center: [pin.longitude, pin.latitude],
      });
      return;
    }

    if (star.kind === 'wonder') {
      openSelection({
        type: 'wonder',
        id: star.ref,
        name: star.name,
        center,
      });
      return;
    }

    if (star.kind === 'region') {
      openSelection({
        type: 'region',
        id: star.ref,
        name: star.name,
        center,
      });
      return;
    }

    openSelection({
      type: 'point',
      name: star.name,
      center,
    });
  }

  function openPin(pin: UserPin) {
    openSelection({
      type: 'pin',
      id: pin.id,
      name: pin.name,
      description: pin.description,
      photoUri: pin.photoUri,
      center: [pin.longitude, pin.latitude],
    });
  }

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={{
        paddingTop: safeAreaInsets.top + Spacing.four,
        paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
        paddingHorizontal: Spacing.four,
      }}>
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle">Account</ThemedText>

        <ThemedText type="smallBold">Starred</ThemedText>
        <ThemedText themeColor="textSecondary">
          {stars.length === 0 ? 'No starred places' : `${stars.length} starred`}
        </ThemedText>
        {stars.map((star) => (
          <Pressable key={star.key} onPress={() => openStar(star)}>
            <ThemedView type="backgroundElement" style={styles.pin}>
              <ThemedText type="smallBold">{star.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {starLabel(star.kind)}
              </ThemedText>
            </ThemedView>
          </Pressable>
        ))}

        <ThemedText type="smallBold">Your pins</ThemedText>
        <ThemedText themeColor="textSecondary">
          {pins.length === 0 ? 'No pins yet' : `${pins.length} saved pins`}
        </ThemedText>

        {pins.map((pin) => (
          <Pressable
            key={pin.id}
            onPress={() => openPin(pin)}
          >
            <ThemedView type="backgroundElement" style={styles.pin}>
              {pin.photoUri ? (
                <Image
                  source={{ uri: pin.photoUri }}
                  style={styles.photo}
                  contentFit="cover"
                />
              ) : null}
              <ThemedText type="smallBold">{pin.name}</ThemedText>
              {pin.description ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {pin.description}
                </ThemedText>
              ) : null}
            </ThemedView>
          </Pressable>
        ))}
      </ThemedView>
    </ScrollView>
  );
}

function starLabel(kind: StarredDestination['kind']) {
  switch (kind) {
    case 'wonder':
      return 'Wonder';
    case 'region':
      return 'Region';
    case 'point':
      return 'Place';
    case 'pin':
      return 'Your pin';
  }
}

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
  },
  pin: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    backgroundColor: '#E8E4DC',
  },
});
