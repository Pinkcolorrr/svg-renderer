import { PrimitiveStyle } from "./primitive-style.ts";
import { Triangle3 } from "./triangle3.ts";
import { Vertex3 } from "./vertex3.ts";

export class Mesh {
  vertices: Vertex3[];
  indices: [number, number, number][];
  styles?: PrimitiveStyle;

  constructor(vertices: Vertex3[], indices: [number, number, number][], styles?: PrimitiveStyle) {
    this.vertices = vertices;
    this.indices = indices;
    this.styles = styles;
  }

  get triangles() {
    return this.indices.map(([idx1, idx2, idx3]) => {
      return new Triangle3(this.vertices[idx1], this.vertices[idx2], this.vertices[idx3], this.styles);
    });
  }
}
