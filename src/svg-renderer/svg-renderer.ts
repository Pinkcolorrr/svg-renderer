import { isCircle } from "@/primitives/circle2.ts";
import { isPoly } from "@/primitives/poly2.ts";
import { Renderable2 } from "@/primitives/renderable2.ts";
import { SvgPrimitiveStyle } from "@/primitives/svg-primitive-style.ts";

const svgNS = "http://www.w3.org/2000/svg";

export class SvgRenderer {
  private readonly svgContainer: SVGSVGElement;
  private readonly container: HTMLDivElement = document.createElement("div");
  private readonly pathMap = new Map<string, SVGPathElement>();
  private prevRender = "";

  constructor(containerRef: Element, width: number, height: number) {
    this.svgContainer = document.createElementNS(svgNS, "svg");
    this.init(containerRef, width, height);
  }

  private init(containerRef: Element, width: number, height: number) {
    this.svgContainer.setAttribute("id", "svg-container");
    this.svgContainer.setAttribute("width", `${width}`);
    this.svgContainer.setAttribute("height", `${height}`);
    this.svgContainer.setAttribute("style", "position: absolute; top: 0; left: 0;");

    this.container.setAttribute("id", "svg-renderer-container");
    this.container.style.position = "relative";
    containerRef.appendChild(this.svgContainer);
  }

  render(objects: Renderable2[][]) {
    let currRender = "";
    const pathsToRender: SVGPathElement[] = [];

    objects.forEach((object, index) => {
      const groups = this.group(object, index);

      for (const key of groups.keys()) {
        const groupPrimitives = groups.get(key)!;
        const pathData = this.getPathData(groupPrimitives);

        const path = this.getPathElement(key, groupPrimitives[0].style);
        path.setAttribute("d", pathData);
        path.setAttribute("id", object[0].data?.id);

        currRender += key + pathData;
        pathsToRender.push(path);
      }
    });

    if (currRender !== this.prevRender) {
      this.prevRender = currRender;
      this.applyChanges(pathsToRender);
    }
  }

  private applyChanges(paths: SVGPathElement[]) {
    this.svgContainer.innerHTML = "";
    paths.forEach((path) => {
      this.svgContainer.appendChild(path);
    });
  }

  private getSvgElement() {
    const svgContainer = document.createElementNS(svgNS, "svg");
    svgContainer.setAttribute("id", "svg-container");
    svgContainer.setAttribute("width", `${1000}`);
    svgContainer.setAttribute("height", `${1000}`);
    svgContainer.setAttribute("style", "position: absolute; top: 0; left: 0;");
  }

  private getPathElement(groupKey: string, style?: SvgPrimitiveStyle): SVGPathElement {
    if (this.pathMap.has(groupKey)) {
      return this.pathMap.get(groupKey)!;
    }

    const path = document.createElementNS(svgNS, "path");
    path.id = groupKey;
    path.setAttribute("stroke-width", "1");
    path.setAttribute("fill-rule", "nonzero");

    if (style) {
      Object.entries(style).forEach(([key, value]) => {
        try {
          path.setAttribute(key, value);
        } catch (err) {
          console.error(err);
          return err;
        }
      });
    }

    this.pathMap.set(groupKey, path);
    return path;
  }

  private group(primitives: Renderable2[], index: number) {
    const groups = new Map<string, Renderable2[]>();

    for (const prim of primitives) {
      let styleKey = prim.style
        ? Object.entries(prim.style)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${value}`)
            .join("|")
        : "default";

      styleKey += index;

      if (!groups.has(styleKey)) {
        groups.set(styleKey, []);
      }
      groups.get(styleKey)!.push(prim);
    }

    return groups;
  }

  private getPathData(primitives: Renderable2[]): string {
    return primitives
      .map((primitive) => {
        if (isPoly(primitive)) {
          const points = primitive.points;
          if (points.length < 2) return "";
          let d = "";

          d += `M${points[0].x} ${points[0].y}`;
          for (let i = 1; i < points.length; i++) {
            d += `L${points[i].x} ${points[i].y}`;
          }

          if (primitive.closed) {
            d += "Z";
          }
          return d;
        }

        if (isCircle(primitive)) {
          const { pos, r } = primitive;
          if (r <= 0) return "";

          return [
            `M${pos.x + r} ${pos.y}`,
            `A${r} ${r} 0 1 0 ${pos.x - r} ${pos.y}`,
            `A${r} ${r} 0 1 0 ${pos.x + r} ${pos.y}`,
          ].join("");
        }
      })
      .join("");
  }
}
