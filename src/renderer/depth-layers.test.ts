import { describe, expect, test } from "bun:test";

import { Triangle2 } from "@/primitives/triangle2.ts";
import { Vertex3 } from "@/primitives/vertex3.ts";
import { splitToDepthLayers } from "@/renderer/depth-layers.ts";

type Point = [x: number, y: number, z: number];

function triangle(...points: [Point, Point, Point]): Triangle2 {
  const [a, b, c] = points.map((point) => new Vertex3(...point));
  return new Triangle2(a, b, c);
}

function flat(x: number, y: number, z: number, size = 20): Triangle2 {
  return triangle([x, y, z], [x + size, y, z], [x, y + size, z]);
}

describe("splitToDepthLayers", () => {
  test("returns nothing for an empty scene", () => {
    expect(splitToDepthLayers([])).toEqual([]);
  });

  test("puts triangles that don't overlap to one layer", () => {
    const triangles = [flat(0, 0, 0.1), flat(100, 0, 0.9), flat(0, 100, 0.5)];

    expect(splitToDepthLayers(triangles)).toEqual([triangles]);
  });

  test("orders overlapping triangles from back to front", () => {
    const near = flat(0, 0, 0.1);
    const middle = flat(1, 1, 0.5);
    const far = flat(2, 2, 0.9);

    expect(splitToDepthLayers([middle, near, far])).toEqual([[far], [middle], [near]]);
  });

  test("keeps triangles with a shared edge in one layer", () => {
    const left = triangle([0, 0, 0.1], [0, 30, 0.1], [30, 0, 0.5]);
    const right = triangle([30, 30, 0.9], [0, 30, 0.1], [30, 0, 0.5]);

    expect(splitToDepthLayers([left, right])).toHaveLength(1);
  });

  test("compares depth where triangles overlap, not at their centers", () => {
    // On average the long one is closer, but under the small one it is farther.
    const long = triangle([0, 0, 0.9], [0, 10, 0.9], [1000, 5, 0]);
    const small = triangle([5, 2, 0.7], [5, 8, 0.7], [15, 5, 0.7]);

    expect(splitToDepthLayers([small, long])).toEqual([[long], [small]]);
  });

  test("doesn't depend on the winding", () => {
    const near = triangle([0, 0, 0.1], [0, 20, 0.1], [20, 0, 0.1]);
    const far = triangle([0, 0, 0.9], [20, 0, 0.9], [0, 20, 0.9]);

    expect(splitToDepthLayers([near, far])).toEqual([[far], [near]]);
  });

  test("drops triangles seen edge-on", () => {
    expect(splitToDepthLayers([triangle([0, 0, 0], [10, 10, 0.5], [20, 20, 1])])).toEqual([]);
  });

  test("keeps every triangle once when they overlap cyclically", () => {
    // Three long triangles laid on each other like a pinwheel.
    const blades = [0, 120, 240].map((degrees) => {
      const angle = (degrees * Math.PI) / 180;
      const rotate = (x: number, y: number, z: number): Point => [
        x * Math.cos(angle) - y * Math.sin(angle),
        x * Math.sin(angle) + y * Math.cos(angle),
        z,
      ];
      return triangle(rotate(-60, 20, 0), rotate(-60, 30, 0), rotate(60, 25, 1));
    });

    const layers = splitToDepthLayers(blades);

    expect(layers.length).toBeGreaterThan(1);
    expect(layers.flat()).toHaveLength(3);
    expect(new Set(layers.flat())).toEqual(new Set(blades));
  });
});
