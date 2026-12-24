import { AmbientLight, Camera, DirectionLight, fitCameraToMesh, Scene, Vector4 } from "@svg-renderer/engine";

import { sword } from "../meshes/sword";
import { DemoScene } from "./demo-scene.ts";

const SPIN_SPEED = 18;

export async function createSwordScene(aspect: number): Promise<DemoScene> {
  const camera = new Camera(50, aspect, 0.1, 3000000);
  const scene = new Scene();

  // The camera looks along the z axis with x going to the left: the light comes from above, behind its left shoulder.
  scene.add(new DirectionLight(new Vector4(-1, -1, 1), 0.8));
  scene.add(new AmbientLight(0.35));

  const mesh = await sword.getMesh();
  scene.add(mesh);

  // The model lies on its side: stand it up, so that rotation.y spins it naturally.
  mesh.bakeRotation(-90, 0, 0);
  fitCameraToMesh(camera, mesh);

  return {
    name: "sword",
    // The blade is almost white and the guard is almost black: both must stand out.
    background: "#5b6b7d",
    scene,
    camera,
    animate: (elapsedSeconds) => {
      mesh.transforms.rotation.y = elapsedSeconds * SPIN_SPEED;
    },
  };
}
