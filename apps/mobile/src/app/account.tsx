import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useMapSelection } from '@/hooks/use-map-selection';
import { usePins } from '@/hooks/use-pins';
import { useTheme } from '@/hooks/use-theme';

export default function AccountScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const { pins, refreshPins } = usePins();
  const { setSelection } = useMapSelection();

  useFocusEffect(
    useCallback(() => {
      void refreshPins();
    }, [refreshPins])
  );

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
        <ThemedText themeColor="textSecondary">
          {pins.length === 0 ? 'No pins yet' : `${pins.length} saved pins`}
        </ThemedText>

        {pins.map((pin) => (
          <Pressable
            key={pin.id}
            onPress={() => {
              setSelection({
                type: 'pin',
                id: pin.id,
                name: pin.name,
                description: pin.description,
                photoUri: pin.photoUri,
                center: [pin.longitude, pin.latitude],
              });
              router.navigate('/');
            }}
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
