import { Mesh } from "@/mesh";
import { Vector4 } from "@/vector4";

const vertices = [
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
];

const indices: [number, number, number][] = [
  [0, 1, 2],
  [2, 3, 0],
  [5, 4, 7],
  [7, 6, 5],
  [4, 0, 3],
  [3, 7, 4],
  [1, 5, 6],
  [6, 2, 1],
  [3, 2, 6],
  [6, 7, 3],
  [4, 5, 1],
  [1, 0, 4],
];

export const cube = new Mesh({
  vertices,
  indices,
  name: "cube1 z = 0",
  styles: {
    stroke: "black",
    fill: "blue",
  },
  transforms: {
    position: new Vector4(-12, 0, 12),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube2 = new Mesh({
  vertices,
  indices,
  name: "cube1 z = 10",
  styles: {
    stroke: "black",
    fill: "red",
  },
  transforms: {
    position: new Vector4(12, 0, 12),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube3 = new Mesh({
  vertices,
  indices,
  name: "cube1 z = 10",
  styles: {
    stroke: "black",
    fill: "green",
  },
  transforms: {
    position: new Vector4(0, 0, -2),
    scale: new Vector4(5, 5, 5),
  },
});
