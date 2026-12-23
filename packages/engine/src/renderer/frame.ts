import { Camera } from "../camera";
import { Mesh } from "../mesh";
import { Renderable2 } from "../primitives/renderable2.ts";
import { SvgPrimitiveStyle } from "../primitives/svg-primitive-style.ts";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Scene } from "../scene";
import { findVertexDistance } from "../shared/vertex-distance.ts";
import { splitToDepthLayers } from "./depth-layers.ts";
import { getPathData } from "./path-data.ts";
import { RenderPipe } from "./render-pipe.ts";

export interface FramePath {
  /** Unique within the frame. */
  id: string;
  /** Value of the `d` attribute. */
  d: string;
  styles?: SvgPrimitiveStyle;
}

export interface FrameObject {
  /** Id of the mesh. */
  id: number;
  /** Ordered from back to front. */
  paths: FramePath[];
}

export interface Frame {
  width: number;
  height: number;
  /** Ordered from back to front. */
  objects: FrameObject[];
}

/** Calculates what to draw. Doesn't touch the DOM, so it works outside of a browser too. */
export function buildFrame(scene: Scene, camera: Camera, width: number, height: number): Frame {
  const objects = scene.objects
    .map((mesh) => ({ mesh, distance: findVertexDistance(getWorldCentroid(mesh), camera.position) }))
    .sort((a, b) => b.distance - a.distance)
    .map(({ mesh }) => ({ id: mesh.id, paths: buildPaths(mesh, camera, width, height) }));

  return { width, height, objects };
}

function buildPaths(mesh: Mesh, camera: Camera, width: number, height: number): FramePath[] {
  const renderPipe = new RenderPipe(mesh, camera, width, height);
  const triangles = mesh.triangles.flatMap((triangle) => renderPipe.apply(triangle));

  // A path paints its strokes above all its fills, so overlapping triangles must go to different paths.
  return splitToDepthLayers(triangles).flatMap((layer, index) =>
    [...groupByStyle(layer)].map(([style, primitives]) => ({
      id: `${style}|mesh:${mesh.id}|layer:${index}`,
      d: getPathData(primitives),
      styles: primitives[0].styles,
    })),
  );
}

function groupByStyle(primitives: Renderable2[]): Map<string, Renderable2[]> {
  const groups = new Map<string, Renderable2[]>();

  for (const primitive of primitives) {
    const key = getStyleKey(primitive.styles);
    const group = groups.get(key);
    if (group) {
      group.push(primitive);
    } else {
      groups.set(key, [primitive]);
    }
  }

  return groups;
}

function getStyleKey(styles: SvgPrimitiveStyle = {}): string {
  return Object.entries(styles)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}:${value}`)
    .join("|");
}

function getWorldCentroid(mesh: Mesh): Vertex3 {
  if (mesh.indices.length === 0) {
    return mesh.transforms.position;
  }

  const vertices = mesh.worldVertices;
  const centroid = new Vertex3(0, 0, 0);
  const count = mesh.indices.length * 3;

  for (const index of mesh.indices.flat()) {
    centroid.x += vertices[index].x / count;
    centroid.y += vertices[index].y / count;
    centroid.z += vertices[index].z / count;
  }

  return centroid;
}
