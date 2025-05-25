import { Poly2 } from "./poly2.ts";
import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Triangle2<T = unknown> extends Poly2<T> {
  constructor(p1: Vertex2, p2: Vertex2, p3: Vertex2, styles?: SvgPrimitiveStyle, data?: T) {
    super([p1, p2, p3], true, styles, data);
  }
}
