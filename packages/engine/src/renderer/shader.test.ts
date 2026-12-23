import { describe, expect, test } from "bun:test";

import { AmbientLight, DirectionLight, Light } from "../light";
import { Mesh, MeshOptions, MeshParams } from "../mesh";
import { Vertex3 } from "../primitives/vertex3.ts";
import { Vector4 } from "../vector4";
import { Shader } from "./shader.ts";

const TOWARDS_SCREEN = new Vector4(0, 0, -1);

// Two triangles look at positive z.
function createMesh(options: MeshOptions & Pick<MeshParams, "triangleMaterials"> = {}): Mesh {
  return new Mesh({
    vertices: [new Vertex3(0, 0, 0), new Vertex3(1, 0, 0), new Vertex3(1, 1, 0), new Vertex3(0, 1, 0)],
    indices: [
      [0, 1, 2],
      [2, 3, 0],
    ],
    ...options,
  });
}

function getFill(mesh: Mesh, lights: Light[], isBackSide = false): string | undefined {
  return new Shader(mesh, lights).getStyles(0, isBackSide).fill;
}

describe("colors", () => {
  test("a triangle has its own material, then the material of the mesh, then the default one", () => {
    const shader = new Shader(
      createMesh({ material: { color: [0, 1, 0] }, triangleMaterials: [{ color: [1, 0, 0] }, undefined] }),
      [],
    );

    expect(shader.getStyles(0, false).fill).toBe("#ff0000");
    expect(shader.getStyles(1, false).fill).toBe("#00ff00");
    expect(getFill(createMesh(), [])).toBe("#cccccc");
  });

  test("the stroke repeats the fill, but can be changed", () => {
    const material = { color: [1, 0, 0], opacity: 0.5 } as const;

    expect(new Shader(createMesh({ material }), []).getStyles(0, false)).toEqual({
      fill: "#ff0000",
      stroke: "#ff0000",
      opacity: 0.5,
    });
    expect(
      new Shader(createMesh({ material, styles: { stroke: "black", "stroke-width": 3 } }), []).getStyles(0, false),
    ).toEqual({ fill: "#ff0000", stroke: "black", "stroke-width": 3, opacity: 0.5 });
  });

  test("fill from styles ignores materials and lights", () => {
    const mesh = createMesh({ styles: { fill: "red" }, material: { color: [0, 1, 0] } });

    expect(new Shader(mesh, [new AmbientLight(0.1)]).getStyles(0, false)).toEqual({ fill: "red" });
  });
});

describe("light", () => {
  const material = { color: [1, 1, 1] } as const;

  test("lights only the sides turned to it", () => {
    const light = new DirectionLight(TOWARDS_SCREEN);

    expect(getFill(createMesh({ material }), [light])).toBe("#ffffff");
    expect(getFill(createMesh({ material }), [light], true)).toBe("#000000");
    expect(getFill(createMesh({ material, transforms: { rotation: new Vector4(0, 180, 0) } }), [light])).toBe(
      "#000000",
    );
  });

  test("darkens an inclined surface, whatever the scale of the mesh is", () => {
    const transforms = { rotation: new Vector4(0, 60, 0), scale: new Vector4(7, 7, 7) };

    expect(getFill(createMesh({ material, transforms }), [new DirectionLight(TOWARDS_SCREEN)])).toBe("#808080");
  });

  test("sums the lights up to the full color", () => {
    expect(getFill(createMesh({ material }), [new AmbientLight(0.25), new AmbientLight(0.25)])).toBe("#808080");
    expect(getFill(createMesh({ material }), [new AmbientLight(0.9), new AmbientLight(0.9)])).toBe("#ffffff");
  });

  test("close shades are the same object, so that triangles can be merged", () => {
    const mesh = createMesh({ material });
    mesh.vertices[3] = new Vertex3(0, 1, 0.01);
    const shader = new Shader(mesh, [new DirectionLight(TOWARDS_SCREEN)]);

    expect(shader.getStyles(0, false)).toBe(shader.getStyles(1, false));
  });
});
