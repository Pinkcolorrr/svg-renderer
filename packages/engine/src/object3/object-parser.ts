import { Vertex3 } from "../primitives/vertex3.ts";

interface ObjMesh {
  vertices: Vertex3[];
  indices: [number, number, number][];
  /** Name of the material for every item of `indices`. */
  materialNames: (string | undefined)[];
  /** MTL files with the materials, relative to the OBJ file. */
  materialFiles: string[];
}

export function parseOBJ(objText: string): ObjMesh {
  const vertices: Vertex3[] = [];
  const indices: [number, number, number][] = [];
  const materialNames: (string | undefined)[] = [];
  const materialFiles: string[] = [];
  let materialName: string | undefined;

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
      const [first, ...rest] = parts.slice(1).map((p) => parseInt(p.split("/")[0], 10) - 1);
      // A face may have more than three vertices: split it into a fan of triangles.
      for (let i = 1; i < rest.length; i++) {
        indices.push([first, rest[i - 1], rest[i]]);
        materialNames.push(materialName);
      }
    } else if (parts[0] === "usemtl") {
      materialName = parts.slice(1).join(" ");
    } else if (parts[0] === "mtllib") {
      materialFiles.push(parts.slice(1).join(" "));
    }
  }

  return { vertices, indices, materialNames, materialFiles };
}
