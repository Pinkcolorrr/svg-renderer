import { PrimitiveStyle } from "@/primitives/primitive-style.ts";

import { Vertex3 } from "./vertex3.ts";

export class Triangle3 {
  v1: Vertex3;
  v2: Vertex3;
  v3: Vertex3;
  styles?: PrimitiveStyle;

  constructor(v1: Vertex3, v2: Vertex3, v3: Vertex3, styles?: PrimitiveStyle) {
    this.v1 = v1;
    this.v2 = v2;
    this.v3 = v3;
    this.styles = styles;
  }
}
