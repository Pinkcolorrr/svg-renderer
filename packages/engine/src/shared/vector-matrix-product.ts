import { Vector4 } from "../vector4";
import { Matrix4x4 } from "./matrix-type.ts";

export function vectorMatrixProduct(vector4: Vector4, matrix: Matrix4x4) {
  const px = matrix;

  const xp = vector4.x * px[0][0] + vector4.y * px[0][1] + vector4.z * px[0][2] + vector4.w * px[0][3];
  const yp = vector4.x * px[1][0] + vector4.y * px[1][1] + vector4.z * px[1][2] + vector4.w * px[1][3];
  const zp = vector4.x * px[2][0] + vector4.y * px[2][1] + vector4.z * px[2][2] + vector4.w * px[2][3];
  const wp = vector4.x * px[3][0] + vector4.y * px[3][1] + vector4.z * px[3][2] + vector4.w * px[3][3];

  return new Vector4(xp, yp, zp, wp);
}
