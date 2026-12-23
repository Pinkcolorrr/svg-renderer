import { Vector4 } from "../vector4";
import { Light } from "./light.ts";

export class DirectionLight extends Light {
  constructor(lookAt: Vector4 = new Vector4(-1, -1, -1)) {
    super(lookAt);
  }
}
