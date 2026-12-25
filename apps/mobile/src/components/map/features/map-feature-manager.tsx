import { Fragment } from 'react';

import type {
  MapFeature,
  MapFeatureContext,
} from '@/components/map/features/map-feature';
import { REGISTERED_MAP_FEATURES } from '@/components/map/features/registered-features';

type MapFeatureManagerProps = {
  context: MapFeatureContext;
  features?: readonly MapFeature[];
};

/** Draws registered map features in `order`. */
export function MapFeatureManager({
  context,
  features = REGISTERED_MAP_FEATURES,
}: MapFeatureManagerProps) {
  const ordered = [...features].sort((left, right) => left.order - right.order);

  return (
    <>
      {ordered.map((feature) => (
        <Fragment key={feature.id}>{feature.render(context)}</Fragment>
      ))}
    </>
  );
}
