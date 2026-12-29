import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useSQLiteContext } from 'expo-sqlite';

import { FavoriteHeartButton } from '@/components/account/favorite-heart-button';
import type {
  AdminLabelLevel,
  SelectedRegion,
} from '@/components/map/features/map-feature';
import { favoritePlaceIdFromSelection } from '@/content/browse-categories';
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
  const [closed, setClosed] = useState(false);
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
    let cancelled = false;

    if (!selection || selection.adminLevel === 'ecoregion') {
      setLoadedContent(null);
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
    <>
      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose
        onAnimate={(_, toIndex) => {
          if (toIndex >= 0) setClosed(false);
        }}
        onChange={(index) => setClosed(index === -1)}
        containerStyle={styles.sheet}
        backgroundStyle={styles.background}
        handleIndicatorStyle={styles.handle}
      >
        <BottomSheetView style={styles.content}>
          {selection ? (
            <>
              <Text style={styles.category}>
                {mapSelectionCategory(selection.adminLevel)}
              </Text>
              <View style={styles.titleRow}>
                <Text style={styles.title}>
                  {content?.name ?? selection.name}
                </Text>
                {selection.adminLevel !== 'ecoregion' ? (
                  <FavoriteHeartButton
                    placeId={favoritePlaceIdFromSelection(selection)}
                    size={26}
                  />
                ) : null}
              </View>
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
                Turn on labels or a Countries / Ecoregions basemap, then tap a
                place to see its name.
              </Text>
            </>
          )}
        </BottomSheetView>
      </BottomSheet>
      {closed ? (
        <ShowPanelButton
          label={
            selection
              ? (content?.name ?? selection.name)
              : 'Show panel'
          }
          onPress={() => {
            setClosed(false);
            bottomSheetRef.current?.snapToIndex(0);
          }}
        />
      ) : null}
    </>
  );
}

function mapSelectionCategory(adminLevel: AdminLabelLevel): string {
  switch (adminLevel) {
    case 'ecoregion':
      return 'ECOREGION';
    case 'country':
    case 'subunit':
      return 'COUNTRY';
    case 'wonder':
      return 'WONDER';
    default:
      return 'GEOGRAPHICAL REGION';
  }
}

/** Brings the sheet back after it has been dragged closed. */
function ShowPanelButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Show panel for ${label}`}
      style={({ pressed }) => [styles.button, styles.reopen, pressed && styles.pressed]}
      onPress={onPress}
    >
      <Text style={styles.reopenText} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reopen: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    maxWidth: '88%',
    paddingHorizontal: 24,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 0,
    zIndex: 16,
    elevation: 16,
  },
  reopenText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
    textAlign: 'center',
  },
  pressed: {
    backgroundColor: '#395940',
  },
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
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
