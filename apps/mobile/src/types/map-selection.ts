export function pressedCenter(
  feature: GeoJSON.Feature | undefined,
  fallback: [number, number],
): [number, number] {
  const geometry = feature?.geometry;

  if (
    geometry?.type === 'Point' &&
    typeof geometry.coordinates[0] === 'number' &&
    typeof geometry.coordinates[1] === 'number'
  ) {
    return [geometry.coordinates[0], geometry.coordinates[1]];
  }

  return fallback;
}

export function destinationKey(selection: MapSelection): string {
  switch (selection.type) {
    case 'wonder':
      return `wonder:${selection.id}`;
    case 'region':
      return `region:${selection.id}`;
    case 'point':
      return `point:${selection.name}`;
    case 'pin':
      return `pin:${selection.id}`;
  }
}

export type MapSelection =
  | {
      type: 'wonder';
      id: string;
      name: string;
      center: [number, number];
    }
  | {
      type: 'point';
      name: string;
      center: [number, number];
    }
  | {
      type: 'region';
      name: string;
      id: number | string;
      center: [number, number];
    }
  | {
      type: 'pin';
      id: number;
      name: string;
      description: string;
      photoUri: string | null;
      center: [number, number];
    };
