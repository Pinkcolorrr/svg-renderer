import { describe, expect, test } from "bun:test";

import { matrixProduct } from "@/shared/matrix-product.ts";
import { Matrix4x4 } from "@/shared/matrix-type.ts";
import {
  rotationMatrixX,
  rotationMatrixY,
  rotationMatrixZ,
  scaleMatrix,
  translationMatrix,
} from "@/shared/model-matrix.ts";
import { vectorMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { Vector4 } from "@/vector4";

const IDENTITY = scaleMatrix(new Vector4(1, 1, 1));

function expectVector(vector: Vector4, x: number, y: number, z: number, w = 1) {
  expect(vector.x).toBeCloseTo(x, 10);
  expect(vector.y).toBeCloseTo(y, 10);
  expect(vector.z).toBeCloseTo(z, 10);
  expect(vector.w).toBeCloseTo(w, 10);
}

describe("model matrices", () => {
  test("rotate counterclockwise around each axis", () => {
    expectVector(vectorMatrixProduct(new Vector4(0, 1, 0), rotationMatrixX(90)), 0, 0, 1);
    expectVector(vectorMatrixProduct(new Vector4(0, 0, 1), rotationMatrixY(90)), 1, 0, 0);
    expectVector(vectorMatrixProduct(new Vector4(1, 0, 0), rotationMatrixZ(90)), 0, 1, 0);
  });

  test("scale and translate a point", () => {
    const point = new Vector4(1, 2, 3);

    expectVector(vectorMatrixProduct(point, scaleMatrix(new Vector4(2, 3, 4))), 2, 6, 12);
    expectVector(vectorMatrixProduct(point, translationMatrix(new Vector4(10, 20, 30))), 11, 22, 33);
  });
});

describe("matrixProduct", () => {
  const matrix: Matrix4x4 = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
  ];

  test("keeps a matrix multiplied by identity", () => {
    expect(matrixProduct(matrix, IDENTITY)).toEqual(matrix);
    expect(matrixProduct(IDENTITY, matrix)).toEqual(matrix);
  });

  test("applies the right matrix first", () => {
    const translate = translationMatrix(new Vector4(1, 0, 0));
    const scale = scaleMatrix(new Vector4(2, 2, 2));
    const point = new Vector4(3, 0, 0);

    expectVector(vectorMatrixProduct(point, matrixProduct(translate, scale)), 7, 0, 0);
    expectVector(vectorMatrixProduct(point, matrixProduct(scale, translate)), 8, 0, 0);
  });
});
