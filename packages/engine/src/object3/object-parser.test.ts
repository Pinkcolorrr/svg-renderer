import { expect, test } from "bun:test";

import { parseOBJ } from "./object-parser.ts";

test("reads vertices and converts face indices to zero-based", () => {
  const { vertices, indices } = parseOBJ("v 0 0 0\nv 1.5 -2 3e1\nv 0 1 0\nf 1 2 3");

  expect(vertices).toEqual([
    { x: 0, y: 0, z: 0 },
    { x: 1.5, y: -2, z: 30 },
    { x: 0, y: 1, z: 0 },
  ]);
  expect(indices).toEqual([[0, 1, 2]]);
});

test("takes only the vertex index from v/vt/vn", () => {
  expect(parseOBJ("f 3/1/2 2//5 1/4").indices).toEqual([[2, 1, 0]]);
});

test("ignores comments, materials, normals and extra whitespace", () => {
  const { vertices, indices } = parseOBJ("# v 9 9 9\r\nusemtl red\r\nvn 0 0 1\r\n  v 1 \t\t2 \t3  \r\n\r\n");

  expect(vertices).toEqual([{ x: 1, y: 2, z: 3 }]);
  expect(indices).toEqual([]);
});

test("remembers the material of every triangle", () => {
  const { materialNames, materialFiles } = parseOBJ(
    "mtllib my colors.mtl\nf 1 2 3\nusemtl dark wood\nf 1 2 3 4\nusemtl steel\nf 1 2 3",
  );

  expect(materialFiles).toEqual(["my colors.mtl"]);
  expect(materialNames).toEqual([undefined, "dark wood", "dark wood", "steel"]);
});

test("splits a face with more than three vertices", () => {
  expect(parseOBJ("f 1/1 2/2 3/3 4/4 5/5").indices).toEqual([
    [0, 1, 2],
    [0, 2, 3],
    [0, 3, 4],
  ]);
});
