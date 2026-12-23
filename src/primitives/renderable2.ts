import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";

export abstract class Renderable2<T = any> {
  abstract type: "poly" | "circle";
  data?: T;
  styles?: SvgPrimitiveStyle;
  /** Primitives of one layer must not overlap: they may be merged into a single path. */
  layer = 0;
}
