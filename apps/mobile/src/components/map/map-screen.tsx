import { useEffect, useState } from 'react';
import { Alert, View, Text, StyleSheet } from 'react-native';

import { WorldMap } from '../world-map';
import { MapFilterBar, selectionMatchesFilter, type MapFilter } from './map-filter-bar';
import { MapControls } from './map-controls';
import { MapBottomPanel } from './map-bottom-panel';
import { PinDraftForm } from './pin-draft-form';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { useMapSelection } from '@/hooks/use-map-selection';
import { usePins } from '@/hooks/use-pins';
import { useStars } from '@/hooks/use-stars';
import { destinationKey } from '@/types/map-selection';
import type { UserPin } from '@/types/user-pin';

export function MapScreen() {
  const { selection, setSelection } = useMapSelection();

  const [isPlacingPin, setIsPlacingPin] = useState(false);
  const [draftPin, setDraftPin] = useState<[number, number] | null>(null);
  const [editingPin, setEditingPin] = useState<UserPin | null>(null);
  const [mapFilter, setMapFilter] = useState<MapFilter>('Explore');
  const { pins, addPin, editPin, removePin } = usePins();
  const { stars, refreshStars, toggleStar } = useStars();
  const selectedIsStarred = selection
    ? stars.some((star) => star.key === destinationKey(selection))
    : false;

  useEffect(() => {
    if (!selectionMatchesFilter(selection, mapFilter)) {
      setSelection(null);
    }
  }, [mapFilter, selection, setSelection]);

  function handlePlacePin(lngLat: [number, number]) {
    setDraftPin(lngLat);
    setIsPlacingPin(false);
  }

  function cancelDraft() {
    setDraftPin(null);
    setIsPlacingPin(false);
  }

  return (
    <View style={styles.container}>

      {/* Background Map */}
      <WorldMap
        selection={selection}
        onSelectFeature={setSelection}
        isPlacingPin={isPlacingPin}
        draftPin={draftPin}
        pins={mapFilter === 'Wonders' ? [] : pins}
        mapFilter={mapFilter}
        onPlacePin={handlePlacePin}
      />

      {/* Floating UI */}
      <View style={styles.topContainer}>
        <MapFilterBar selected={mapFilter} onSelect={setMapFilter} />
      </View>

      <View style={styles.controlsContainer}>
        <MapControls
          isCreating={isPlacingPin}
          onCreatePress={() => {
            if (isPlacingPin) {
              setIsPlacingPin(false);
              return;
            }

            setEditingPin(null);
            setDraftPin(null);
            setIsPlacingPin(true);
          }}
        />
      </View>

      {/* Gorhom bottom sheet */}
      <MapBottomPanel
        selection={selection}
        isPlacingPin={isPlacingPin || draftPin !== null || editingPin !== null}
        isStarred={selectedIsStarred}
        onToggleStar={() => {
          if (selection) {
            void toggleStar(selection);
          }
        }}
        onClearSelection={() => setSelection(null)}
        onEditPin={() => {
          if (selection?.type !== 'pin') {
            return;
          }

          const pin = pins.find((item) => item.id === selection.id);
          if (pin) {
            setEditingPin(pin);
          }
        }}
        onDeletePin={() => {
          if (selection?.type !== 'pin') {
            return;
          }

          const pinId = selection.id;
          Alert.alert('Delete pin', 'Remove this pin?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                void removePin(pinId).then(() => {
                  setSelection(null);
                  void refreshStars();
                });
              },
            },
          ]);
        }}
      />

      {/* place pin message */}
      {isPlacingPin && (
        <View style={styles.placeHint}>
          <Text>Tap the map to place a pin</Text>
        </View>
      )}

      {draftPin && (
        <PinDraftForm
          onCancel={cancelDraft}
          onSave={async (pin) => {
            await addPin({
              ...pin,
              longitude: draftPin[0],
              latitude: draftPin[1],
            });
            setDraftPin(null);
          }}
        />
      )}

      {editingPin && (
        <PinDraftForm
          key={editingPin.id}
          title="Edit pin"
          initialName={editingPin.name}
          initialDescription={editingPin.description}
          initialPhotoUri={editingPin.photoUri}
          onCancel={() => setEditingPin(null)}
          onSave={async (pin) => {
            const saved = await editPin(editingPin.id, pin);
            setSelection({
              type: 'pin',
              id: saved.id,
              name: saved.name,
              description: saved.description,
              photoUri: saved.photoUri,
              center: [saved.longitude, saved.latitude],
            });
            setEditingPin(null);
          }}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  topContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
  },

  controlsContainer: {
    position: 'absolute',
    right: 16,
    bottom: 180,
    zIndex: 10,
    elevation: 10,
  },

  placeHint: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: BottomTabInset + Spacing.three,
    zIndex: 20,
    elevation: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
});