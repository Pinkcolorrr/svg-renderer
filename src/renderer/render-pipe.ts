import { Camera } from "@/camera";
import { Mesh } from "@/mesh";
import { Triangle2 } from "@/primitives/triangle2.ts";
import { Triangle3 } from "@/primitives/triangle3.ts";
import { Vertex3 } from "@/primitives/vertex3.ts";
import { PLANES } from "@/renderer/planes.ts";
import { Matrix4x4 } from "@/shared/matrix-type.ts";
import { pipe } from "@/shared/pipe.ts";
import { vectorMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { Vector4 } from "@/vector4";

type PseudoTri = [Vector4, Vector4, Vector4];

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
      (triangles) => triangles.map((tri) => this.backFaceCulling(tri)).filter(Boolean),
      (triangles) => triangles.flatMap((tri) => this.clip(tri!)),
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
    let triangles: PseudoTri[] = [tri];

    for (const { isInside, intersect } of PLANES) {
      triangles = triangles.flatMap((t) => this.clipAgainstPlane(t, isInside, intersect));
    }

    return triangles;
  }

  private normalize(tri: PseudoTri): PseudoTri {
    const p1 = new Vector4(tri[0].x / tri[0].w, tri[0].y / tri[0].w, tri[0].z / tri[0].w, tri[0].w);
    const p2 = new Vector4(tri[1].x / tri[1].w, tri[1].y / tri[1].w, tri[1].z / tri[1].w, tri[0].w);
    const p3 = new Vector4(tri[2].x / tri[2].w, tri[2].y / tri[2].w, tri[2].z / tri[2].w, tri[0].w);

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
    tri: PseudoTri,
    isInside: (p: Vector4) => boolean,
    intersect: (a: Vector4, b: Vector4) => Vector4,
  ): PseudoTri[] {
    const referenceWinding = this.getWinding(tri);
    const inside: Vector4[] = tri.filter(isInside);
    const outside: Vector4[] = tri.filter((p) => !isInside(p));

    if (inside.length === 0) return [];

    if (inside.length === 3) return [tri];

    if (inside.length === 1) {
      const [i] = inside;
      const [o1, o2] = outside;
      return [this.matchWinding([i, intersect(i, o1), intersect(i, o2)], referenceWinding)];
    }

    if (inside.length === 2) {
      const [i1, i2] = inside;
      const [o] = outside;
      const p1 = intersect(i1, o);
      const p2 = intersect(i2, o);

      return [this.matchWinding([i1, i2, p1], referenceWinding), this.matchWinding([i2, p1, p2], referenceWinding)];
    }

    return [];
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

  private tessellation(tri: Triangle3): Triangle3[] {
    if (tri.area > 0.02) {
      return this.subdivideTriangleGrid(tri, 5).flatMap((tri) => this.tessellation(tri));
    }

    return [tri];
  }

  private subdivideTriangleGrid(tri: Triangle3, divisions: number): Triangle3[] {
    const result: Triangle3[] = [];

    for (let i = 0; i < divisions; i++) {
      for (let j = 0; j < divisions - i; j++) {
        const a = i / divisions;
        const b = j / divisions;
        const c = 1 - a - b;

        const a1 = (i + 1) / divisions;
        const b1 = j / divisions;
        const c1 = 1 - a1 - b1;

        const a2 = i / divisions;
        const b2 = (j + 1) / divisions;
        const c2 = 1 - a2 - b2;

        const a3 = (i + 1) / divisions;
        const b3 = (j + 1) / divisions;
        const c3 = 1 - a3 - b3;

        const p0 = this.barycentricLerp(tri.p1, tri.p2, tri.p3, a, b, c);
        const p1 = this.barycentricLerp(tri.p1, tri.p2, tri.p3, a1, b1, c1);
        const p2 = this.barycentricLerp(tri.p1, tri.p2, tri.p3, a2, b2, c2);
        const p3 = this.barycentricLerp(tri.p1, tri.p2, tri.p3, a3, b3, c3);

        result.push(new Triangle3(p0, p1, p2, tri.styles));
        if (i + j + 1 < divisions) {
          result.push(new Triangle3(p1, p3, p2, tri.styles));
        }
      }
    }

    return result;
  }

  private barycentricLerp(A: Vertex3, B: Vertex3, C: Vertex3, x: number, y: number, z: number): Vertex3 {
    return new Vertex3(x * A.x + y * B.x + z * C.x, x * A.y + y * B.y + z * C.y, x * A.z + y * B.z + z * C.z);
  }
}
