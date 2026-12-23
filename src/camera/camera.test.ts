import { expect, test } from "bun:test";

import { Camera } from "@/camera";
import { vectorMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { Vector4 } from "@/vector4";

test("view matrix moves the target to the negative z axis", () => {
  const camera = new Camera(90, 1, 1, 100);
  camera.setPosition(5, 0, 0);

  const target = vectorMatrixProduct(camera.lookAt, camera.viewMatrix);

  expect(target.x).toBeCloseTo(0, 10);
  expect(target.y).toBeCloseTo(0, 10);
  expect(target.z).toBeCloseTo(-5, 10);
});

test("projection maps near and far planes to -1 and 1", () => {
  const camera = new Camera(90, 1, 1, 100);
  const near = vectorMatrixProduct(new Vector4(0, 0, -1), camera.projectionMatrix);
  const far = vectorMatrixProduct(new Vector4(0, 0, -100), camera.projectionMatrix);

  expect(near.z / near.w).toBeCloseTo(-1, 10);
  expect(far.z / far.w).toBeCloseTo(1, 10);
});
