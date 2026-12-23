import { Vector4 } from "../vector4";

export abstract class Light {
  /** 1 is enough to show a surface in its full color. */
  intensity: number;

  protected constructor(intensity: number) {
    this.intensity = intensity;
  }

  /** How much light a surface gets. `normal` has the length of 1 and looks out of the visible side. */
  abstract getBrightness(normal: Vector4): number;
}
