import { Vertex3 } from "../primitives/vertex3.ts";

export function findVertexDistance(v1: Vertex3, v2: Vertex3) {
  return Math.abs(
    Math.sqrt((v2.x - v1.x) * (v2.x - v1.x) + (v2.y - v1.y) * (v2.y - v1.y) + (v2.z - v1.z) * (v2.z - v1.z)),
  );
}
