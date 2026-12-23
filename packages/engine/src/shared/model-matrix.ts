import { Vector4 } from "../vector4";
import { degToRad } from "./deg-to-rad.ts";
import { Matrix4x4 } from "./matrix-type.ts";

export function scaleMatrix(scale: Vector4): Matrix4x4 {
  const { x: sx, y: sy, z: sz } = scale;
  return [
    [sx, 0, 0, 0],
    [0, sy, 0, 0],
    [0, 0, sz, 0],
    [0, 0, 0, 1],
  ];
}

export function translationMatrix(position: Vector4): Matrix4x4 {
  const { x: tx, y: ty, z: tz } = position;

  return [
    [1, 0, 0, tx],
    [0, 1, 0, ty],
    [0, 0, 1, tz],
    [0, 0, 0, 1],
  ];
}

export function rotationMatrixX(rx: number): Matrix4x4 {
  const rxDeg = degToRad(rx);
  const c = Math.cos(rxDeg);
  const s = Math.sin(rxDeg);
  return [
    [1, 0, 0, 0],
    [0, c, -s, 0],
    [0, s, c, 0],
    [0, 0, 0, 1],
  ];
}

export function rotationMatrixY(ry: number): Matrix4x4 {
  const ryDeg = degToRad(ry);

  const c = Math.cos(ryDeg);
  const s = Math.sin(ryDeg);
  return [
    [c, 0, s, 0],
    [0, 1, 0, 0],
    [-s, 0, c, 0],
    [0, 0, 0, 1],
  ];
}

export function rotationMatrixZ(rz: number): Matrix4x4 {
  const rzDeg = degToRad(rz);

  const c = Math.cos(rzDeg);
  const s = Math.sin(rzDeg);
  return [
    [c, -s, 0, 0],
    [s, c, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
}
