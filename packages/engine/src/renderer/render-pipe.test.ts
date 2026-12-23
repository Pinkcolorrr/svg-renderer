import { describe, expect, test } from "bun:test";

import { Camera } from "../camera";
import { Mesh } from "../mesh";
import { Triangle2 } from "../primitives/triangle2.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Vector4 } from "../vector4";
import { RenderPipe } from "./render-pipe.ts";

const SIZE = 100;

// The camera stands at z = 10 and looks at the origin, so 20 world units fit the 100px screen at z = 0.
function project(vertices: Vertex3[], bothSides = false): Triangle2[] {
  const camera = new Camera(90, 1, 1, 100);
  camera.setPosition(0, 0, 10);
  const mesh = new Mesh({
    vertices,
    indices: [[0, 1, 2]],
    bothSides,
    transforms: { scale: new Vector4(1, 1, 1) },
  });

  return new RenderPipe(mesh, camera, SIZE, SIZE).run();
}

function totalArea(triangles: Triangle2[]): number {
  return triangles.reduce((sum, triangle) => sum + triangle.area, 0);
}

describe("projection", () => {
  test("puts a visible triangle on the screen as is", () => {
    const [triangle, ...rest] = project([new Vertex3(0, 0, 0), new Vertex3(4, 0, 0), new Vertex3(0, 4, 0)]);

    expect(rest).toEqual([]);
    [
      [50, 50],
      [70, 50],
      [50, 30],
    ].forEach(([x, y], i) => {
      expect(triangle.points[i].x).toBeCloseTo(x, 8);
      expect(triangle.points[i].y).toBeCloseTo(y, 8);
    });
  });

  test("culls back faces unless the mesh is two-sided", () => {
    const backFace = [new Vertex3(0, 0, 0), new Vertex3(0, 4, 0), new Vertex3(4, 0, 0)];

    expect(project(backFace)).toHaveLength(0);
    expect(project(backFace, true)).toHaveLength(1);
  });
});

test("shares vertices between triangles of a mesh", () => {
  const mesh = new Mesh({
    vertices: [new Vertex3(0, 0, 0), new Vertex3(4, 0, 0), new Vertex3(4, 4, 0), new Vertex3(0, 4, 0)],
    indices: [
      [0, 1, 2],
      [2, 3, 0],
    ],
  });
  const camera = new Camera(90, 1, 1, 100);
  camera.setPosition(0, 0, 10);
  const [first, second] = new RenderPipe(mesh, camera, SIZE, SIZE).run();

  expect(first.points[0]).toBe(second.points[2]);
  expect(first.points[2]).toBe(second.points[0]);
});

describe("clipping", () => {
  test("drops a triangle outside of the screen", () => {
    expect(project([new Vertex3(20, 0, 0), new Vertex3(24, 0, 0), new Vertex3(20, 4, 0)])).toHaveLength(0);
  });

  test("drops a triangle behind the camera", () => {
    expect(project([new Vertex3(0, 0, 20), new Vertex3(4, 0, 20), new Vertex3(0, 4, 20)], true)).toHaveLength(0);
  });

  test("drops a triangle closer than the near plane or farther than the far one", () => {
    expect(project([new Vertex3(0, 0, 9.5), new Vertex3(0.1, 0, 9.5), new Vertex3(0, 0.1, 9.5)])).toHaveLength(0);
    expect(project([new Vertex3(0, 0, -95), new Vertex3(4, 0, -95), new Vertex3(0, 4, -95)])).toHaveLength(0);
  });

  test("cuts a triangle by the screen edge", () => {
    // The right half of the base sticks out: only x <= 10 stays.
    const triangles = project([new Vertex3(0, 0, 0), new Vertex3(20, 0, 0), new Vertex3(0, 8, 0)]);

    expect(triangles).toHaveLength(2);
    expect(totalArea(triangles)).toBeCloseTo((80 - 20) * 25, 6);
    for (const { x } of triangles.flatMap((triangle) => triangle.points)) {
      expect(x).toBeLessThanOrEqual(SIZE + 1e-9);
    }
  });

  test("fills the screen when a triangle covers all of it", () => {
    const triangles = project([new Vertex3(-100, -100, 0), new Vertex3(100, -100, 0), new Vertex3(0, 200, 0)]);

    expect(totalArea(triangles)).toBeCloseTo(SIZE * SIZE, 6);
  });

  test("cuts a triangle that goes behind the camera", () => {
    const triangles = project([new Vertex3(-4, -2, 0), new Vertex3(4, -2, 0), new Vertex3(0, -2, 30)], true);

    expect(triangles.length).toBeGreaterThan(0);
    for (const { x, y } of triangles.flatMap((triangle) => triangle.points)) {
      expect(x).toBeWithin(-1e-6, SIZE + 1e-6);
      expect(y).toBeWithin(-1e-6, SIZE + 1e-6);
    }
  });

  test("tells the front side of a triangle that goes behind the camera", () => {
    // A floor below the camera: its upper side is visible.
    const [a, b, c] = [new Vertex3(-4, -2, 0), new Vertex3(4, -2, 0), new Vertex3(0, -2, 30)];

    expect(project([a, c, b]).length).toBeGreaterThan(0);
    expect(project([a, b, c])).toHaveLength(0);
  });
});
