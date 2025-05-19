import { Camera } from "@/camera";
import { Triangle2 } from "@/primitives/triangle2.ts";
import { Vertex3 } from "@/primitives/vertex3.ts";
import { Scene } from "@/scene";
import { vertexMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { SvgRenderer } from "@/svg-renderer";

export class Renderer {
  readonly renderer2D: SvgRenderer;

  constructor(containerRef: Element, height: number, width: number) {
    this.renderer2D = new SvgRenderer(containerRef, height, width);
  }

  render(scene: Scene, camera: Camera) {
    const objects = scene.objects;

    const triangles = objects.map((object) => object.triangles).flat();

    const projected = triangles.map((triangle) => {
      const p1 = vertexMatrixProduct(triangle.v1, camera.projectionMatrix);
      const p2 = vertexMatrixProduct(triangle.v2, camera.projectionMatrix);
      const p3 = vertexMatrixProduct(triangle.v3, camera.projectionMatrix);
      const p1s = this.toScreen(p1, window.innerWidth, window.innerHeight);
      const p2s = this.toScreen(p2, window.innerWidth, window.innerHeight);
      const p3s = this.toScreen(p3, window.innerWidth, window.innerHeight);

      return new Triangle2(p1s, p2s, p3s, triangle.styles);
    });

    this.renderer2D.render(projected);
  }

  setAnimationLoop(fn: () => void): void {
    setInterval(() => {
      fn();
    }, 44);
  }

  private toScreen(vert: Vertex3, width: number, height: number) {
    const x_screen = ((vert.x + 1) / 2) * width;
    const y_screen = ((1 - vert.y) / 2) * height;

    return new Vertex3(x_screen, y_screen, vert.z);
  }
}
