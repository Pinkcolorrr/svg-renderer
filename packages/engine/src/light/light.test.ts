import { expect, test } from "bun:test";

import { Vector4 } from "../vector4";
import { AmbientLight, DirectionLight } from ".";

test("direction light depends on the angle between the surface and the rays", () => {
  const light = new DirectionLight(new Vector4(0, -10, 0), 0.5);

  expect(light.getBrightness(new Vector4(0, 1, 0))).toBeCloseTo(0.5, 10);
  expect(light.getBrightness(new Vector4(Math.sqrt(3) / 2, 0.5, 0))).toBeCloseTo(0.25, 10);
  expect(light.getBrightness(new Vector4(1, 0, 0))).toBeCloseTo(0, 10);
  expect(light.getBrightness(new Vector4(0, -1, 0))).toBe(0);
});

test("ambient light is the same for all surfaces", () => {
  expect(new AmbientLight(0.4).getBrightness()).toBe(0.4);
});
