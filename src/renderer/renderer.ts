import { Camera } from "@/camera";
import { Mesh } from "@/mesh";
import { Triangle2 } from "@/primitives/triangle2.ts";
import { RenderPipe } from "@/renderer/render-pipe.ts";
import { Scene } from "@/scene";
import { vectorMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { findVertexDistance } from "@/shared/vertex-distance.ts";
import { SvgRenderer } from "@/svg-renderer";
import { Vector4 } from "@/vector4";

export class Renderer {
  readonly renderer2D: SvgRenderer;
  height: number;
  width: number;

  constructor(containerRef: Element, width: number, height: number) {
    this.renderer2D = new SvgRenderer(containerRef, width, height);
    this.height = height;
    this.width = width;
  }

  render(scene: Scene, camera: Camera) {
    const objects = [...scene.objects];
    objects.sort((a, b) => {
      const aCentroid = this.getMeshWorldCentroid(a);
      const bCentroid = this.getMeshWorldCentroid(b);

      const aToCamera = findVertexDistance(aCentroid, camera.position);
      const bToCamera = findVertexDistance(bCentroid, camera.position);

      return aToCamera > bToCamera ? -1 : 1;
    });

    const projected = objects.map((mesh) => {
      const renderPipe = new RenderPipe(mesh, camera, this.width, this.height);
      return mesh.triangles
        .flatMap((triangle) => renderPipe.apply(triangle))
        .sort((a, b) => this.getTriangleDepth(b) - this.getTriangleDepth(a));
    });

    this.renderer2D.render(projected);
  }

  setAnimationLoop(fn: () => void): void {
    setInterval(() => {
      fn();
    }, 44);
  }

  private getMeshWorldCentroid(mesh: Mesh): { x: number; y: number; z: number } {
    if (!mesh.triangles || mesh.triangles.length === 0) {
      if ((mesh as any).transforms?.position) {
        return (mesh as any).transforms.position;
      }
      return { x: 0, y: 0, z: 0 };
    }

    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let count = 0;

    for (const tri of mesh.triangles) {
      const verts = [tri.p1, tri.p2, tri.p3];
      for (const v of verts) {
        sumX += (v as any).x;
        sumY += (v as any).y;
        sumZ += (v as any).z;
        count++;
      }
    }

    const centroid = { x: sumX / count, y: sumY / count, z: sumZ / count };

    const v = Vector4.fromVertex(centroid);
    const vRot = vectorMatrixProduct(v, (mesh as any).rotationMatrix);
    const vScale = vectorMatrixProduct(vRot, (mesh as any).scaleMatrix);
    const vWorld = vectorMatrixProduct(vScale, (mesh as any).translationMatrix);

    return { x: vWorld.x / vWorld.w, y: vWorld.y / vWorld.w, z: vWorld.z / vWorld.w };
  }

  private getTriangleDepth(triangle: Triangle2): number {
    let depthSum = 0;
    let depthPoints = 0;

    for (const point of triangle.points as Array<{ z?: unknown }>) {
      if (typeof point.z === "number" && Number.isFinite(point.z)) {
        depthSum += point.z;
        depthPoints += 1;
      }
    }

    if (depthPoints === 0) {
      return 0;
    }

    return depthSum / depthPoints;
  }
}
