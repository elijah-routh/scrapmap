import { Pressable, StyleSheet, View } from 'react-native';

import { FavoriteHeartButton } from '@/components/account/favorite-heart-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

type BrowseListRowProps = {
  title: string;
  subtitle?: string;
  placeId: string;
  onPress: () => void;
};

export function BrowseListRow({
  title,
  subtitle,
  placeId,
  onPress,
}: BrowseListRowProps) {
  return (
    <ThemedView style={styles.row}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.mainPress, pressed && styles.pressed]}
      >
        <View style={styles.textBlock}>
          <ThemedText type="smallBold">{title}</ThemedText>
          {subtitle ? (
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
      </Pressable>
      <FavoriteHeartButton placeId={placeId} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128,128,128,0.25)',
  },
  mainPress: {
    flex: 1,
    paddingVertical: Spacing.three,
    paddingLeft: Spacing.four,
  },
  textBlock: {
    gap: Spacing.one,
    paddingRight: Spacing.two,
  },
  pressed: {
    opacity: 0.88,
  },
});