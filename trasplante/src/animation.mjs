export function createVisibilityTracker() {
  const regions = new Set();
  return {
    update(region, visible) {
      if (visible) regions.add(region);
      else regions.delete(region);
      return regions.size > 0;
    },
  };
}

export function canAnimate({ reduced, playing, visible, onScreen }) {
  return !reduced && playing && visible && onScreen;
}
