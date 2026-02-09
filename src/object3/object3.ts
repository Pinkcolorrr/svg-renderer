import { Mesh } from "@/mesh";
import { parseOBJ } from "@/object3/object-parser.ts";
import { Vector4 } from "@/vector4";

export class Object3 {
  private readonly url: string;
  private mesh: Mesh | null = null;

  constructor(url: string) {
    this.url = url;
  }

  async getObject() {
    const response = await fetch(this.url);
    return await response.text();
  }

  async getMesh() {
    if (this.mesh) {
      return this.mesh;
    }
    const obj = await this.getObject();
    const parsed = parseOBJ(obj);
    const mesh = new Mesh({
      vertices: parsed.vertices,
      indices: parsed.indices,
      styles: { fill: "red", stroke: "black" },
      transforms: {
        scale: new Vector4(0.2, 0.2, 0.2),
        rotation: new Vector4(0, 0, 0),
        position: new Vector4(0, 0, 0),
      },
    });
    this.mesh = mesh;
    return mesh;
  }
}
