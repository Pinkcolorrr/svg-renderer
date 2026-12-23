import { Camera } from "@/camera";
import { Mesh } from "@/mesh";
import { splitToDepthLayers } from "@/renderer/depth-layers.ts";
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
      const triangles = mesh.triangles.flatMap((triangle) => renderPipe.apply(triangle));

      return splitToDepthLayers(triangles).flatMap((layer, index) => {
        layer.forEach((triangle) => (triangle.layer = index));
        return layer;
      });
    });

    this.renderer2D.render(projected);
  }

  setAnimationLoop(fn: () => void): void {
    setInterval(() => {
      fn();
    }, 44);
  }

  private getMeshWorldCentroid(mesh: Mesh): { x: number; y: number; z: number } {
    if (mesh.indices.length === 0) {
      return mesh.transforms.position;
    }

    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let count = 0;

    for (const tri of mesh.triangles) {
      const verts = [tri.p1, tri.p2, tri.p3];
      for (const v of verts) {
        sumX += v.x;
        sumY += v.y;
        sumZ += v.z;
        count++;
      }
    }

    const centroid = { x: sumX / count, y: sumY / count, z: sumZ / count };

    const v = Vector4.fromVertex(centroid);
    const vRot = vectorMatrixProduct(v, mesh.rotationMatrix);
    const vScale = vectorMatrixProduct(vRot, mesh.scaleMatrix);
    const vWorld = vectorMatrixProduct(vScale, mesh.translationMatrix);

    return { x: vWorld.x / vWorld.w, y: vWorld.y / vWorld.w, z: vWorld.z / vWorld.w };
  }
}
