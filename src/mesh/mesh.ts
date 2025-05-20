import { SvgPrimitiveStyle } from "@/primitives/svg-primitive-style.ts";
import { Triangle3 } from "@/primitives/triangle3.ts";
import { Vertex3 } from "@/primitives/vertex3.ts";
import { matrixProduct } from "@/shared/matrix-product.ts";
import { Matrix4x4 } from "@/shared/matrix-type.ts";
import {
  rotationMatrixX,
  rotationMatrixY,
  rotationMatrixZ,
  scaleMatrix,
  translationMatrix,
} from "@/shared/model-matrix.ts";
import { Vector3 } from "@/vector3";

interface Transformation {
  rotation: Vector3;
  position: Vector3;
  scale: Vector3;
}

interface Params {
  vertices: Vertex3[];
  indices: [number, number, number][];
  styles?: SvgPrimitiveStyle;
  transforms?: Partial<Transformation>;
}

export class Mesh {
  vertices: Vertex3[];
  indices: [number, number, number][];
  styles?: SvgPrimitiveStyle;
  transforms: Transformation;

  constructor({ vertices, indices, styles, transforms }: Params) {
    this.vertices = vertices;
    this.indices = indices;
    this.styles = styles;
    this.transforms = {
      rotation: new Vector3(transforms?.rotation?.x, transforms?.rotation?.y, transforms?.rotation?.z),
      position: new Vector3(transforms?.position?.x, transforms?.position?.y, transforms?.position?.z),
      scale: new Vector3(transforms?.scale?.x, transforms?.scale?.y, transforms?.scale?.z),
    };
  }

  get triangles() {
    return this.indices.map(([idx1, idx2, idx3]) => {
      return new Triangle3(this.vertices[idx1], this.vertices[idx2], this.vertices[idx3], this.styles);
    });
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
}
