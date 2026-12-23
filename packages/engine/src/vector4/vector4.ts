import { Vertex3 } from "../primitives/vertex3.ts";

export class Vector4 {
  x: number;
  y: number;
  z: number;
  w: number;

  constructor(x: number = 0, y: number = 0, z: number = 0, w: number = 1) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }

  get module(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }

  get negate() {
    return new Vector4(-this.x, -this.y, -this.z, -this.w);
  }

  get normalized() {
    if (this.module === 0) {
      return new Vector4(0, 0, 0, this.w);
    }
    return new Vector4(this.x / this.module, this.y / this.module, this.z / this.module);
  }

  static fromVertex(vertex: Vertex3): Vector4 {
    return new Vector4(vertex.x, vertex.y, vertex.z);
  }

  static sum(v1: Vector4, v2: Vector4) {
    return new Vector4(v1.x + v2.x, v1.y + v2.y, v1.z + v2.z);
  }

  static subtract(v1: Vector4, v2: Vector4) {
    return new Vector4(v1.x - v2.x, v1.y - v2.y, v1.z - v2.z);
  }

  static scalarProduct(v: Vector4, num: number) {
    return new Vector4(v.x * num, v.y * num, v.z * num);
  }

  static dot(v1: Vector4, v2: Vector4) {
    return v1.x * v2.x + v1.y * v2.y + v2.z * v1.z;
  }

  static cross(v1: Vector4, v2: Vector4) {
    return new Vector4(v1.y * v2.z - v1.z * v2.y, v1.z * v2.x - v1.x * v2.z, v1.x * v2.y - v1.y * v2.x);
  }
}
