import { describe, expect, test } from "bun:test";

import { Camera, fitCameraToMesh } from "../camera";
import { DirectionLight } from "../light";
import { Mesh, MeshOptions } from "../mesh";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Scene } from "../scene";
import { Vector4 } from "../vector4";
import { buildFrame, Frame } from "./frame.ts";

const SIZE = 100;

function createSquare(z: number, options: MeshOptions = {}): Mesh {
  return new Mesh({
    vertices: [new Vertex3(-1, -1, z), new Vertex3(1, -1, z), new Vertex3(1, 1, z), new Vertex3(-1, 1, z)],
    indices: [
      [0, 1, 2],
      [2, 3, 0],
    ],
    ...options,
  });
}

function createBox(width: number, height: number, depth: number): Mesh {
  const vertices = [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y) => [-1, 1].map((z) => new Vertex3((x * width) / 2, (y * height) / 2, (z * depth) / 2))),
  );
  return new Mesh({
    vertices,
    bothSides: true,
    indices: [
      [0, 1, 3],
      [0, 3, 2],
      [4, 5, 7],
      [4, 7, 6],
      [0, 1, 5],
      [0, 5, 4],
      [2, 3, 7],
      [2, 7, 6],
    ],
  });
}

function createScene(...meshes: Mesh[]): Scene {
  const scene = new Scene();
  meshes.forEach((mesh) => scene.add(mesh));
  return scene;
}

function createCamera(z = 10): Camera {
  const camera = new Camera(90, 1, 1, 100);
  camera.setPosition(0, 0, z);
  return camera;
}

function getCoordinates(frame: Frame): [x: number, y: number][] {
  return frame.objects
    .flatMap(({ paths }) => paths)
    .flatMap(({ d }) => [...d.matchAll(/[ML](\S+?) ([^MLZ]+)/g)])
    .map(([, x, y]) => [Number(x), Number(y)]);
}

// These tests run without a DOM, so they also prove that a frame doesn't need one.
describe("buildFrame", () => {
  test("merges triangles that don't overlap into one path with styles of the mesh", () => {
    const mesh = createSquare(0, { styles: { fill: "red" } });
    const frame = buildFrame(createScene(mesh), createCamera(), SIZE, SIZE);

    expect(frame).toMatchObject({ width: SIZE, height: SIZE });
    expect(frame.objects).toHaveLength(1);
    expect(frame.objects[0].id).toBe(mesh.id);
    expect(frame.objects[0].paths).toHaveLength(1);
    expect(frame.objects[0].paths[0].styles).toEqual({ fill: "red" });
    expect(frame.objects[0].paths[0].d.match(/M[^Z]+Z/g)).toHaveLength(2);
  });

  test("shades the sides of a mesh by the lights of the scene", () => {
    const roof = new Mesh({
      vertices: [new Vertex3(-2, 0, 0), new Vertex3(0, 0, 2), new Vertex3(2, 0, 0), new Vertex3(0, 2, 0)],
      indices: [
        [0, 1, 3],
        [1, 2, 3],
      ],
      material: { color: [1, 1, 1] },
    });
    const scene = createScene(roof);
    const getFills = () =>
      buildFrame(scene, createCamera(), SIZE, SIZE).objects[0].paths.map(({ styles }) => styles?.fill);

    expect(getFills()).toEqual(["#ffffff"]);

    const light = new DirectionLight(new Vector4(1, 0, 0));
    scene.add(light);
    const [left, right] = getFills();
    expect(left).not.toBe("#000000");
    expect(right).toBe("#000000");

    scene.removeObject(light);
    expect(getFills()).toEqual(["#ffffff"]);
  });

  test("draws far meshes first", () => {
    const near = createSquare(0, { transforms: { position: new Vector4(0, 0, 5) } });
    const far = createSquare(0, { transforms: { position: new Vector4(0, 0, -5) } });

    const ids = (camera: Camera) =>
      buildFrame(createScene(near, far), camera, SIZE, SIZE).objects.map((object) => object.id);

    expect(ids(createCamera(10))).toEqual([far.id, near.id]);
    expect(ids(createCamera(-10))).toEqual([near.id, far.id]);
  });

  test("puts overlapping triangles of a mesh to different paths, far ones first", () => {
    const mesh = new Mesh({
      vertices: [0, 5].flatMap((z) => [new Vertex3(0, 0, z), new Vertex3(2, 0, z), new Vertex3(0, 2, z)]),
      indices: [
        [3, 4, 5],
        [0, 1, 2],
      ],
    });
    const { paths } = buildFrame(createScene(mesh), createCamera(), SIZE, SIZE).objects[0];

    expect(paths).toHaveLength(2);
    expect(new Set(paths.map(({ id }) => id)).size).toBe(2);
    // 2 units take 10px at the distance of 10 and 20px at the distance of 5.
    expect(paths.map(({ d }) => Math.round(Number(d.match(/L(\S+)/)![1])))).toEqual([60, 70]);
  });

  test("keeps an invisible mesh without paths", () => {
    const behind = createSquare(50);

    expect(buildFrame(createScene(behind), createCamera(), SIZE, SIZE).objects).toEqual([{ id: behind.id, paths: [] }]);
  });
});

describe("fitCameraToMesh", () => {
  test.each([
    ["tall", createBox(2, 40, 1)],
    ["wide", createBox(40, 2, 5)],
  ])("keeps a %s mesh on the screen while it spins", (_, mesh) => {
    const [width, height] = [300, 200];
    mesh.transforms.position = new Vector4(7, -3, 20);
    const camera = new Camera(50, width / height, 0.1, 1000);
    fitCameraToMesh(camera, mesh, 1.6);

    let maxFill = 0;
    for (let angle = 0; angle < 360; angle += 15) {
      mesh.transforms.rotation.y = angle;
      const points = getCoordinates(buildFrame(createScene(mesh), camera, width, height));
      expect(points.length).toBeGreaterThan(0);

      for (const [x, y] of points) {
        const fill = Math.max(Math.abs((2 * x) / width - 1), Math.abs((2 * y) / height - 1));
        maxFill = Math.max(maxFill, fill);
      }
    }

    // A clipped mesh would reach exactly 1.
    expect(maxFill).toBeLessThan(0.99);
    expect(maxFill).toBeGreaterThan(0.5);
  });
});
