import { expect, test } from "bun:test";

import { parseMTL } from "./material-parser.ts";

test("reads the color and the opacity of every material", () => {
  const materials = parseMTL(
    "# comment\r\nnewmtl dark wood\r\nKa 0 0 0\r\nKd 0.5 0.25 1\r\nd 0.5\r\n\r\nnewmtl glass\r\n  Kd 1 1 1\r\nTr 0.75",
  );

  expect([...materials]).toEqual([
    ["dark wood", { color: [0.5, 0.25, 1], opacity: 0.5 }],
    ["glass", { color: [1, 1, 1], opacity: 0.25 }],
  ]);
});

test("gives the default color to a material without a readable one", () => {
  const materials = parseMTL("Kd 1 0 0\nnewmtl empty\nnewmtl spectral\nKd spectral file.rfl 1");

  expect([...materials]).toEqual([
    ["empty", { color: [0.8, 0.8, 0.8] }],
    ["spectral", { color: [0.8, 0.8, 0.8] }],
  ]);
});
