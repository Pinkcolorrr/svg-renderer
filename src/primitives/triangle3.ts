import { Vector4 } from "@/vector4";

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

  static isBackFacing(pseudoTri: [Vector4, Vector4, Vector4]) {
    const x1 = pseudoTri[0].x / pseudoTri[0].w;
    const y1 = pseudoTri[0].y / pseudoTri[0].w;
    const x2 = pseudoTri[1].x / pseudoTri[1].w;
    const y2 = pseudoTri[1].y / pseudoTri[1].w;
    const x3 = pseudoTri[2].x / pseudoTri[2].w;
    const y3 = pseudoTri[2].y / pseudoTri[2].w;

    const winding = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);

    return winding < 0;
  }
}
