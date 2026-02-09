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
    stroke: "gray",
    fill: "red",
  },
  transforms: {
    position: new Vector4(0, 0, 0),
    scale: new Vector4(5, 5, 5),
  },
});

export const tri = new Mesh({
  vertices: [
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
  ],
  indices: [
    [0, 1, 2],
    [1, 0, 3],
    // [1, 2, 3],
    // [1, 2, 3],
  ],
  transforms: {
    scale: new Vector4(5, 5, 5),
  },
  styles: {
    fill: "red",
    stroke: "black",
  },
});
