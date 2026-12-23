import { expect, test } from "bun:test";

import { Circle2 } from "../primitives/circle2.ts";
import { Triangle2 } from "../primitives/triangle2.ts";
import { Vertex2 } from "../primitives/vertex2.ts";
import { getPathData } from "./path-data.ts";

test("joins triangles and rounds coordinates to hundredths", () => {
  const triangle = new Triangle2(new Vertex2(0, 1 / 3), new Vertex2(10.005001, 2), new Vertex2(-1.239, 5));

  expect(getPathData([triangle, triangle])).toBe("M0 0.33L10.01 2L-1.24 5Z".repeat(2));
});

test("draws a circle with two arcs", () => {
  expect(getPathData([new Circle2(new Vertex2(10, 20), 4)])).toBe("M14 20A4 4 0 1 0 6 20A4 4 0 1 0 14 20");
});
