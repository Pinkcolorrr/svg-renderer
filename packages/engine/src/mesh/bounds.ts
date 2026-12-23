import { Vertex3 } from "../primitives/vertex3.ts";

export interface Bounds {
  min: Vertex3;
  max: Vertex3;
  center: Vertex3;
}

export function getBounds(vertices: Vertex3[]): Bounds {
  const min = new Vertex3(Infinity, Infinity, Infinity);
  const max = new Vertex3(-Infinity, -Infinity, -Infinity);

  for (const { x, y, z } of vertices) {
    min.x = Math.min(min.x, x);
    min.y = Math.min(min.y, y);
    min.z = Math.min(min.z, z);
    max.x = Math.max(max.x, x);
    max.y = Math.max(max.y, y);
    max.z = Math.max(max.z, z);
  }

  return { min, max, center: new Vertex3((min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2) };
}
