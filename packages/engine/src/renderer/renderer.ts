import { Camera } from "../camera";
import { Scene } from "../scene";
import { SvgRenderer } from "../svg-renderer";
import { buildFrame } from "./frame.ts";

/** Draws a scene to the page: calculates a frame and passes it to the DOM. */
export class Renderer {
  private readonly svgRenderer: SvgRenderer;
  private readonly height: number;
  private readonly width: number;

  constructor(containerRef: Element, width: number, height: number) {
    this.svgRenderer = new SvgRenderer(containerRef, width, height);
    this.height = height;
    this.width = width;
  }

  render(scene: Scene, camera: Camera) {
    this.svgRenderer.render(buildFrame(scene, camera, this.width, this.height));
  }

  /** Returns a function that stops the loop. */
  setAnimationLoop(fn: () => void): () => void {
    const intervalId = setInterval(fn, 44);

    return () => clearInterval(intervalId);
  }
}
