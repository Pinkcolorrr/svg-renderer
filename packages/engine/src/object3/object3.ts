import { Mesh, MeshOptions } from "../mesh";
import { parseOBJ } from "./object-parser.ts";

/** Loads a mesh from an OBJ file. How the mesh looks and where it stands is up to the options. */
export class Object3 {
  private readonly url: string;
  private readonly options: MeshOptions;
  private mesh: Mesh | null = null;

  constructor(url: string, options: MeshOptions = {}) {
    this.url = url;
    this.options = options;
  }

  async getObject() {
    const response = await fetch(this.url);
    if (!response.ok) {
      throw new Error(`Failed to load ${this.url}: ${response.status}`);
    }
    return await response.text();
  }

  async getMesh() {
    if (!this.mesh) {
      this.mesh = new Mesh({ ...this.options, ...parseOBJ(await this.getObject()) });
    }
    return this.mesh;
  }
}
