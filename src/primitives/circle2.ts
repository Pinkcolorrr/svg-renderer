import { Renderable2 } from "./renderable2.ts";
import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Circle2<T = unknown> extends Renderable2<T> {
  readonly type = "circle";
  data?: T;
  pos: Vertex2;
  r: number;

  constructor(pos: Vertex2, r: number, styles?: SvgPrimitiveStyle, data?: T) {
    super();

    this.pos = pos;
    this.r = r;
    this.styles = styles;
    this.data = data;
  }
}

export function isCircle(primitive: Renderable2): primitive is Circle2 {
  return primitive.type === "circle";
}
