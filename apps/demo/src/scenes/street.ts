import { AmbientLight, Camera, CameraController, DirectionLight, Scene, Vector4 } from "@svg-renderer/engine";

import { createStreet } from "../meshes/street";
import { DemoScene } from "./demo-scene.ts";

export function createStreetScene(aspect: number): DemoScene {
  const camera = new Camera(40, aspect, 1, 1000);
  const scene = new Scene();
  scene.add(createStreet());
  scene.add(new DirectionLight(new Vector4(-0.6, -1, -0.35), 0.7));
  scene.add(new AmbientLight(0.55));

  // Above the beginning of the street, looking along it
  camera.setPosition(44, 13, 9);
  camera.setLookAt(0, 0, -1);
  // The lowest position is about the height of a person.
  new CameraController(camera, { speed: 15, minHeight: 1.7 });

  return {
    name: "street",
    background: "#cfe6f5",
    hint: "Drag or arrows: look around · WASD or wheel: move · E / Q: up / down",
    scene,
    camera,
  };
}
