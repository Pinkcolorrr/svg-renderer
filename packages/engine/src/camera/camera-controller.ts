import { KeyboardController } from "../shared/keyboard-controller.ts";
import { MouseController } from "../shared/mouse-controller.ts";
import { Vector4 } from "../vector4";
import { Camera } from "./camera.ts";

const CAMERA_CONTROL_DEFAULT_OPTIONS: CameraControllerOptions = {
  speed: 0.5,
  allowKeyboardControl: true,
  allowMouseControl: true,
  rotationSpeed: 0.1,
};

export interface CameraControllerOptions {
  speed: number;
  rotationSpeed: number;
  allowKeyboardControl: boolean;
  allowMouseControl: boolean;
}

export class CameraController {
  private camera: Camera;
  private options: CameraControllerOptions;
  private unsubscribers: (() => void)[] = [];

  constructor(camera: Camera, options: Partial<CameraControllerOptions> = CAMERA_CONTROL_DEFAULT_OPTIONS) {
    this.camera = camera;
    this.options = this.getOptions(options);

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

  get forward() {
    const lookAt = Vector4.subtract(this.camera.lookAt, this.camera.position).normalized;
    if (lookAt.module === 0) {
      return new Vector4(0, 0, -1).normalized;
    }
    return lookAt;
  }

  get up() {
    return new Vector4(0, 1, 0).normalized;
  }

  get right() {
    return Vector4.cross(this.forward, this.up).normalized;
  }

  private initMouseControl() {
    this.unsubscribers.push(
      MouseController.onPointerDownMove((e) => {
        this.rotateHorizontally(e.xDir === "right", e.xSpeed);
        this.rotateVertically(e.yDir === "down", e.ySpeed);
      }),
      MouseController.onWheel((e) => {
        if (e.dir === "down") {
          this.moveBackward(e.smoothSpeed);
        } else {
          this.moveForward(e.smoothSpeed);
        }
      }),
    );
  }

  private initKeyboardControl() {
    this.unsubscribers.push(
      KeyboardController.onKeyHold("w", () => this.moveForward()),
      KeyboardController.onKeyHold("s", () => this.moveBackward()),
      KeyboardController.onKeyHold("a", () => this.moveLeft()),
      KeyboardController.onKeyHold("d", () => this.moveRight()),
      KeyboardController.onKeyHold("arrowleft", () => this.rotateHorizontally(true)),
      KeyboardController.onKeyHold("arrowright", () => this.rotateHorizontally(false)),
      KeyboardController.onKeyHold("arrowup", () => this.rotateVertically(true)),
      KeyboardController.onKeyHold("arrowdown", () => this.rotateVertically(false)),
    );
  }

  private moveForward(speedRation: number = 1) {
    const move = Vector4.scalarProduct(this.forward, this.options.speed * speedRation);
    this.camera.position = Vector4.sum(this.camera.position, move);
    this.camera.lookAt = Vector4.sum(this.camera.lookAt, move);
  }

  private moveBackward(speedRation: number = 1) {
    const move = Vector4.scalarProduct(this.forward, -this.options.speed * speedRation);
    this.camera.position = Vector4.sum(this.camera.position, move);
    this.camera.lookAt = Vector4.sum(this.camera.lookAt, move);
  }

  private moveLeft() {
    const move = Vector4.scalarProduct(this.right, -this.options.speed);
    this.camera.position = Vector4.sum(this.camera.position, move);
    this.camera.lookAt = Vector4.sum(this.camera.lookAt, move);
  }

  private moveRight() {
    const move = Vector4.scalarProduct(this.right, this.options.speed);
    this.camera.position = Vector4.sum(this.camera.position, move);
    this.camera.lookAt = Vector4.sum(this.camera.lookAt, move);
  }

  private rotateHorizontally(isLeft: boolean, speedRation: number = 1) {
    const angle = (isLeft ? 1 : -1) * (this.options.rotationSpeed * speedRation);
    const offset = Vector4.subtract(this.camera.position, this.camera.lookAt);
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const rotatedX = offset.x * cos - offset.z * sin;
    const rotatedZ = offset.x * sin + offset.z * cos;
    this.camera.position.x = this.camera.lookAt.x + rotatedX;
    this.camera.position.z = this.camera.lookAt.z + rotatedZ;
  }

  private rotateVertically(isUp: boolean, speedRation: number = 1) {
    const angle = (isUp ? -1 : 1) * (this.options.rotationSpeed * speedRation);
    const offset = Vector4.subtract(this.camera.position, this.camera.lookAt);

    const sin = Math.sin(angle);
    const cos = Math.cos(angle);

    const x = offset.x;
    const y = offset.y;
    const z = offset.z;

    const u = this.right.x;
    const v = this.right.y;
    const w = this.right.z;

    const rotatedX = u * (u * x + v * y + w * z) * (1 - cos) + x * cos + (-w * y + v * z) * sin;
    const rotatedY = v * (u * x + v * y + w * z) * (1 - cos) + y * cos + (w * x - u * z) * sin;
    const rotatedZ = w * (u * x + v * y + w * z) * (1 - cos) + z * cos + (-v * x + u * y) * sin;

    this.camera.position.x = this.camera.lookAt.x + rotatedX;
    this.camera.position.y = this.camera.lookAt.y + rotatedY;
    this.camera.position.z = this.camera.lookAt.z + rotatedZ;
  }

  private getOptions(options: Partial<CameraControllerOptions>): CameraControllerOptions {
    return {
      speed: options.speed ?? CAMERA_CONTROL_DEFAULT_OPTIONS.speed,
      allowKeyboardControl: options.allowKeyboardControl ?? CAMERA_CONTROL_DEFAULT_OPTIONS.allowKeyboardControl,
      allowMouseControl: options.allowMouseControl ?? CAMERA_CONTROL_DEFAULT_OPTIONS.allowMouseControl,
      rotationSpeed: options.rotationSpeed ?? CAMERA_CONTROL_DEFAULT_OPTIONS.rotationSpeed,
    };
  }
}
