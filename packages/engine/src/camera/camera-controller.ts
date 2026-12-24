import { degToRad } from "../shared/deg-to-rad.ts";
import { KeyboardController } from "../shared/keyboard-controller.ts";
import { MouseController } from "../shared/mouse-controller.ts";
import { Vector4 } from "../vector4";
import { Camera } from "./camera.ts";

// Radians per pixel
const DRAG_SENSITIVITY = 0.002;
// Seconds of movement at the usual speed per pixel of scrolling
const WHEEL_SENSITIVITY = 0.002;

const CAMERA_CONTROL_DEFAULT_OPTIONS: CameraControllerOptions = {
  speed: 10,
  rotationSpeed: 60,
  minPitch: -89,
  maxPitch: 89,
  minHeight: -Infinity,
  allowKeyboardControl: true,
  allowMouseControl: true,
};

export interface CameraControllerOptions {
  /** Units per second. */
  speed: number;
  /** Degrees per second for the arrow keys. */
  rotationSpeed: number;
  /** Limits of the angle in degrees between the view and the horizon, negative when looking down. */
  minPitch: number;
  maxPitch: number;
  /** The camera doesn't go below this y, for example under the ground. */
  minHeight: number;
  allowKeyboardControl: boolean;
  allowMouseControl: boolean;
}

/**
 * Free camera. Dragging and the arrow keys turn it around itself, W and S or the wheel move it along the view,
 * A and D move it sideways, E and Q move it up and down.
 */
export class CameraController {
  private readonly camera: Camera;
  private readonly options: CameraControllerOptions;
  private unsubscribers: (() => void)[] = [];

  constructor(camera: Camera, options: Partial<CameraControllerOptions> = {}) {
    this.camera = camera;
    this.options = { ...CAMERA_CONTROL_DEFAULT_OPTIONS, ...options };

    if (this.options.allowKeyboardControl) {
      this.initKeyboardControl();
    }

    if (this.options.allowMouseControl) {
      this.initMouseControl();
    }
  }

  /** Removes all the listeners from the page. */
  dispose() {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers = [];
  }

  private initMouseControl() {
    this.unsubscribers.push(
      // The picture follows the pointer, so the camera turns the opposite way.
      MouseController.onDrag((dx, dy) => this.rotate(dx * DRAG_SENSITIVITY, dy * DRAG_SENSITIVITY)),
      MouseController.onWheel((delta) => this.move(-delta * WHEEL_SENSITIVITY * this.options.speed, 0, 0)),
    );
  }

  private initKeyboardControl() {
    const codes = ["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

    this.unsubscribers.push(
      KeyboardController.onKeysHold(codes, (held, elapsedSeconds) => {
        const getAxis = (positive: string, negative: string) => Number(held.has(positive)) - Number(held.has(negative));

        const angle = degToRad(this.options.rotationSpeed) * elapsedSeconds;
        this.rotate(getAxis("ArrowLeft", "ArrowRight") * angle, getAxis("ArrowUp", "ArrowDown") * angle);

        const [forward, right, up] = [getAxis("KeyW", "KeyS"), getAxis("KeyD", "KeyA"), getAxis("KeyE", "KeyQ")];
        // Several keys together must not make the movement faster.
        const step = (this.options.speed * elapsedSeconds) / (Math.hypot(forward, right, up) || 1);
        this.move(forward * step, right * step, up * step);
      }),
    );
  }

  private move(forward: number, right: number, up: number) {
    if (forward === 0 && right === 0 && up === 0) {
      return;
    }
    const { yaw, pitch } = this.getView();
    const { position, lookAt } = this.camera;
    const view = getDirection(yaw, pitch);

    const y = position.y + view.y * forward + up;
    const shift = new Vector4(
      view.x * forward + Math.cos(yaw) * right,
      Math.max(y, this.options.minHeight) - position.y,
      view.z * forward - Math.sin(yaw) * right,
    );

    this.camera.position = Vector4.sum(position, shift);
    this.camera.lookAt = Vector4.sum(lookAt, shift);
  }

  /** Turns the camera on the spot, positive angles turn it to the left and up. */
  private rotate(yawChange: number, pitchChange: number) {
    if (yawChange === 0 && pitchChange === 0) {
      return;
    }
    const { yaw, pitch, distance } = this.getView();
    const { minPitch, maxPitch } = this.options;
    const newPitch = clamp(pitch + pitchChange, degToRad(minPitch), degToRad(maxPitch));

    const view = Vector4.scalarProduct(getDirection(yaw + yawChange, newPitch), distance);
    this.camera.lookAt = Vector4.sum(this.camera.position, view);
  }

  /** Where the camera looks. Yaw is 0 when it looks to the negative z side. */
  private getView() {
    const view = Vector4.subtract(this.camera.lookAt, this.camera.position);

    return {
      yaw: Math.atan2(-view.x, -view.z),
      pitch: Math.atan2(view.y, Math.hypot(view.x, view.z)),
      distance: view.module || 1,
    };
  }
}

function getDirection(yaw: number, pitch: number): Vector4 {
  return new Vector4(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
