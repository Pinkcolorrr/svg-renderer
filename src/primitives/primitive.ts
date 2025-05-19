import { PrimitiveStyle } from "./primitive-style.ts";

export abstract class Primitive {
  abstract type: "poly" | "circle";
  style?: PrimitiveStyle;
}
