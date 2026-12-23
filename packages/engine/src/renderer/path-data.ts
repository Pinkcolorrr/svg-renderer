import { isCircle } from "../primitives/circle2.ts";
import { isPoly } from "../primitives/poly2.ts";
import { Renderable2 } from "../primitives/renderable2.ts";

const PRECISION = 100;

export function getPathData(primitives: Renderable2[]): string {
  return primitives.map(getPrimitivePathData).join("");
}

function getPrimitivePathData(primitive: Renderable2): string {
  if (isPoly(primitive)) {
    const [first, ...rest] = primitive.points;
    if (rest.length === 0) return "";

    const lines = rest.map((point) => `L${round(point.x)} ${round(point.y)}`).join("");
    return `M${round(first.x)} ${round(first.y)}${lines}${primitive.closed ? "Z" : ""}`;
  }

  if (isCircle(primitive)) {
    const r = round(primitive.r);
    const x = round(primitive.pos.x);
    const y = round(primitive.pos.y);
    if (r <= 0) return "";

    return [
      `M${round(x + r)} ${y}`,
      `A${r} ${r} 0 1 0 ${round(x - r)} ${y}`,
      `A${r} ${r} 0 1 0 ${round(x + r)} ${y}`,
    ].join("");
  }

  return "";
}

/** Hundredths of a pixel are invisible, and full numbers would make the data almost three times longer. */
function round(coordinate: number): number {
  return Math.round(coordinate * PRECISION) / PRECISION;
}
