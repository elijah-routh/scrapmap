import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  addFavoritePlace,
  countFavorites,
  listFavoritePlaceIds,
  removeFavoritePlace,
  toggleFavoritePlace,
} from '@/content/favorites-database';

type FavoritesContextValue = {
  favoriteIds: Set<string>;
  favoriteCount: number;
  isFavorite: (placeId: string) => boolean;
  refreshFavorites: () => Promise<void>;
  toggleFavorite: (placeId: string) => Promise<boolean>;
  setFavorite: (placeId: string, favorite: boolean) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteCount, setFavoriteCount] = useState(0);

  const refreshFavorites = useCallback(async () => {
    const [ids, count] = await Promise.all([
      listFavoritePlaceIds(),
      countFavorites(),
    ]);
    setFavoriteIds(new Set(ids));
    setFavoriteCount(count);
  }, []);

  useEffect(() => {
    void refreshFavorites();
  }, [refreshFavorites]);

  const isFavorite = useCallback(
    (placeId: string) => favoriteIds.has(placeId),
    [favoriteIds],
  );

  const toggleFavorite = useCallback(
    async (placeId: string) => {
      const nowFavorite = await toggleFavoritePlace(placeId);
      await refreshFavorites();
      return nowFavorite;
    },
    [refreshFavorites],
  );

  const setFavorite = useCallback(
    async (placeId: string, favorite: boolean) => {
      if (favorite) {
        await addFavoritePlace(placeId);
      } else {
        await removeFavoritePlace(placeId);
      }
      await refreshFavorites();
    },
    [refreshFavorites],
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteCount,
      isFavorite,
      refreshFavorites,
      toggleFavorite,
      setFavorite,
    }),
    [
      favoriteCount,
      favoriteIds,
      isFavorite,
      refreshFavorites,
      setFavorite,
      toggleFavorite,
    ],
  );

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }

  return context;
}