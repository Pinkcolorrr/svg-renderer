import { Vertex3 } from "@/primitives/vertex3.ts";
import { Matrix4x4 } from "@/shared/matrix-type.ts";
import { Vector3 } from "@/vector3";

export class Camera {
  readonly aspect: number;
  readonly fov: number;
  readonly far: number;
  readonly near: number;
  position = new Vertex3(0, 0, 0);
  lookAt = new Vector3(0, 0, -1);

  constructor(fov: number, aspect: number, near: number, far: number) {
    this.aspect = aspect;
    this.fov = fov;
    this.far = far;
    this.near = near;
  }

  get projectionMatrix(): Matrix4x4 {
    const fovRad = (this.fov * Math.PI) / 180;
    const f = 1 / Math.tan(fovRad / 2);
    return [
      [f / this.aspect, 0, 0, 0],
      [0, f, 0, 0],
      [0, 0, (this.far + this.near) / (this.near - this.far), (2 * this.far * this.near) / (this.near - this.far)],
      [0, 0, -1, 0],
    ];
  }
}
