import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex3 } from "./vertex3.ts";

export class Triangle3 {
  p1: Vertex3;
  p2: Vertex3;
  p3: Vertex3;
  styles?: SvgPrimitiveStyle;

  constructor(v1: Vertex3, v2: Vertex3, v3: Vertex3, styles?: SvgPrimitiveStyle) {
    this.p1 = v1;
    this.p2 = v2;
    this.p3 = v3;
    this.styles = styles;
  }

  get isClockwise(): boolean {
    const cross = (this.p2.x - this.p1.x) * (this.p3.y - this.p1.y) - (this.p2.y - this.p1.y) * (this.p3.x - this.p1.x);
    return cross < 0;
  }
}
