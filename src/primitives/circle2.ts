import { Primitive } from "./primitive.ts";
import { PrimitiveStyle } from "./primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Circle2 extends Primitive {
  readonly type = "circle";
  pos: Vertex2;
  r: number;

  constructor(pos: Vertex2, r: number, styles?: PrimitiveStyle) {
    super();

    this.pos = pos;
    this.r = r;
    this.style = styles;
  }
}

export function isCircle(primitive: Primitive): primitive is Circle2 {
  return primitive.type === "circle";
}
