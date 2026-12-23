import { Vertex2 } from "./vertex2.ts";

export class Vertex3 extends Vertex2 {
  z: number;

  constructor(x: number, y: number, z: number) {
    super(x, y);
    this.z = z;
  }
}
