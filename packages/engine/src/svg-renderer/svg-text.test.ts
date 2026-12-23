import { expect, test } from "bun:test";

import { Frame } from "../renderer/frame.ts";
import { getSvgText } from "./svg-text.ts";

const frame: Frame = {
  width: 200,
  height: 100,
  objects: [
    {
      id: 1,
      paths: [
        { id: "far", d: "M0 0L1 0L0 1Z", styles: { fill: "red", "stroke-width": 2, stroke: undefined } },
        { id: "near", d: "M5 5L6 5L5 6Z", styles: { fill: 'url("#a&b")', brightness: 0.5 } },
      ],
    },
    { id: 2, paths: [] },
  ],
};

test("keeps the size, the order and the styles", () => {
  expect(getSvgText(frame)).toBe(
    [
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100">',
      "<g>",
      '<path d="M0 0L1 0L0 1Z" fill="red" stroke-width="2"/>',
      '<path d="M5 5L6 5L5 6Z" fill="url(&quot;#a&amp;b&quot;)" style="filter: brightness(0.5);"/>',
      "</g>",
      "</svg>",
      "",
    ].join("\n"),
  );
});

test("puts the background under everything", () => {
  const lines = getSvgText(frame, { background: "#5b6b7d" }).split("\n");

  expect(lines[1]).toBe('<rect width="100%" height="100%" fill="#5b6b7d"/>');
});
