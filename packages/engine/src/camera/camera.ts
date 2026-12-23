import { Matrix4x4 } from "../shared/matrix-type.ts";
import { Vector4 } from "../vector4";

export class Camera {
  readonly aspect: number;
  readonly fov: number;
  readonly far: number;
  readonly near: number;
  position = new Vector4(0, 0, 0);
  lookAt = new Vector4(0, 0, 0);

  constructor(fov: number, aspect: number, near: number, far: number) {
    this.aspect = aspect;
    this.fov = fov;
    this.far = far;
    this.near = near;
  }

  setPosition(x: number, y: number, z: number) {
    this.position.x = x;
    this.position.y = y;
    this.position.z = z;
  }

  setLookAt(x: number, y: number, z: number) {
    this.lookAt.x = x;
    this.lookAt.y = y;
    this.lookAt.z = z;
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

  get viewMatrix(): Matrix4x4 {
    const { x: cx, y: cy, z: cz } = this.position;
    const { x: tx, y: ty, z: tz } = this.lookAt;
    const up = new Vector4(0, 1, 0);

    const zAxis = new Vector4(cx - tx, cy - ty, cz - tz).normalized;

    const xAxis = Vector4.cross(up, zAxis).normalized;
    const yAxis = Vector4.cross(zAxis, xAxis).normalized;

    return [
      [xAxis.x, xAxis.y, xAxis.z, -Vector4.dot(xAxis, this.position)],
      [yAxis.x, yAxis.y, yAxis.z, -Vector4.dot(yAxis, this.position)],
      [zAxis.x, zAxis.y, zAxis.z, -Vector4.dot(zAxis, this.position)],
      [0, 0, 0, 1],
    ];
  }
}
