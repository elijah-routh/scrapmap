import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useSQLiteContext } from 'expo-sqlite';

import type { SelectedRegion } from '@/components/map/features/map-feature';
import { getLocationById } from '@/content/location-database';
import type { LocationContent } from '@/content/location-content';

type MapBottomPanelProps = {
  selection: SelectedRegion | null;
  onClearSelection: () => void;
};

/** Bottom sheet whose title shows the selected geographic region. */
export function MapBottomPanel({
  selection,
  onClearSelection,
}: MapBottomPanelProps) {
  const db = useSQLiteContext();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['18%', '42%'], []);
  const [loadedContent, setLoadedContent] = useState<{
    selectionId: string;
    content: LocationContent | null;
  } | null>(null);
  const content =
    selection && loadedContent?.selectionId === selection.locationId
      ? loadedContent.content
      : null;

  useEffect(() => {
    bottomSheetRef.current?.snapToIndex(selection ? 1 : 0);
  }, [selection]);

  useEffect(() => {
    let cancelled = false;

    if (!selection) {
      return;
    }

    const selectionId = selection.locationId;

    getLocationById(db, selectionId)
      .then((location) => {
        if (!cancelled) {
          setLoadedContent({ selectionId, content: location });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedContent({ selectionId, content: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [db, selection]);

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose={false}
      containerStyle={styles.sheet}
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.content}>
        {selection ? (
          <>
            <Text style={styles.category}>GEOGRAPHICAL REGION</Text>
            <Text style={styles.title}>{content?.name ?? selection.name}</Text>
            {content?.description ? (
              <Text style={styles.description}>{content.description}</Text>
            ) : null}
            <Pressable style={styles.button} onPress={onClearSelection}>
              <Text style={styles.buttonText}>Back to Explore</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title}>Explore the World</Text>
            <Text style={styles.description}>
              Tap a region label to see its name.
            </Text>
          </>
        )}
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    zIndex: 15,
    elevation: 15,
  },
  background: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    backgroundColor: '#C5C5C5',
    width: 40,
    height: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: '#537A5A',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#26352A',
  },
  description: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
    lineHeight: 20,
  },
  button: {
    marginTop: 18,
    backgroundColor: '#537A5A',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
});
