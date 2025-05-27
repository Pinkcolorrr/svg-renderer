import { Renderable2 } from "./renderable2.ts";
import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Poly2<T = unknown> extends Renderable2<T> {
  readonly type = "poly";
  readonly points: Vertex2[];
  readonly closed: boolean;
  readonly data?: T;

  constructor(points: Vertex2[], closed: boolean, styles?: SvgPrimitiveStyle, data?: T) {
    super();

    this.points = points;
    this.closed = closed;
    this.styles = styles;
    this.data = data;
  }
}

export function isPoly(primitive: Renderable2): primitive is Poly2 {
  return primitive.type === "poly";
}
