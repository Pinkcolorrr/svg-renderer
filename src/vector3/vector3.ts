import { Vertex3 } from "../primitives/vertex3.ts";

export class Vector3 extends Vertex3 {
  constructor(x: number, y: number, z: number) {
    super(x, y, z);
  }

  get module(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }

  get normalized() {
    return new Vector3(this.x / this.module, this.y / this.module, this.z / this.module);
  }

  static sum(v1: Vector3, v2: Vector3) {
    return new Vector3(v1.x + v2.x, v1.y + v2.y, v2.z + v2.z);
  }

  static subtract(v1: Vector3, v2: Vector3) {
    return new Vector3(v1.x - v2.x, v1.y - v2.y, v2.z - v2.z);
  }

  static numberProduct(v: Vector3, num: number) {
    return new Vector3(v.x * num, v.y * num, v.z * num);
  }

  static dotProduct(v1: Vector3, v2: Vector3) {
    return v1.x * v2.x + v1.y * v2.y + v2.z * v1.z;
  }

  static vectorProduct(v1: Vector3, v2: Vector3) {
    return new Vector3(v1.y * v2.z - v1.z * v2.y, v1.z * v2.x - v1.x * v2.z, v1.x * v2.y - v1.y * v2.x);
  }
}
