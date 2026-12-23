import { SvgPrimitiveStyle } from "../primitives/svg-primitive-style.ts";
import { Frame, FrameObject, FramePath } from "../renderer/frame.ts";

const svgNS = "http://www.w3.org/2000/svg";

/** Puts calculated frames to the DOM. */
export class SvgRenderer {
  private readonly container: HTMLDivElement = document.createElement("div");
  private prevRender = "";

  constructor(containerRef: Element, width: number, height: number) {
    this.container.setAttribute("id", "svg-renderer-container");
    this.container.setAttribute("width", `${width}`);
    this.container.setAttribute("height", `${height}`);
    this.container.setAttribute("style", "position: absolute; top: 0; left: 0;");

    containerRef.appendChild(this.container);
  }

  render(frame: Frame) {
    const objects = frame.objects.filter(({ paths }) => paths.length > 0);
    const currRender = objects.flatMap(({ paths }) => paths.map(({ id, d }) => id + d)).join("");

    if (currRender !== this.prevRender) {
      this.prevRender = currRender;
      this.container.replaceChildren(...objects.map((object) => this.createSvg(object, frame)));
    }
  }

  private createSvg({ id, paths }: FrameObject, { width, height }: Frame): SVGSVGElement {
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("id", `${id}`);
    svg.setAttribute("width", `${width}`);
    svg.setAttribute("height", `${height}`);
    svg.setAttribute("style", "position: absolute; top: 0; left: 0;");
    svg.append(...paths.map((path) => this.createPath(path)));
    return svg;
  }

  private createPath({ id, d, styles = {} }: FramePath): SVGPathElement {
    const path = document.createElementNS(svgNS, "path");
    path.id = id;
    path.setAttribute("stroke-width", "1");
    path.setAttribute("fill-rule", "nonzero");
    path.setAttribute("d", d);
    this.applyStyles(path, styles);
    return path;
  }

  private applyStyles(path: SVGPathElement, { brightness, ...attributes }: SvgPrimitiveStyle) {
    if (brightness !== undefined) {
      path.setAttribute("style", `filter: brightness(${brightness});`);
    }

    for (const [name, value] of Object.entries(attributes)) {
      if (value !== undefined) {
        path.setAttribute(name, `${value}`);
      }
    }
  }
}
