import { Camera } from "../camera";
import { Light } from "../light";
import { Mesh } from "../mesh";
import { Triangle2 } from "../primitives/triangle2.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { matrixProduct } from "../shared/matrix-product.ts";
import { vectorMatrixProduct } from "../shared/vector-matrix-product.ts";
import { Vector4 } from "../vector4";
import { PLANES } from "./planes.ts";
import { Shader } from "./shader.ts";

type Points = [Vertex3, Vertex3, Vertex3];

/** Turns triangles of a mesh into the visible triangles on the screen. */
export class RenderPipe {
  private readonly mesh: Mesh;
  private readonly camera: Camera;
  private readonly lights: Light[];
  private readonly height: number;
  private readonly width: number;

  constructor(mesh: Mesh, camera: Camera, width: number, height: number, lights: Light[] = []) {
    this.mesh = mesh;
    this.camera = camera;
    this.lights = lights;
    this.height = height;
    this.width = width;
  }

  run(): Triangle2[] {
    const { mesh, camera } = this;
    const viewProjection = matrixProduct(camera.projectionMatrix, camera.viewMatrix);
    const matrix = matrixProduct(viewProjection, mesh.worldMatrix);

    // Triangles share vertices, so everything about a vertex is calculated once, before going through the triangles.
    const clipped = mesh.vertices.map((vertex) => vectorMatrixProduct(Vector4.fromVertex(vertex), matrix));
    const onScreen = clipped.map((vertex) => (isInsideOfAllPlanes(vertex) ? this.toScreen(vertex) : null));

    const shader = new Shader(mesh, this.lights);
    const triangles: Triangle2[] = [];

    for (const [index, [i1, i2, i3]] of mesh.indices.entries()) {
      const isBackSide = getOrientation(clipped[i1], clipped[i2], clipped[i3]) < 0;
      if (isBackSide && !mesh.bothSides) {
        continue;
      }

      const [p1, p2, p3] = [onScreen[i1], onScreen[i2], onScreen[i3]];
      const visible: Points[] = p1 && p2 && p3 ? [[p1, p2, p3]] : this.clip([clipped[i1], clipped[i2], clipped[i3]]);

      if (visible.length === 0) {
        continue;
      }

      const styles = shader.getStyles(index, isBackSide);
      for (const points of visible) {
        triangles.push(new Triangle2(...points, styles));
      }
    }

    return triangles;
  }

  private clip(triangle: Vector4[]): Points[] {
    let polygon = triangle;

    for (const { isInside, intersect } of PLANES) {
      polygon = clipAgainstPlane(polygon, isInside, intersect);
      if (polygon.length < 3) {
        return [];
      }
    }

    const [first, ...rest] = polygon.map((point) => this.toScreen(point));
    return rest.slice(1).map((point, i) => [first, rest[i], point]);
  }

  private toScreen({ x, y, z, w }: Vector4): Vertex3 {
    return new Vertex3(((x / w + 1) / 2) * this.width, ((1 - y / w) / 2) * this.height, z / w);
  }
}

function isInsideOfAllPlanes(point: Vector4): boolean {
  return PLANES.every(({ isInside }) => isInside(point));
}

/**
 * Positive when the triangle faces the camera, negative when it is turned away.
 *
 * It is the determinant of (x, y, w) and not the winding of x / w and y / w: division by a negative `w` mirrors
 * the points, so the winding is wrong for a triangle that goes behind the camera.
 */
function getOrientation(a: Vector4, b: Vector4, c: Vector4): number {
  return a.x * (b.y * c.w - c.y * b.w) - a.y * (b.x * c.w - c.x * b.w) + a.w * (b.x * c.y - c.x * b.y);
}

function clipAgainstPlane(
  polygon: Vector4[],
  isInside: (p: Vector4) => boolean,
  intersect: (a: Vector4, b: Vector4) => Vector4,
): Vector4[] {
  const result: Vector4[] = [];
  let prev = polygon[polygon.length - 1];
  let prevInside = isInside(prev);

  for (const curr of polygon) {
    const currInside = isInside(curr);

    if (currInside !== prevInside) {
      result.push(intersect(prev, curr));
    }
    if (currInside) {
      result.push(curr);
    }

    prev = curr;
    prevInside = currInside;
  }

  return removeDuplicates(result);
}

function removeDuplicates(polygon: Vector4[]): Vector4[] {
  return polygon.filter((point, i) => {
    const prev = polygon[(i || polygon.length) - 1];
    return prev === point || !isSamePoint(prev, point);
  });
}

function isSamePoint(a: Vector4, b: Vector4): boolean {
  const epsilon = 1e-9;
  return (
    Math.abs(a.x - b.x) < epsilon &&
    Math.abs(a.y - b.y) < epsilon &&
    Math.abs(a.z - b.z) < epsilon &&
    Math.abs(a.w - b.w) < epsilon
  );
}
