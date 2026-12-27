/** Diameter of a point, with its outline. */
export const SIZE = 10;
/** Size of the squares that the plot is divided into to find points that overlap. */
const CELL = SIZE / 2;

/**
 * Paths that draw points as lines without a length, whose round ends are circles. Points that
 * overlap are in different paths, in the order of the data, so that each has an outline.
 *
 * One unit is a tenth of a pixel, because whole numbers are much faster to write.
 */
export function layersOf(points: readonly { x: number; y: number }[], width: number): string[] {
  const columns = Math.ceil((width + SIZE) / CELL) + 1;
  // How many layers there are at each square.
  const heights: number[] = [];
  const layers: string[] = [];
  for (const { x, y } of points) {
    const [left, right] = [Math.floor(x / CELL), Math.floor((x + SIZE) / CELL)];
    const [top, bottom] = [Math.floor(y / CELL), Math.floor((y + SIZE) / CELL)];
    let layer = 0;
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        layer = Math.max(layer, heights[row * columns + column] ?? 0);
      }
    }
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        heights[row * columns + column] = layer + 1;
      }
    }
    layers[layer] = `${layers[layer] ?? ''}M${Math.round(x * 10)},${Math.round(y * 10)}h0`;
  }
  return layers;
}
