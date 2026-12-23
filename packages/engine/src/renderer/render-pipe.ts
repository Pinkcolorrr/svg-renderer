import { Camera } from "../camera";
import { Mesh } from "../mesh";
import { Triangle2 } from "../primitives/triangle2.ts";
import { Triangle3 } from "../primitives/triangle3.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Matrix4x4 } from "../shared/matrix-type.ts";
import { pipe } from "../shared/pipe.ts";
import { vectorMatrixProduct } from "../shared/vector-matrix-product.ts";
import { Vector4 } from "../vector4";
import { PLANES } from "./planes.ts";

type PseudoTri = [Vector4, Vector4, Vector4];
type PseudoPoly = Vector4[];

export class RenderPipe {
  private mesh: Mesh;
  private camera: Camera;
  private readonly height: number;
  private readonly width: number;

  constructor(mesh: Mesh, camera: Camera, width: number, height: number) {
    this.mesh = mesh;
    this.camera = camera;
    this.height = height;
    this.width = width;
  }

  apply(tri: Triangle3): Triangle2[] {
    const styles = { ...tri.styles };
    const pseudoTri: PseudoTri = [Vector4.fromVertex(tri.p1), Vector4.fromVertex(tri.p2), Vector4.fromVertex(tri.p3)];

    return pipe(
      [pseudoTri],
      (triangles) => triangles.map((tri) => this.pseudoTriMatrixProduct(tri, this.mesh.rotationMatrix)),
      (triangles) => triangles.map((tri) => this.pseudoTriMatrixProduct(tri, this.mesh.scaleMatrix)),
      (triangles) => triangles.map((tri) => this.pseudoTriMatrixProduct(tri, this.mesh.translationMatrix)),
      (triangles) => triangles.map((tri) => this.pseudoTriMatrixProduct(tri, this.camera.viewMatrix)),
      (triangles) => triangles.map((tri) => this.pseudoTriMatrixProduct(tri, this.camera.projectionMatrix)),
      (triangles) => triangles.flatMap((tri) => this.clip(tri)),
      (triangles) => triangles.map((tri) => this.backFaceCulling(tri)).filter((tri): tri is PseudoTri => tri !== null),
      (triangles) => triangles.map((tri) => this.normalize(tri)),
      (triangles) => triangles.map((tri) => new Triangle3(tri[0], tri[1], tri[2], styles)),
      (triangles) => triangles.map((tri) => this.toScreen(tri, this.width, this.height)),
    );
  }

  private backFaceCulling(pseudoTri: PseudoTri): PseudoTri | null {
    if (!this.mesh.bothSides && Triangle3.isBackFacing(pseudoTri)) {
      return null;
    }

    return pseudoTri;
  }

  private clip(tri: PseudoTri): PseudoTri[] {
    const referenceWinding = this.getWinding(tri);
    let polygon: PseudoPoly = [...tri];

    for (const { isInside, intersect } of PLANES) {
      polygon = this.clipAgainstPlane(polygon, isInside, intersect);
      if (polygon.length < 3) {
        return [];
      }
    }

    return this.triangulatePolygon(polygon, referenceWinding);
  }

  private normalize(tri: PseudoTri): PseudoTri {
    const p1 = new Vector4(tri[0].x / tri[0].w, tri[0].y / tri[0].w, tri[0].z / tri[0].w, tri[0].w);
    const p2 = new Vector4(tri[1].x / tri[1].w, tri[1].y / tri[1].w, tri[1].z / tri[1].w, tri[1].w);
    const p3 = new Vector4(tri[2].x / tri[2].w, tri[2].y / tri[2].w, tri[2].z / tri[2].w, tri[2].w);

    return [p1, p2, p3];
  }

  private toScreen(tri: Triangle3, width: number, height: number) {
    const p1 = new Vertex3(((tri.p1.x + 1) / 2) * width, ((1 - tri.p1.y) / 2) * height, tri.p1.z);
    const p2 = new Vertex3(((tri.p2.x + 1) / 2) * width, ((1 - tri.p2.y) / 2) * height, tri.p2.z);
    const p3 = new Vertex3(((tri.p3.x + 1) / 2) * width, ((1 - tri.p3.y) / 2) * height, tri.p3.z);

    return new Triangle2(p1, p2, p3, tri.styles, { id: this.mesh.id });
  }

  private pseudoTriMatrixProduct(vectors: PseudoTri, matrix: Matrix4x4): PseudoTri {
    return [
      vectorMatrixProduct(vectors[0], matrix),
      vectorMatrixProduct(vectors[1], matrix),
      vectorMatrixProduct(vectors[2], matrix),
    ];
  }

  private clipAgainstPlane(
    polygon: PseudoPoly,
    isInside: (p: Vector4) => boolean,
    intersect: (a: Vector4, b: Vector4) => Vector4,
  ): PseudoPoly {
    if (polygon.length === 0) {
      return [];
    }

    const result: PseudoPoly = [];
    let prev = polygon[polygon.length - 1];
    let prevInside = isInside(prev);

    for (const curr of polygon) {
      const currInside = isInside(curr);

      if (currInside) {
        if (!prevInside) {
          result.push(intersect(prev, curr));
        }
        result.push(curr);
      } else if (prevInside) {
        result.push(intersect(prev, curr));
      }

      prev = curr;
      prevInside = currInside;
    }

    return this.sanitizePolygon(result);
  }

  private triangulatePolygon(polygon: PseudoPoly, referenceWinding: number): PseudoTri[] {
    const triangles: PseudoTri[] = [];

    for (let i = 1; i < polygon.length - 1; i++) {
      const tri: PseudoTri = [polygon[0], polygon[i], polygon[i + 1]];
      if (Math.abs(this.getWinding(tri)) < 1e-12) {
        continue;
      }
      triangles.push(this.matchWinding(tri, referenceWinding));
    }

    return triangles;
  }

  private sanitizePolygon(polygon: PseudoPoly): PseudoPoly {
    const result: PseudoPoly = [];

    for (const point of polygon) {
      const prev = result[result.length - 1];
      if (!prev || !this.isSamePoint(prev, point)) {
        result.push(point);
      }
    }

    if (result.length > 1 && this.isSamePoint(result[0], result[result.length - 1])) {
      result.pop();
    }

    return result;
  }

  private isSamePoint(a: Vector4, b: Vector4): boolean {
    const epsilon = 1e-9;
    return (
      Math.abs(a.x - b.x) < epsilon &&
      Math.abs(a.y - b.y) < epsilon &&
      Math.abs(a.z - b.z) < epsilon &&
      Math.abs(a.w - b.w) < epsilon
    );
  }

  private getWinding(tri: PseudoTri): number {
    const [a, b, c] = tri;
    const ax = a.x / a.w;
    const ay = a.y / a.w;
    const bx = b.x / b.w;
    const by = b.y / b.w;
    const cx = c.x / c.w;
    const cy = c.y / c.w;

    return (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  }

  private matchWinding(tri: PseudoTri, referenceWinding: number): PseudoTri {
    const winding = this.getWinding(tri);
    if (!referenceWinding || !winding) {
      return tri;
    }

    return Math.sign(winding) === Math.sign(referenceWinding) ? tri : [tri[0], tri[2], tri[1]];
  }
}
