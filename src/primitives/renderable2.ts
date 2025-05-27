import { SvgPrimitiveStyle } from "./svg-primitive-style.ts";

export abstract class Renderable2<T = any> {
  abstract type: "poly" | "circle";
  data?: T;
  styles?: SvgPrimitiveStyle;
}
