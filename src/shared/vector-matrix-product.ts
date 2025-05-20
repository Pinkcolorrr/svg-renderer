import { Vertex3 } from "@/primitives/vertex3.ts";
import { Vector3 } from "@/vector3";

import { Matrix4x4 } from "./matrix-type.ts";

export function vectorMatrixProduct(vert3: Vertex3, matrix: Matrix4x4) {
  const px = matrix;

  const xp = vert3.x * px[0][0] + vert3.y * px[0][1] + vert3.z * px[0][2] + px[0][3];
  const yp = vert3.x * px[1][0] + vert3.y * px[1][1] + vert3.z * px[1][2] + px[1][3];
  const zp = vert3.x * px[2][0] + vert3.y * px[2][1] + vert3.z * px[2][2] + px[2][3];
  const wp = vert3.x * px[3][0] + vert3.y * px[3][1] + vert3.z * px[3][2] + px[3][3];

  return new Vector3(xp / wp, yp / wp, zp / wp);
}
