import { Vector4 } from "../vector4";

export abstract class Light {
  lookAt: Vector4;

  protected constructor(lookAt: Vector4 = new Vector4(0, 0, 0)) {
    this.lookAt = lookAt;
  }
}
