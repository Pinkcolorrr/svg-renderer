import { Point2D } from "./point2d.ts";

export interface PrimitiveStyle {
  fill?: string;
  fillOpacity?: number | string;
  fillRule?: "nonzero" | "evenodd";
  opacity?: number | string;
  stroke?: string;
  strokeOpacity?: number | string;
}

export abstract class Primitive {
  abstract type: "poly" | "circle";
  style?: PrimitiveStyle;
}

export class Poly extends Primitive {
  readonly type = "poly";
  readonly points: Point2D[];
  readonly closed: boolean;

  constructor(points: Point2D[], closed: boolean, styles?: PrimitiveStyle) {
    super();

    this.points = points;
    this.closed = closed;
    this.style = styles;
  }
}

export class Circle extends Primitive {
  readonly type = "circle";
  pos: Point2D;
  r: number;

  constructor(pos: Point2D, r: number, styles?: PrimitiveStyle) {
    super();

    this.pos = pos;
    this.r = r;
    this.style = styles;
  }
}

export function isPoly(primitive: Primitive): primitive is Poly {
  return primitive.type === "poly";
}

export function isCircle(primitive: Primitive): primitive is Circle {
  return primitive.type === "circle";
}
