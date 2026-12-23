import { Material } from "../material";
import { Mesh, MeshOptions } from "../mesh";
import { parseMTL } from "./material-parser.ts";
import { parseOBJ } from "./object-parser.ts";

/**
 * Loads a mesh from an OBJ file together with its materials. Where the mesh stands is up to the options.
 * The materials aren't loaded when the options tell how to paint the mesh: have a `material` or `styles.fill`.
 */
export class Object3 {
  private readonly url: string;
  private readonly options: MeshOptions;
  private mesh: Mesh | null = null;

  constructor(url: string, options: MeshOptions = {}) {
    this.url = url;
    this.options = options;
  }

  async getObject() {
    return await this.load(this.url);
  }

  async getMesh() {
    if (!this.mesh) {
      const { vertices, indices, materialNames, materialFiles } = parseOBJ(await this.getObject());
      const hasOwnLook = this.options.material !== undefined || this.options.styles?.fill !== undefined;
      const materials = hasOwnLook ? new Map<string, Material>() : await this.loadMaterials(materialFiles);

      this.mesh = new Mesh({
        ...this.options,
        vertices,
        indices,
        triangleMaterials: materialNames.map((name) => (name === undefined ? undefined : materials.get(name))),
      });
    }
    return this.mesh;
  }

  private async loadMaterials(files: string[]): Promise<Map<string, Material>> {
    const folder = this.url.slice(0, this.url.lastIndexOf("/") + 1);
    const materials = await Promise.all(
      files.map(async (file) => {
        try {
          return parseMTL(await this.load(folder + file));
        } catch (error) {
          // The shape is still worth showing, and OBJ files often come without their materials.
          console.warn("The model is shown without its colors.", error);
          return new Map<string, Material>();
        }
      }),
    );

    return new Map(materials.flatMap((map) => [...map]));
  }

  private async load(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ${url}: ${response.status}`);
    }
    return await response.text();
  }
}
