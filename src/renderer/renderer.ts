import { Camera } from "@/camera";
import { RenderPipe } from "@/renderer/render-pipe.ts";
import { Scene } from "@/scene";
import { SvgRenderer } from "@/svg-renderer";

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
    objects.sort((a, b) => Math.abs(b.transforms.position.z) - Math.abs(a.transforms.position.z));

    const projected = scene.objects.map((mesh) => {
      const renderPipe = new RenderPipe(mesh, camera, this.width, this.height);
      return mesh.triangles.map((triangle) => renderPipe.apply(triangle)).flat();
    });

    this.renderer2D.render(projected);
  }

  setAnimationLoop(fn: () => void): void {
    setInterval(() => {
      fn();
    }, 44);
  }
}
