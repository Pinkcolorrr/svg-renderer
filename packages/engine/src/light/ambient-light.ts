import { Light } from "./light.ts";

/** Lights all the surfaces equally, so that the ones turned away from other lights aren't black. */
export class AmbientLight extends Light {
  constructor(intensity = 0.3) {
    super(intensity);
  }

  getBrightness(): number {
    return this.intensity;
  }
}
