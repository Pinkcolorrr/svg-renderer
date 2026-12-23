import { Material } from "../material";
import { SvgPrimitiveStyle } from "../primitives/svg-primitive-style.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Id } from "../shared/id-factory.ts";
import { matrixProduct } from "../shared/matrix-product.ts";
import { Matrix4x4 } from "../shared/matrix-type.ts";
import {
  rotationMatrixX,
  rotationMatrixY,
  rotationMatrixZ,
  scaleMatrix,
  translationMatrix,
} from "../shared/model-matrix.ts";
import { vectorMatrixProduct } from "../shared/vector-matrix-product.ts";
import { Vector4 } from "../vector4";

export interface Transformation {
  rotation: Vector4;
  position: Vector4;
  scale: Vector4;
}

export interface MeshOptions {
  /** Attributes of the drawn paths. `fill` replaces materials with a plain color that ignores lights. */
  styles?: SvgPrimitiveStyle;
  material?: Material;
  transforms?: Partial<Transformation>;
  name?: string;
  bothSides?: boolean;
}

export interface MeshParams extends MeshOptions {
  vertices: Vertex3[];
  indices: [number, number, number][];
  /** Materials of separate triangles, in the order of `indices`. The rest of the triangles have `material`. */
  triangleMaterials?: (Material | undefined)[];
}

export class Mesh {
  vertices: Vertex3[];
  indices: [number, number, number][];
  styles?: SvgPrimitiveStyle;
  material?: Material;
  triangleMaterials?: (Material | undefined)[];
  transforms: Transformation;
  name?: string;
  bothSides = false;
  readonly id = Id.get();

  constructor(params: MeshParams) {
    const { vertices, indices, styles, material, triangleMaterials, transforms, name, bothSides } = params;
    this.vertices = vertices;
    this.indices = indices;
    this.styles = styles;
    this.material = material;
    this.triangleMaterials = triangleMaterials;
    this.name = name;
    this.bothSides = !!bothSides;
    this.transforms = {
      rotation: new Vector4(transforms?.rotation?.x, transforms?.rotation?.y, transforms?.rotation?.z),
      position: new Vector4(transforms?.position?.x, transforms?.position?.y, transforms?.position?.z),
      scale: new Vector4(transforms?.scale?.x ?? 1, transforms?.scale?.y ?? 1, transforms?.scale?.z ?? 1),
    };
  }

  get scaleMatrix() {
    return scaleMatrix(this.transforms.scale);
  }

  get translationMatrix(): Matrix4x4 {
    return translationMatrix(this.transforms.position);
  }

  get rotationMatrixX(): Matrix4x4 {
    return rotationMatrixX(this.transforms.rotation.x);
  }

  get rotationMatrixY(): Matrix4x4 {
    return rotationMatrixY(this.transforms.rotation.y);
  }

  get rotationMatrixZ(): Matrix4x4 {
    return rotationMatrixZ(this.transforms.rotation.z);
  }

  get rotationMatrix() {
    return matrixProduct(this.rotationMatrixZ, matrixProduct(this.rotationMatrixX, this.rotationMatrixY));
  }

  get worldMatrix(): Matrix4x4 {
    return matrixProduct(this.translationMatrix, matrixProduct(this.scaleMatrix, this.rotationMatrix));
  }

  get worldVertices(): Vertex3[] {
    return this.transformVertices(this.worldMatrix);
  }

  /**
   * Rotates the vertices themselves and leaves `transforms` alone. Use it to set the initial orientation of a model,
   * so that `transforms.rotation` turns the already oriented one.
   */
  bakeRotation(x: number, y: number, z: number) {
    const rotation = matrixProduct(rotationMatrixZ(z), matrixProduct(rotationMatrixX(x), rotationMatrixY(y)));
    // Meshes may share vertices, so they can't be changed in place.
    this.vertices = this.transformVertices(rotation);
  }

  private transformVertices(matrix: Matrix4x4): Vertex3[] {
    return this.vertices.map((vertex) => {
      const { x, y, z } = vectorMatrixProduct(Vector4.fromVertex(vertex), matrix);
      return new Vertex3(x, y, z);
    });
  }
}
