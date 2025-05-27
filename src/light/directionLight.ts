import { Vector4 } from "@/vector4";

export class DirectionLight {
  direction: Vector4;

  constructor(lookAt: Vector4 = new Vector4(-1, -1, -1)) {
    this.direction = lookAt;
  }
}
