import { expect, test } from "bun:test";

import { Vertex3 } from "../primitives/vertex3.ts";
import { Vector4 } from "../vector4";
import { getBounds, Mesh } from ".";

test("is visible without transforms: the default scale is 1", () => {
  const mesh = new Mesh({ vertices: [new Vertex3(1, 2, 3)], indices: [] });

  expect(mesh.worldVertices).toEqual([new Vertex3(1, 2, 3)]);
});

test("world vertices are rotated, then scaled, then moved", () => {
  const mesh = new Mesh({
    vertices: [new Vertex3(1, 0, 0)],
    indices: [],
    transforms: {
      rotation: new Vector4(0, 0, 90),
      scale: new Vector4(1, 5, 1),
      position: new Vector4(10, 0, 0),
    },
  });

  const [{ x, y, z }] = mesh.worldVertices;
  expect(x).toBeCloseTo(10, 10);
  expect(y).toBeCloseTo(5, 10);
  expect(z).toBeCloseTo(0, 10);
});

test("bakeRotation turns only its own mesh and keeps transforms", () => {
  const vertices = [new Vertex3(0, 0, 1)];
  const mesh = new Mesh({ vertices, indices: [] });
  const neighbour = new Mesh({ vertices, indices: [] });

  mesh.bakeRotation(-90, 0, 0);

  expect(mesh.vertices[0].y).toBeCloseTo(1, 10);
  expect(mesh.vertices[0].z).toBeCloseTo(0, 10);
  expect(mesh.transforms.rotation).toEqual(new Vector4(0, 0, 0));
  expect(neighbour.vertices[0]).toEqual(new Vertex3(0, 0, 1));
});

test("getBounds finds the box and its center", () => {
  expect(getBounds([new Vertex3(-1, 4, 0), new Vertex3(3, 0, 0), new Vertex3(0, 2, -6)])).toEqual({
    min: new Vertex3(-1, 0, -6),
    max: new Vertex3(3, 4, 0),
    center: new Vertex3(1, 2, -3),
  });
});
