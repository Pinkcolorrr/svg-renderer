import { Camera } from "@/camera";
import { Triangle2 } from "@/primitives/triangle2.ts";
import { Vertex3 } from "@/primitives/vertex3.ts";
import { Scene } from "@/scene";
import { Matrix4x4 } from "@/shared/matrix-type.ts";
import { vectorMatrixProduct } from "@/shared/vector-matrix-product.ts";
import { SvgRenderer } from "@/svg-renderer";

export class Renderer {
  readonly renderer2D: SvgRenderer;
  height: number;
  width: number;

  constructor(containerRef: Element, height: number, width: number) {
    this.renderer2D = new SvgRenderer(containerRef, height, width);
    this.height = height;
    this.width = width;
  }

  render(scene: Scene, camera: Camera) {
    scene.objects.sort((a, b) => Math.abs(b.transforms.position.z) - Math.abs(a.transforms.position.z));

    const projected = scene.objects.map((mesh) => {
      const pipeline = [
        mesh.scaleMatrix,
        mesh.rotationMatrix,
        mesh.translationMatrix,
        camera.viewMatrix,
        camera.projectionMatrix,
      ];

      return mesh.triangles
        .map((triangle) => {
          const p1 = this.matrixPipeline(triangle.v1, pipeline);
          const p2 = this.matrixPipeline(triangle.v2, pipeline);
          const p3 = this.matrixPipeline(triangle.v3, pipeline);
          const p1s = this.toScreen(p1, this.width, this.height);
          const p2s = this.toScreen(p2, this.width, this.height);
          const p3s = this.toScreen(p3, this.width, this.height);

          return new Triangle2(p1s, p2s, p3s, triangle.styles);
        })
        .filter((tri) => tri.isClockwise);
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

  private matrixPipeline(vector: Vertex3, matrix: Matrix4x4[]) {
    let result = vector;

    matrix.forEach((matrix) => {
      result = vectorMatrixProduct(result, matrix);
    });

    return result;
  }
}
