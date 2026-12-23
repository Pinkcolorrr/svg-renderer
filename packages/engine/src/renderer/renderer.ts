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

  /**
   * Calls the function before every repaint of the page and passes the current time in milliseconds to it.
   * Returns a function that stops the loop.
   */
  setAnimationLoop(fn: (time: number) => void): () => void {
    const loop = (time: number) => {
      requestId = requestAnimationFrame(loop);
      fn(time);
    };
    let requestId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(requestId);
  }
}
