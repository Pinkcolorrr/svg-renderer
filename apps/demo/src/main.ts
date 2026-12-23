import "./index.css";

import { Camera, fitCameraToMesh, Renderer, Scene } from "@svg-renderer/engine";

import { sword } from "./meshes/sword";

const SPIN_SPEED = 18;

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerWidth, window.innerHeight);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 0.1, 3000000);
const scene = new Scene();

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
}

void initScene();
