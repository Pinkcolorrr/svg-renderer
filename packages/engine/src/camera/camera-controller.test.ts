import { afterEach, beforeEach, expect, test } from "bun:test";

import { Camera } from "./camera.ts";
import { CameraController } from "./camera-controller.ts";

const originalWindow = globalThis.window;
const listeners = new Set<unknown>();
const intervals = new Set<unknown>();
let target: EventTarget;

beforeEach(() => {
  listeners.clear();
  intervals.clear();
  target = new EventTarget();
  globalThis.window = {
    addEventListener(type: string, listener: EventListener) {
      listeners.add(listener);
      target.addEventListener(type, listener);
    },
    removeEventListener(type: string, listener: EventListener) {
      listeners.delete(listener);
      target.removeEventListener(type, listener);
    },
    setInterval(fn: () => void) {
      const id = setInterval(fn, 1);
      intervals.add(id);
      return id;
    },
  } as unknown as typeof window;
});

afterEach(() => {
  intervals.forEach((id) => clearInterval(id as Timer));
  globalThis.window = originalWindow;
});

function createCamera(): Camera {
  const camera = new Camera(50, 1, 1, 100);
  camera.setPosition(0, 0, 10);
  return camera;
}

function press(key: string) {
  target.dispatchEvent(Object.assign(new Event("keydown"), { key, code: key }));
}

test("doesn't listen to the page when controls are off", () => {
  new CameraController(createCamera(), { allowKeyboardControl: false, allowMouseControl: false });

  expect(listeners.size).toBe(0);
});

test("dispose removes all the listeners", () => {
  const controller = new CameraController(createCamera());
  expect(listeners.size).toBeGreaterThan(0);

  controller.dispose();

  expect(listeners.size).toBe(0);
});

test("dispose stops the movement even if a key is still held", async () => {
  const camera = createCamera();
  const controller = new CameraController(camera);

  press("w");
  await Bun.sleep(20);
  expect(camera.position.z).toBeLessThan(10);

  controller.dispose();
  const stoppedAt = camera.position.z;
  await Bun.sleep(20);
  expect(camera.position.z).toBe(stoppedAt);
});
