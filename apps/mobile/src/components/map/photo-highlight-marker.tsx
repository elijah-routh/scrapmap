import { Image } from 'expo-image';
import { Marker } from '@maplibre/maplibre-react-native';
import { StyleSheet, Text, View } from 'react-native';

import type { MapSelection } from '@/types/map-selection';
import type { PhotoHighlight } from '@/utils/map/photo-highlights';

type PhotoHighlightMarkerProps = {
  highlight: PhotoHighlight;
  onPress: (selection: MapSelection) => void;
};

export function PhotoHighlightMarker({
  highlight,
  onPress,
}: PhotoHighlightMarkerProps) {
  return (
    <Marker
      lngLat={highlight.selection.center}
      anchor="bottom"
      onPress={(event) => {
        event.stopPropagation();
        onPress(highlight.selection);
      }}
    >
      <View collapsable={false} style={styles.wrap}>
        <View style={styles.card}>
          <Image
            source={highlight.photo}
            style={styles.photo}
            contentFit="cover"
            accessibilityLabel={highlight.selection.name}
          />
          <Text numberOfLines={1} style={styles.name}>
            {highlight.selection.name}
          </Text>
        </View>
        <View style={styles.pointer} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 18,
  },

  card: {
    width: 96,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 4,
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },

  photo: {
    width: '100%',
    height: 64,
    borderRadius: 7,
    backgroundColor: '#E8E4DC',
  },

  name: {
    marginTop: 4,
    marginBottom: 2,
    paddingHorizontal: 2,
    fontSize: 11,
    fontWeight: '600',
    color: '#26352A',
  },

  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
  },
});
