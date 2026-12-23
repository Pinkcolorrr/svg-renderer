import { Renderable2 } from "./renderable2.ts";
import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Circle2 extends Renderable2 {
  readonly type = "circle";
  pos: Vertex2;
  r: number;

  constructor(pos: Vertex2, r: number, styles?: SvgPrimitiveStyle) {
    super();

    this.pos = pos;
    this.r = r;
    this.styles = styles;
  }
}

export function isCircle(primitive: Renderable2): primitive is Circle2 {
  return primitive.type === "circle";
}
