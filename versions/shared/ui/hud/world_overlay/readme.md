# World overlays

Enhanced drop labels share a screen-space placement pass.
The pass keeps labels apart, prioritizes valuable drops, and parks
labels when there is no room nearby. Sizes are measured on resize.

Classic rendering uses the original world labels.

## Tests

The layout tests cover collisions, priority, viewport edges and stable ordering.
