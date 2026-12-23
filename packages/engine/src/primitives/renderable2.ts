import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";

export interface PrimitiveData {
  id: number;
}

export abstract class Renderable2 {
  abstract type: "poly" | "circle";
  data?: PrimitiveData;
  styles?: SvgPrimitiveStyle;
  /** Primitives of one layer must not overlap: they may be merged into a single path. */
  layer = 0;
}
