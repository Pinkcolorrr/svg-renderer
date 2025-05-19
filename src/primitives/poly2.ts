import { Primitive } from "./primitive.ts";
import { PrimitiveStyle } from "./primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Poly2 extends Primitive {
  readonly type = "poly";
  readonly points: Vertex2[];
  readonly closed: boolean;

  constructor(points: Vertex2[], closed: boolean, styles?: PrimitiveStyle) {
    super();

    this.points = points;
    this.closed = closed;
    this.style = styles;
  }
}

export function isPoly(primitive: Primitive): primitive is Poly2 {
  return primitive.type === "poly";
}
