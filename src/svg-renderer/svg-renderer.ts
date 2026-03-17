import { isCircle } from "@/primitives/circle2.ts";
import { isPoly } from "@/primitives/poly2.ts";
import { Renderable2 } from "@/primitives/renderable2.ts";
import { SvgPrimitiveStyle } from "@/primitives/svg-primitive-style.ts";

const svgNS = "http://www.w3.org/2000/svg";

interface DomRenderableObject {
  path: SVGPathElement;
  svg: SVGSVGElement;
}

export class SvgRenderer {
  private readonly container: HTMLDivElement = document.createElement("div");
  private readonly width: number;
  private readonly height: number;
  private prevRender = "";

  constructor(containerRef: Element, width: number, height: number) {
    this.init(containerRef, width, height);
    this.width = width;
    this.height = height;
  }

  private init(containerRef: Element, width: number, height: number) {
    this.container.setAttribute("id", "svg-renderer-container");
    this.container.setAttribute("width", `${width}`);
    this.container.setAttribute("height", `${height}`);
    this.container.setAttribute("style", "position: absolute; top: 0; left: 0;");

    containerRef.appendChild(this.container);
  }

  render(objects: Renderable2[][]) {
    let currRender = "";
    const objectsToRender: DomRenderableObject[] = [];

    objects.forEach((object) => {
      const styleGroups = this.group(object);
      const svg = this.getSvgElement(object[0]?.data?.id);

      for (const key of styleGroups.keys()) {
        const groupPrimitives = styleGroups.get(key)!;
        const pathData = this.getPathData(groupPrimitives);

        const path = this.getPathElement(key, groupPrimitives[0].styles);
        path.setAttribute("d", pathData);

        currRender += key + pathData;
        objectsToRender.push({ svg, path });
      }
    });

    if (currRender !== this.prevRender) {
      this.prevRender = currRender;
      this.applyChanges(objectsToRender);
    }
  }

  private applyChanges(objects: DomRenderableObject[]) {
    this.container.innerHTML = "";
    objects.forEach((object) => {
      object.svg.appendChild(object.path);
      this.container.appendChild(object.svg);
    });
  }

  private getSvgElement(id: number) {
    const svgContainer = document.createElementNS(svgNS, "svg");
    svgContainer.setAttribute("id", `${id}`);
    svgContainer.setAttribute("width", `${this.width}`);
    svgContainer.setAttribute("height", `${this.height}`);
    svgContainer.setAttribute("style", "position: absolute; top: 0; left: 0;");
    return svgContainer;
  }

  private getPathElement(groupKey: string, style?: SvgPrimitiveStyle): SVGPathElement {
    const path = document.createElementNS(svgNS, "path");
    path.id = groupKey;
    path.setAttribute("stroke-width", "1");
    path.setAttribute("fill-rule", "nonzero");

    if (style) {
      Object.entries(style).forEach(([key, value]) => {
        try {
          if (key === "brightness") {
            let style = path.getAttribute("styles") ?? "";
            style += `filter: brightness(${value});`;
            path.setAttribute("style", style);
          }

          path.setAttribute(key, value);
        } catch (err) {
          console.error(err);
          return err;
        }
      });
    }

    return path;
  }

  private group(primitives: Renderable2[]) {
    const groups = new Map<string, Renderable2[]>();

    for (const prim of primitives) {
      let key = prim.styles
        ? Object.entries(prim.styles)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, value]) => `${key}:${value}`)
            .join("|")
        : "default";

      key += primitives[0]?.data?.id;
      if (isPoly(prim)) {
        const depthBucket = this.getDepthBucket(prim);
        if (depthBucket !== null) {
          key += `|z:${depthBucket}`;
        }
        key += `|w:${this.getPolyWindingSign(prim)}`;
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(prim);
    }

    return groups;
  }

  private getPolyWindingSign(primitive: Renderable2): -1 | 0 | 1 {
    if (!isPoly(primitive) || !primitive.closed || primitive.points.length < 3) {
      return 0;
    }

    let twiceArea = 0;
    const points = primitive.points;

    for (let i = 0; i < points.length; i++) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      twiceArea += curr.x * next.y - next.x * curr.y;
    }

    if (Math.abs(twiceArea) < 1e-9) {
      return 0;
    }

    return twiceArea > 0 ? 1 : -1;
  }

  private getDepthBucket(primitive: Renderable2): number | null {
    if (!isPoly(primitive) || primitive.points.length === 0) {
      return null;
    }

    let sumDepth = 0;
    let depthPoints = 0;
    for (const point of primitive.points as Array<{ z?: unknown }>) {
      if (typeof point.z === "number" && Number.isFinite(point.z)) {
        sumDepth += point.z;
        depthPoints += 1;
      }
    }

    if (depthPoints === 0) {
      return null;
    }

    const depth = sumDepth / depthPoints;
    const clamped = Math.max(-1, Math.min(1, depth));
    const buckets = 96;
    return Math.floor(((clamped + 1) / 2) * (buckets - 1));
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
