import { afterEach, beforeEach, expect, test } from "bun:test";

import { Camera } from "./camera.ts";
import { CameraController } from "./camera-controller.ts";

const originalWindow = globalThis.window;
const listeners = new Set<unknown>();
const frames = new Map<number, (time: number) => void>();
let target: EventTarget;
let time = 0;

beforeEach(() => {
  listeners.clear();
  frames.clear();
  target = new EventTarget();
  let lastId = 0;
  globalThis.window = {
    addEventListener(type: string, listener: EventListener) {
      listeners.add(listener);
      target.addEventListener(type, listener);
    },
    removeEventListener(type: string, listener: EventListener) {
      listeners.delete(listener);
      target.removeEventListener(type, listener);
    },
    requestAnimationFrame(fn: (time: number) => void) {
      frames.set(++lastId, fn);
      return lastId;
    },
    cancelAnimationFrame(id: number) {
      frames.delete(id);
    },
  } as unknown as typeof window;
});

afterEach(() => {
  globalThis.window = originalWindow;
});

function createCamera(): Camera {
  const camera = new Camera(50, 1, 1, 100);
  camera.setPosition(0, 0, 10);
  return camera;
}

function dispatch(type: string, params: object = {}) {
  target.dispatchEvent(Object.assign(new Event(type), params));
}

function drag(dx: number, dy: number) {
  dispatch("pointerdown", { pointerId: 1, button: 0, buttons: 1, clientX: 0, clientY: 0 });
  dispatch("pointermove", { pointerId: 1, buttons: 1, clientX: dx, clientY: dy });
  dispatch("pointerup", { pointerId: 1, button: 0, buttons: 0, clientX: dx, clientY: dy });
}

/** The first frame only starts the countdown. */
function skipSecond() {
  repaint([0, ...new Array<number>(20).fill(50)]);
}

function repaint(steps: number[]) {
  for (const step of steps) {
    time += step;
    const current = [...frames.values()];
    frames.clear();
    current.forEach((fn) => fn(time));
  }
}

/** Pitch of the view in degrees. */
function getPitch({ position, lookAt }: Camera): number {
  return (Math.asin((lookAt.y - position.y) / 10) * 180) / Math.PI;
}

test("doesn't listen to the page when controls are off", () => {
  new CameraController(createCamera(), { allowKeyboardControl: false, allowMouseControl: false });

  expect(listeners.size).toBe(0);
});

test("dispose removes all the listeners and stops the movement even if a key is still held", () => {
  const camera = createCamera();
  const controller = new CameraController(camera);
  expect(listeners.size).toBeGreaterThan(0);
  dispatch("keydown", { code: "KeyW" });
  skipSecond();
  const stoppedAt = camera.position.z;

  controller.dispose();
  skipSecond();

  expect(listeners.size).toBe(0);
  expect(camera.position.z).toBe(stoppedAt);
});

test.each([
  ["KeyW", 0, 0, -5],
  ["KeyS", 0, 0, 5],
  ["KeyA", -5, 0, 0],
  ["KeyD", 5, 0, 0],
  ["KeyE", 0, 5, 0],
  ["KeyQ", 0, -5, 0],
])("%s moves the camera without turning it in any keyboard layout", (code, x, y, z) => {
  const camera = createCamera();
  new CameraController(camera, { speed: 5 });

  dispatch("keydown", { code, key: "ц" });
  skipSecond();

  expect(camera.lookAt.x).toBeCloseTo(x);
  expect(camera.lookAt.z).toBeCloseTo(z);
  expect(camera.lookAt.y).toBeCloseTo(y);
  expect(camera.position.x).toBeCloseTo(x);
  expect(camera.position.y).toBeCloseTo(y);
  expect(camera.position.z).toBeCloseTo(10 + z);
});

test("the camera moves where it looks", () => {
  const camera = createCamera();
  camera.setPosition(0, 10, 10);
  new CameraController(camera, { speed: 5 });

  dispatch("keydown", { code: "KeyW" });
  skipSecond();

  expect(camera.position.y).toBeCloseTo(10 - 5 / Math.SQRT2);
  expect(camera.position.z).toBeCloseTo(10 - 5 / Math.SQRT2);
});

test("two keys together don't make the movement faster", () => {
  const camera = createCamera();
  new CameraController(camera, { speed: 5 });

  dispatch("keydown", { code: "KeyW" });
  dispatch("keydown", { code: "KeyD" });
  skipSecond();

  expect(Math.hypot(camera.position.x, camera.position.z - 10)).toBeCloseTo(5);
});

test("the camera doesn't go below the minimum height", () => {
  const camera = createCamera();
  new CameraController(camera, { speed: 5, minHeight: -2 });

  dispatch("keydown", { code: "KeyQ" });
  skipSecond();

  expect(camera.position.y).toBe(-2);
  expect(camera.lookAt.y).toBe(-2);
});

test.each(["keyup", "blur"])("%s stops the movement", (type) => {
  const camera = createCamera();
  new CameraController(camera);

  dispatch("keydown", { code: "KeyW" });
  dispatch(type, { code: "KeyW" });
  skipSecond();

  expect(camera.position.z).toBe(10);
});

test("shortcuts don't move the camera", () => {
  const camera = createCamera();
  new CameraController(camera);

  dispatch("keydown", { code: "KeyS", metaKey: true });
  skipSecond();

  expect(camera.position.z).toBe(10);
});

test.each([
  ["ArrowLeft", -10, 0],
  ["ArrowRight", 10, 0],
])("%s turns the camera on the spot", (code, x, z) => {
  const camera = createCamera();
  new CameraController(camera, { rotationSpeed: 90 });

  dispatch("keydown", { code });
  skipSecond();

  expect(camera.position).toMatchObject({ x: 0, y: 0, z: 10 });
  expect(camera.lookAt.x).toBeCloseTo(x);
  expect(camera.lookAt.z - 10).toBeCloseTo(z);
});

test.each([
  ["ArrowUp", 30],
  ["ArrowDown", -30],
])("%s tilts the view", (code, pitch) => {
  const camera = createCamera();
  new CameraController(camera, { rotationSpeed: 30 });

  dispatch("keydown", { code });
  skipSecond();

  expect(getPitch(camera)).toBeCloseTo(pitch);
});

test("the picture follows the dragging pointer, the camera stays in place", () => {
  const camera = createCamera();
  new CameraController(camera);

  drag(100, 50);

  // The camera turns to the left and up, so the picture goes to the right and down.
  expect(camera.position).toMatchObject({ x: 0, y: 0, z: 10 });
  expect(camera.lookAt.x).toBeLessThan(0);
  expect(camera.lookAt.y).toBeGreaterThan(0);
});

test("the pointer doesn't rotate the camera when it isn't pressed", () => {
  const camera = createCamera();
  new CameraController(camera);

  drag(0, 0);
  dispatch("pointermove", { pointerId: 1, buttons: 0, clientX: 100, clientY: 100 });

  expect(camera.lookAt.x).toBe(0);
});

test("the view stops at the pitch limits", () => {
  const camera = createCamera();
  new CameraController(camera, { minPitch: -20, maxPitch: 30 });

  drag(0, 10_000);
  expect(getPitch(camera)).toBeCloseTo(30);

  drag(0, -10_000);
  expect(getPitch(camera)).toBeCloseTo(-20);
});

test("the wheel moves the camera forward and back", () => {
  const camera = createCamera();
  new CameraController(camera);

  dispatch("wheel", { deltaY: -100, deltaMode: 0 });
  expect(camera.position.z).toBeLessThan(10);

  dispatch("wheel", { deltaY: 100, deltaMode: 0 });
  expect(camera.position.z).toBeCloseTo(10);
});

test("a long pause between repaints doesn't throw the camera away", () => {
  const camera = createCamera();
  new CameraController(camera, { speed: 5 });

  dispatch("keydown", { code: "KeyW" });
  repaint([0, 10_000]);

  expect(camera.position.z).toBeCloseTo(9.5);
});
