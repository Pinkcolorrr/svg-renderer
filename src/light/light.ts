import { Vector4 } from "@/vector4";

export class Light {
  lookAt: Vector4 = new Vector4();

  constructor(lookAt: Vector4) {
    this.lookAt = lookAt;
  }
}
