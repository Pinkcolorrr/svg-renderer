import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";

export abstract class Renderable2 {
  abstract type: "poly" | "circle";
  styles?: SvgPrimitiveStyle;
}
