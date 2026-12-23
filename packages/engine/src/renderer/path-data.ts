import { isCircle } from "../primitives/circle2.ts";
import { isPoly } from "../primitives/poly2.ts";
import { Renderable2 } from "../primitives/renderable2.ts";

export function getPathData(primitives: Renderable2[]): string {
  return primitives.map(getPrimitivePathData).join("");
}

function getPrimitivePathData(primitive: Renderable2): string {
  if (isPoly(primitive)) {
    const [first, ...rest] = primitive.points;
    if (rest.length === 0) return "";

    const lines = rest.map((point) => `L${point.x} ${point.y}`).join("");
    return `M${first.x} ${first.y}${lines}${primitive.closed ? "Z" : ""}`;
  }

  if (isCircle(primitive)) {
    const { pos, r } = primitive;
    if (r <= 0) return "";

    return [
      `M${pos.x + r} ${pos.y}`,
      `A${r} ${r} 0 1 0 ${pos.x - r} ${pos.y}`,
      `A${r} ${r} 0 1 0 ${pos.x + r} ${pos.y}`,
    ].join("");
  }

  return "";
}
