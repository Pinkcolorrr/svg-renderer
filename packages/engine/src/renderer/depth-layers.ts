import { Triangle2 } from "../primitives/triangle2.ts";
import { Vertex3 } from "../primitives/vertex3.ts";

const CELL_SIZE = 8;
// Neighbours sharing an edge "overlap" by rounding errors only, such overlaps must not affect the order.
const MIN_OVERLAP_AREA = 1e-3;
const MIN_DEPTH_DIFFERENCE = 1e-12;
// Twice the area in pixels. A triangle seen edge-on covers nothing, and its depth can't be calculated.
const MIN_WINDING = 1e-6;

interface Point {
  x: number;
  y: number;
}

interface Item {
  triangle: Triangle2;
  points: Vertex3[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  depth: number;
  // Depth is linear in screen space: z = dzdx * x + dzdy * y + z0
  dzdx: number;
  dzdy: number;
  z0: number;
}

/**
 * Splits projected triangles into layers ordered from back to front.
 *
 * Triangles of one layer never overlap each other on the screen, and every triangle lies in a layer
 * above all the triangles it covers. Sorting by average depth can't guarantee that: the center of a long
 * triangle says nothing about its depth at the place where it crosses a small one.
 */
export function splitToDepthLayers(triangles: Triangle2[]): Triangle2[][] {
  const items = triangles.map(createItem).filter((item) => item !== null);
  const { inFront, behindCount } = buildOcclusionGraph(items);

  const layers: Triangle2[][] = [];
  const placed = new Uint8Array(items.length);
  let placedCount = 0;
  let current = items.map((_, i) => i).filter((i) => behindCount[i] === 0);

  while (placedCount < items.length) {
    if (current.length === 0) {
      // Triangles overlap cyclically, no exact order exists without splitting them: break the cycle at the farthest one.
      current = [findFarthest(items, placed)];
    }

    const next: number[] = [];
    for (const i of current) {
      placed[i] = 1;
    }
    for (const i of current) {
      for (const j of inFront[i]) {
        behindCount[j]--;
        if (behindCount[j] === 0 && !placed[j]) {
          next.push(j);
        }
      }
    }

    layers.push(current.map((i) => items[i].triangle));
    placedCount += current.length;
    current = next;
  }

  return layers;
}

function createItem(triangle: Triangle2): Item | null {
  const [a, b, c] = triangle.points as Vertex3[];
  const winding = cross(a, b, c);
  if (Math.abs(winding) < MIN_WINDING) {
    return null;
  }

  const dzdx = ((b.z - a.z) * (c.y - a.y) - (c.z - a.z) * (b.y - a.y)) / winding;
  const dzdy = ((c.z - a.z) * (b.x - a.x) - (b.z - a.z) * (c.x - a.x)) / winding;

  return {
    triangle,
    points: winding > 0 ? [a, b, c] : [a, c, b],
    minX: Math.min(a.x, b.x, c.x),
    maxX: Math.max(a.x, b.x, c.x),
    minY: Math.min(a.y, b.y, c.y),
    maxY: Math.max(a.y, b.y, c.y),
    depth: (a.z + b.z + c.z) / 3,
    dzdx,
    dzdy,
    z0: a.z - dzdx * a.x - dzdy * a.y,
  };
}

function buildOcclusionGraph(items: Item[]) {
  const inFront: number[][] = items.map(() => []);
  const behindCount = new Uint32Array(items.length);
  const { cells, getCellIndex } = createGrid(items);

  items.forEach((item, i) => {
    const lastCol = toCell(item.maxX);
    const lastRow = toCell(item.maxY);

    for (let row = toCell(item.minY); row <= lastRow; row++) {
      for (let col = toCell(item.minX); col <= lastCol; col++) {
        const index = getCellIndex(col, row);
        const cell = (cells[index] ??= []);

        for (const j of cell) {
          const other = items[j];
          const minX = Math.max(item.minX, other.minX);
          const minY = Math.max(item.minY, other.minY);
          // A pair may share many cells, handle it only in the first common one.
          if (toCell(minX) !== col || toCell(minY) !== row) {
            continue;
          }
          if (minX >= Math.min(item.maxX, other.maxX) || minY >= Math.min(item.maxY, other.maxY)) {
            continue;
          }

          const order = compareDepth(item, other);
          if (order > 0) {
            inFront[i].push(j);
            behindCount[j]++;
          } else if (order < 0) {
            inFront[j].push(i);
            behindCount[i]++;
          }
        }
        cell.push(i);
      }
    }
  });

  return { inFront, behindCount };
}

function createGrid(items: Item[]) {
  let [minCol, minRow, maxCol, maxRow] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const item of items) {
    minCol = Math.min(minCol, toCell(item.minX));
    minRow = Math.min(minRow, toCell(item.minY));
    maxCol = Math.max(maxCol, toCell(item.maxX));
    maxRow = Math.max(maxRow, toCell(item.maxY));
  }

  const colCount = maxCol - minCol + 1;
  const cells: (number[] | undefined)[] = items.length > 0 ? new Array(colCount * (maxRow - minRow + 1)) : [];

  return { cells, getCellIndex: (col: number, row: number) => (row - minRow) * colCount + (col - minCol) };
}

/** Positive when `a` is behind `b`, negative when it is in front, 0 when their order doesn't matter. */
function compareDepth(a: Item, b: Item): number {
  if (hasSeparatingEdge(a.points, b.points) || hasSeparatingEdge(b.points, a.points)) {
    return 0;
  }

  const center = getOverlapCenter(a.points, b.points);
  if (!center) {
    return 0;
  }

  const difference = (a.dzdx - b.dzdx) * center.x + (a.dzdy - b.dzdy) * center.y + (a.z0 - b.z0);
  return Math.abs(difference) < MIN_DEPTH_DIFFERENCE ? 0 : difference;
}

function hasSeparatingEdge(edges: Point[], points: Point[]): boolean {
  for (let i = 0; i < 3; i++) {
    const from = edges[i];
    const to = edges[(i + 1) % 3];
    if (points.every((point) => cross(from, to, point) <= 0)) {
      return true;
    }
  }
  return false;
}

function getOverlapCenter(a: Point[], b: Point[]): Point | null {
  let polygon = a;

  for (let i = 0; i < 3; i++) {
    const from = b[i];
    const to = b[(i + 1) % 3];
    const clipped: Point[] = [];

    for (let k = 0; k < polygon.length; k++) {
      const curr = polygon[k];
      const next = polygon[(k + 1) % polygon.length];
      const currSide = cross(from, to, curr);
      const nextSide = cross(from, to, next);

      if (currSide >= 0) {
        clipped.push(curr);
      }
      if ((currSide > 0 && nextSide < 0) || (currSide < 0 && nextSide > 0)) {
        const t = currSide / (currSide - nextSide);
        clipped.push({ x: curr.x + (next.x - curr.x) * t, y: curr.y + (next.y - curr.y) * t });
      }
    }

    if (clipped.length < 3) {
      return null;
    }
    polygon = clipped;
  }

  let area = 0;
  for (let i = 1; i < polygon.length - 1; i++) {
    area += cross(polygon[0], polygon[i], polygon[i + 1]) / 2;
  }
  if (area < MIN_OVERLAP_AREA) {
    return null;
  }

  return {
    x: polygon.reduce((sum, point) => sum + point.x, 0) / polygon.length,
    y: polygon.reduce((sum, point) => sum + point.y, 0) / polygon.length,
  };
}

function findFarthest(items: Item[], placed: Uint8Array): number {
  let farthest = -1;
  for (let i = 0; i < items.length; i++) {
    if (!placed[i] && (farthest === -1 || items[i].depth > items[farthest].depth)) {
      farthest = i;
    }
  }
  return farthest;
}

function toCell(coordinate: number): number {
  return Math.floor(coordinate / CELL_SIZE);
}

function cross(a: Point, b: Point, c: Point): number {
  return (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
}
