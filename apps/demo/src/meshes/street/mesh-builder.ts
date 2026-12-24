import { Material, Mesh, Vertex3 } from "@svg-renderer/engine";

export type Point = readonly [x: number, y: number, z: number];

/** Sides without a material are left out. */
export interface BoxMaterials {
  top?: Material;
  bottom?: Material;
  sides?: Material;
}

/**
 * Collects simple shapes into one mesh. The engine orders triangles exactly only within a mesh,
 * so everything that may overlap on the screen should be built together.
 *
 * Shapes may touch each other but must not intersect.
 */
export class MeshBuilder {
  private readonly vertices: Vertex3[] = [];
  private readonly indices: [number, number, number][] = [];
  private readonly materials: Material[] = [];
  private origin: Point = [0, 0, 0];
  private direction = 1;

  /** Moves the origin for the shapes added by `build`, `isTurned` rotates them by 180 degrees around it. */
  at(x: number, y: number, z: number, isTurned: boolean, build: () => void) {
    const { origin, direction } = this;
    this.origin = [x, y, z];
    this.direction = isTurned ? -1 : 1;
    build();
    this.origin = origin;
    this.direction = direction;
  }

  /** Points of a flat convex shape, counterclockwise when looking at its visible side. */
  addPolygon(points: Point[], material: Material) {
    const start = this.vertices.length;
    const [originX, originY, originZ] = this.origin;

    for (const [x, y, z] of points) {
      this.vertices.push(new Vertex3(originX + x * this.direction, originY + y, originZ + z * this.direction));
    }
    for (let i = 2; i < points.length; i++) {
      this.indices.push([start, start + i - 1, start + i]);
      this.materials.push(material);
    }
  }

  /** Horizontal rectangle that is visible from above. */
  addFloor([x1, x2]: [number, number], y: number, [z1, z2]: [number, number], material: Material) {
    this.addPolygon(
      [
        [x1, y, z2],
        [x2, y, z2],
        [x2, y, z1],
        [x1, y, z1],
      ],
      material,
    );
  }

  /** Horizontal rectangle that is visible from below. */
  addCeiling([x1, x2]: [number, number], y: number, [z1, z2]: [number, number], material: Material) {
    this.addPolygon(
      [
        [x1, y, z1],
        [x2, y, z1],
        [x2, y, z2],
        [x1, y, z2],
      ],
      material,
    );
  }

  /** The bottom may be a function that gives its height at the given z, for a box that stands on a slope. */
  addBox(
    [x1, x2]: [number, number],
    [bottom, top]: [number | ((z: number) => number), number],
    [z1, z2]: [number, number],
    materials: BoxMaterials,
  ) {
    const getBottom = typeof bottom === "number" ? () => bottom : bottom;
    const [y1, y2] = [getBottom(z1), getBottom(z2)];

    if (materials.top) {
      this.addFloor([x1, x2], top, [z1, z2], materials.top);
    }
    if (materials.bottom && typeof bottom === "number") {
      this.addCeiling([x1, x2], bottom, [z1, z2], materials.bottom);
    }
    if (materials.sides) {
      const sides: Point[][] = [
        [[x1, y2, z2], [x2, y2, z2], [x2, top, z2], [x1, top, z2]],
        [[x2, y1, z1], [x1, y1, z1], [x1, top, z1], [x2, top, z1]],
        [[x2, y2, z2], [x2, y1, z1], [x2, top, z1], [x2, top, z2]],
        [[x1, y1, z1], [x1, y2, z2], [x1, top, z2], [x1, top, z1]],
      ]; // prettier-ignore
      for (const side of sides) {
        this.addPolygon(side, materials.sides);
      }
    }
  }

  /** Round shape around the vertical axis. Rings go from bottom to top, the last one may have zero radius. */
  addLathe(rings: { y: number; radius: number }[], segmentCount: number, material: Material) {
    const getPoint = ({ y, radius }: { y: number; radius: number }, segment: number): Point => {
      const angle = (segment / segmentCount) * Math.PI * 2;
      return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
    };

    const segments = Array.from({ length: segmentCount }, (_, i) => i);
    this.addPolygon(
      segments.map((i) => getPoint(rings[0], i)),
      material,
    );

    for (let ring = 1; ring < rings.length; ring++) {
      const [lower, upper] = [rings[ring - 1], rings[ring]];
      for (const i of segments) {
        const points = [getPoint(lower, i + 1), getPoint(lower, i), getPoint(upper, i)];
        this.addPolygon(upper.radius > 0 ? [...points, getPoint(upper, i + 1)] : points, material);
      }
    }
  }

  build(name: string): Mesh {
    return new Mesh({ name, vertices: this.vertices, indices: this.indices, triangleMaterials: this.materials });
  }
}
