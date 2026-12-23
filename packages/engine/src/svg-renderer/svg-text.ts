import { Frame, FramePath } from "../renderer/frame.ts";
import { getPathAttributes } from "./path-attributes.ts";

export interface SvgTextOptions {
  /** Color of the background, transparent by default. */
  background?: string;
}

/** Content of a standalone .svg file with the frame. */
export function getSvgText({ width, height, objects }: Frame, { background }: SvgTextOptions = {}): string {
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    ...(background === undefined ? [] : [`<rect width="100%" height="100%" fill="${escape(background)}"/>`]),
    ...objects
      .filter(({ paths }) => paths.length > 0)
      .flatMap(({ paths }) => ["<g>", ...paths.map(getPathText), "</g>"]),
    "</svg>",
  ];

  return `${lines.join("\n")}\n`;
}

function getPathText(path: FramePath): string {
  const attributes = getPathAttributes(path).map(([name, value]) => `${name}="${escape(value)}"`);
  return `<path ${attributes.join(" ")}/>`;
}

function escape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
