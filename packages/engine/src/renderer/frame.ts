import { Camera } from "../camera";
import { Light } from "../light";
import { Mesh } from "../mesh";
import { Renderable2 } from "../primitives/renderable2.ts";
import { SvgPrimitiveStyle } from "../primitives/svg-primitive-style.ts";
import { Scene } from "../scene";
import { vectorMatrixProduct } from "../shared/vector-matrix-product.ts";
import { findVertexDistance } from "../shared/vertex-distance.ts";
import { Vector4 } from "../vector4";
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
    .map(({ mesh }) => ({ id: mesh.id, paths: buildPaths(mesh, scene.lights, camera, width, height) }));

  return { width, height, objects };
}

function buildPaths(mesh: Mesh, lights: Light[], camera: Camera, width: number, height: number): FramePath[] {
  const triangles = new RenderPipe(mesh, camera, width, height, lights).run();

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
  // Many primitives share one styles object, there is no need to build the same key again and again.
  const keys = new Map<SvgPrimitiveStyle | undefined, string>();

  for (const primitive of primitives) {
    const key = keys.get(primitive.styles) ?? getStyleKey(primitive.styles);
    keys.set(primitive.styles, key);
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

function getWorldCentroid(mesh: Mesh): Vector4 {
  if (mesh.indices.length === 0) {
    return mesh.transforms.position;
  }

  // Transformations keep the centroid, so it's enough to transform the centroid alone.
  const centroid = new Vector4(0, 0, 0);
  const count = mesh.indices.length * 3;

  for (const triangle of mesh.indices) {
    for (const index of triangle) {
      const { x, y, z } = mesh.vertices[index];
      centroid.x += x / count;
      centroid.y += y / count;
      centroid.z += z / count;
    }
  }

  return vectorMatrixProduct(centroid, mesh.worldMatrix);
}
