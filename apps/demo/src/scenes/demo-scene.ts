import { Camera, Scene } from "@svg-renderer/engine";

export interface DemoScene {
  name: string;
  /** Color of the page and of the saved picture. */
  background: string;
  scene: Scene;
  camera: Camera;
  /** How to control the scene. */
  hint?: string;
  /** Without it the picture changes only together with the camera. */
  animate?: (elapsedSeconds: number) => void;
}
