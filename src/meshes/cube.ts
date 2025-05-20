import { Mesh } from "@/mesh";
import { Vector3 } from "@/vector3";

export const cube = new Mesh({
  vertices: [
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 },
    { x: -1, y: 1, z: 1 },
    { x: -1, y: -1, z: -1 },
    { x: 1, y: -1, z: -1 },
    { x: 1, y: 1, z: -1 },
    { x: -1, y: 1, z: -1 },
  ],
  indices: [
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
  ],
  styles: {
    stroke: "gray",
    fill: "#05052a",
  },
  transforms: {
    rotation: new Vector3(0, 0, 0),
    position: new Vector3(0, 0, -200),
    scale: new Vector3(20, 20, 20),
  },
});
