import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";
import { Vertex3 } from "./vertex3.ts";

export class Triangle3 {
  v1: Vertex3;
  v2: Vertex3;
  v3: Vertex3;
  styles?: SvgPrimitiveStyle;

  constructor(v1: Vertex3, v2: Vertex3, v3: Vertex3, styles?: SvgPrimitiveStyle) {
    this.v1 = v1;
    this.v2 = v2;
    this.v3 = v3;
    this.styles = styles;
  }

  get isClockwise(): boolean {
    const cross = (this.v2.x - this.v1.x) * (this.v3.y - this.v1.y) - (this.v2.y - this.v1.y) * (this.v3.x - this.v1.x);
    return cross < 0;
  }
}
