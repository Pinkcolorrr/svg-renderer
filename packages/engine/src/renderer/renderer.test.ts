import { afterEach, beforeEach, expect, test } from "bun:test";

import { Renderer } from "./renderer.ts";

const original = { ...globalThis };
let requests: Map<number, FrameRequestCallback>;

beforeEach(() => {
  let lastId = 0;
  requests = new Map();
  Object.assign(globalThis, {
    document: { createElement: () => ({ setAttribute() {} }) },
    requestAnimationFrame: (fn: FrameRequestCallback) => {
      requests.set(++lastId, fn);
      return lastId;
    },
    cancelAnimationFrame: (id: number) => requests.delete(id),
  });
});

afterEach(() => {
  for (const name of ["document", "requestAnimationFrame", "cancelAnimationFrame"] as const) {
    if (name in original) {
      Object.assign(globalThis, { [name]: original[name] });
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
});

function repaint(time: number) {
  const callbacks = [...requests.values()];
  requests.clear();
  callbacks.forEach((fn) => fn(time));
}

function createRenderer(): Renderer {
  return new Renderer({ appendChild() {} } as unknown as Element, 100, 100);
}

test("calls the function once per repaint until stopped", () => {
  const times: number[] = [];
  const stop = createRenderer().setAnimationLoop((time) => times.push(time));

  repaint(10);
  repaint(20);
  stop();
  repaint(30);

  expect(times).toEqual([10, 20]);
});

test("can be stopped from the function itself", () => {
  let calls = 0;
  const stop = createRenderer().setAnimationLoop(() => {
    calls++;
    stop();
  });

  repaint(10);
  repaint(20);

  expect(calls).toBe(1);
});
