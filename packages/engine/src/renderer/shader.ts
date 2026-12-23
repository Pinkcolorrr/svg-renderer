import { Light } from "../light";
import { DEFAULT_MATERIAL, getHexColor, Material } from "../material";
import { Mesh } from "../mesh";
import { SvgPrimitiveStyle } from "../primitives/svg-primitive-style.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Vector4 } from "../vector4";

// Only triangles of the same color can be merged into one <path>, so the number of shades is limited.
const SHADE_COUNT = 16;

/** Flat shading: a triangle has one color, which depends on the angle between the triangle and the light. */
export class Shader {
  private readonly mesh: Mesh;
  private readonly lights: Light[];
  private readonly vertices: Vertex3[];
  private readonly styles = new Map<Material, SvgPrimitiveStyle[]>();

  constructor(mesh: Mesh, lights: Light[]) {
    this.mesh = mesh;
    this.lights = lights;
    this.vertices = lights.length > 0 ? mesh.worldVertices : [];
  }

  /** Triangles of the same look get the same object. */
  getStyles(triangleIndex: number, isBackSide: boolean): SvgPrimitiveStyle {
    const { styles, material, triangleMaterials } = this.mesh;
    if (styles?.fill !== undefined) {
      return styles;
    }

    const ownMaterial = triangleMaterials?.[triangleIndex] ?? material ?? DEFAULT_MATERIAL;
    const shade = Math.round(this.getBrightness(triangleIndex, isBackSide) * SHADE_COUNT);

    let shades = this.styles.get(ownMaterial);
    if (!shades) {
      shades = [];
      this.styles.set(ownMaterial, shades);
    }

    return (shades[shade] ??= this.createStyles(ownMaterial, shade / SHADE_COUNT));
  }

  private createStyles({ color, opacity }: Material, brightness: number): SvgPrimitiveStyle {
    const fill = getHexColor(color, brightness);

    return {
      fill,
      // Antialiasing leaves thin gaps between neighbour paths, the stroke of the same color covers them.
      stroke: fill,
      ...(opacity !== undefined && opacity < 1 && { opacity }),
      ...this.mesh.styles,
    };
  }

  private getBrightness(triangleIndex: number, isBackSide: boolean): number {
    if (this.lights.length === 0) {
      return 1;
    }

    const normal = this.getNormal(triangleIndex, isBackSide);
    return Math.min(
      this.lights.reduce((sum, light) => sum + light.getBrightness(normal), 0),
      1,
    );
  }

  private getNormal(triangleIndex: number, isBackSide: boolean): Vector4 {
    const [a, b, c] = this.mesh.indices[triangleIndex].map((index) => Vector4.fromVertex(this.vertices[index]));
    const [ab, ac] = [Vector4.subtract(b, a), Vector4.subtract(c, a)];

    return (isBackSide ? Vector4.cross(ac, ab) : Vector4.cross(ab, ac)).normalized;
  }
}
