import { Vertex3 } from "../primitives/vertex3.ts";

interface ObjMesh {
  vertices: Vertex3[];
  indices: [number, number, number][];
}

export function parseOBJ(objText: string): ObjMesh {
  const vertices: Vertex3[] = [];
  const indices: [number, number, number][] = [];

  const lines = objText.split("\n");

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts[0] === "v" && parts.length >= 4) {
      vertices.push({
        x: parseFloat(parts[1]),
        y: parseFloat(parts[2]),
        z: parseFloat(parts[3]),
      });
    } else if (parts[0] === "f" && parts.length >= 4) {
      const idx = parts.slice(1, 4).map((p) => parseInt(p.split("/")[0], 10) - 1) as [number, number, number];
      indices.push(idx);
    }
  }

  return { vertices, indices };
}
