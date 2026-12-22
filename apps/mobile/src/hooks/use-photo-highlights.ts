import { useEffect, useRef, useState } from 'react';

import {
  photoHighlightsForPool,
  randomSwapDelayMs,
  swapPhotoHighlights,
  type PhotoHighlight,
  type PhotoSource,
} from '@/utils/map/photo-highlights';

function photoIdentity(photo: PhotoSource): string | number {
  if (typeof photo === 'number' || typeof photo === 'string') {
    return photo;
  }

  if (photo && typeof photo === 'object' && 'uri' in photo && typeof photo.uri === 'string') {
    return photo.uri;
  }

  return '';
}

function sameHighlights(left: PhotoHighlight[], right: PhotoHighlight[]): boolean {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((item, index) => {
    const other = right[index];

    return (
      item.key === other.key &&
      item.selection.center[0] === other.selection.center[0] &&
      item.selection.center[1] === other.selection.center[1] &&
      photoIdentity(item.photo) === photoIdentity(other.photo)
    );
  });
}

export function usePhotoHighlights(pool: PhotoHighlight[]): PhotoHighlight[] {
  const [shown, setShown] = useState<PhotoHighlight[]>([]);
  const poolRef = useRef(pool);
  poolRef.current = pool;

  useEffect(() => {
    setShown((current) => {
      const next = photoHighlightsForPool(current, pool);
      return sameHighlights(current, next) ? current : next;
    });
  }, [pool]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      timer = setTimeout(() => {
        setShown((current) => {
          const next = swapPhotoHighlights(current, poolRef.current);
          return sameHighlights(current, next) ? current : next;
        });
        schedule();
      }, randomSwapDelayMs());
    };

    schedule();

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);

  return shown;
}
