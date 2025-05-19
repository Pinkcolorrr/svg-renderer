import { Poly2 } from "./poly2.ts";
import { PrimitiveStyle } from "./primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Quad2 extends Poly2 {
  constructor(p1: Vertex2, p2: Vertex2, p3: Vertex2, p4: Vertex2, styles?: PrimitiveStyle) {
    super([p1, p2, p3, p4], true, styles);
  }
}
