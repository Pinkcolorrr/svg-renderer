import { Poly2 } from "./poly2.ts";
import { PrimitiveData } from "./renderable2.ts";
import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex2 } from "./vertex2.ts";

export class Triangle2 extends Poly2 {
  constructor(p1: Vertex2, p2: Vertex2, p3: Vertex2, styles?: SvgPrimitiveStyle, data?: PrimitiveData) {
    super([p1, p2, p3], true, styles, data);
  }

  static midpoint(a: Vertex2, b: Vertex2): Vertex2 {
    return new Vertex2((a.x + b.x) / 2, (a.y + b.y) / 2);
  }

  get area() {
    const p1 = this.points[0];
    const p2 = this.points[1];
    const p3 = this.points[2];
    return Math.abs(p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2;
  }
}
