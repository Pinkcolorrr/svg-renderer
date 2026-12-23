import "./index.css";

import {
  AmbientLight,
  buildFrame,
  Camera,
  DirectionLight,
  fitCameraToMesh,
  getSvgText,
  Renderer,
  Scene,
  Vector4,
} from "@svg-renderer/engine";

import { sword } from "./meshes/sword";
import { createSaveButton } from "./save-button.ts";

const SPIN_SPEED = 18;

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const { innerWidth: width, innerHeight: height } = window;
const renderer = new Renderer(container, width, height);
const camera = new Camera(50, width / height, 0.1, 3000000);
const scene = new Scene();

// The camera looks along the z axis with x going to the left: the light comes from above, behind its left shoulder.
scene.add(new DirectionLight(new Vector4(-1, -1, 1), 0.8));
scene.add(new AmbientLight(0.35));

async function initScene() {
  const swordMesh = await sword.getMesh();
  scene.add(swordMesh);

  // The model lies on its side: stand it up, so that rotation.y spins it naturally.
  swordMesh.bakeRotation(-90, 0, 0);
  fitCameraToMesh(camera, swordMesh);

  const startedAt = performance.now();

  const animateScene = () => {
    const elapsedSeconds = (performance.now() - startedAt) / 1000;
    swordMesh.transforms.rotation.y = elapsedSeconds * SPIN_SPEED;

    renderer.render(scene, camera);
  };

  animateScene();
  renderer.setAnimationLoop(animateScene);

  document.body.appendChild(
    createSaveButton("sword.svg", () =>
      getSvgText(buildFrame(scene, camera, width, height), {
        background: getComputedStyle(document.body).backgroundColor,
      }),
    ),
  );
}

void initScene();
