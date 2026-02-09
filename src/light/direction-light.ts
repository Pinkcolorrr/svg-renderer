import { Light } from "@/light/light.ts";
import { Vector4 } from "@/vector4";

export class DirectionLight extends Light {
  constructor(lookAt: Vector4 = new Vector4(-1, -1, -1)) {
    super(lookAt);
  }
}
