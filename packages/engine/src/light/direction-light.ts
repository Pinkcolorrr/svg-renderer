import { Vector4 } from "../vector4";
import { Light } from "./light.ts";

/** Parallel rays, like from the sun. */
export class DirectionLight extends Light {
  /** Where the rays go to. */
  direction: Vector4;

  constructor(direction: Vector4 = new Vector4(-1, -1, -1), intensity = 1) {
    super(intensity);
    this.direction = direction;
  }

  getBrightness(normal: Vector4): number {
    return this.intensity * Math.max(0, -Vector4.dot(normal, this.direction.normalized));
  }
}
