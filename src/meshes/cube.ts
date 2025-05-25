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
    fill: "black",
  },
  transforms: {
    position: new Vector4(0, 0, 0),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube2 = new Mesh({
  vertices,
  indices,
  name: "cube2 z = -20",
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(0, 0, -20),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube3 = new Mesh({
  vertices,
  indices,
  name: "cube3 z = -100",
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(0, 0, 20),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube4 = new Mesh({
  vertices,
  indices,
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(20, 0, 0),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube5 = new Mesh({
  vertices,
  indices,
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(-20, 0, 0),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube6 = new Mesh({
  vertices,
  indices,
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(0, 20, 0),
    scale: new Vector4(5, 5, 5),
  },
});

export const cube7 = new Mesh({
  vertices,
  indices,
  styles: {
    stroke: "gray",
    fill: "black",
  },
  transforms: {
    position: new Vector4(0, -20, 0),
    scale: new Vector4(5, 5, 5),
  },
});
