import { afterAll, afterEach, expect, spyOn, test } from "bun:test";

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
