import { afterAll, afterEach, describe, expect, spyOn, test } from "bun:test";

import { Vector4 } from "../vector4";
import { Object3 } from ".";

const fetchSpy = spyOn(globalThis, "fetch");

afterEach(() => {
  fetchSpy.mockReset();
});

afterAll(() => {
  fetchSpy.mockRestore();
});

test("creates a mesh with the given options and loads it once", async () => {
  fetchSpy.mockResolvedValue(new Response("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3"));
  const object = new Object3("/model.obj", { styles: { fill: "green" }, transforms: { scale: new Vector4(2, 2, 2) } });

  const mesh = await object.getMesh();

  expect(mesh.indices).toEqual([[0, 1, 2]]);
  expect(mesh.styles).toEqual({ fill: "green" });
  expect(mesh.transforms.scale).toEqual(new Vector4(2, 2, 2));
  expect(await object.getMesh()).toBe(mesh);
  expect(fetchSpy).toHaveBeenCalledTimes(1);
});

test("reports a missing file instead of creating an empty mesh", async () => {
  fetchSpy.mockResolvedValue(new Response("Not found", { status: 404 }));

  await expect(new Object3("/missing.obj").getMesh()).rejects.toThrow("Failed to load /missing.obj: 404");
});

describe("materials", () => {
  const files: Record<string, string> = {
    "/models/sword.obj":
      "mtllib sword.mtl\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\nusemtl steel\nf 1 2 3\nusemtl lost\nf 1 2 3",
    "/models/sword.mtl": "newmtl steel\nKd 0 0 1",
  };

  function serve(served: Record<string, string>) {
    fetchSpy.mockImplementation((async (url: string) =>
      url in served ? new Response(served[url]) : new Response("", { status: 404 })) as typeof fetch);
  }

  test("are loaded from the folder of the model", async () => {
    serve(files);
    const mesh = await new Object3("/models/sword.obj").getMesh();

    expect(mesh.triangleMaterials).toEqual([undefined, { color: [0, 0, 1] }, undefined]);
  });

  test("aren't loaded when the options have a color", async () => {
    serve(files);
    await new Object3("/models/sword.obj", { styles: { fill: "red" } }).getMesh();
    await new Object3("/models/sword.obj", { material: { color: [1, 0, 0] } }).getMesh();

    expect(fetchSpy.mock.calls.map(([url]) => url)).toEqual(["/models/sword.obj", "/models/sword.obj"]);
  });

  test("a missing file is reported, but doesn't hide the model", async () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    serve({ "/models/sword.obj": files["/models/sword.obj"] });
    const mesh = await new Object3("/models/sword.obj").getMesh();

    expect(mesh.indices).toHaveLength(3);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
