import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { useFavorites } from '@/contexts/favorites-context';
import { useTheme } from '@/hooks/use-theme';

type FavoriteHeartButtonProps = {
  placeId: string;
  size?: number;
  hitSlop?: number;
};

export function FavoriteHeartButton({
  placeId,
  size = 22,
  hitSlop = 8,
}: FavoriteHeartButtonProps) {
  const theme = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(placeId);
  const tint = active ? '#e5484d' : theme.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? 'Remove from favorites' : 'Add to favorites'}
      hitSlop={hitSlop}
      onPress={() => {
        void toggleFavorite(placeId);
      }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <SymbolView
        name={{
          ios: active ? 'heart.fill' : 'heart',
          android: active ? 'favorite' : 'favorite_border',
        }}
        size={size}
        tintColor={tint}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});