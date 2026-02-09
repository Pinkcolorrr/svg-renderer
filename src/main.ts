import "./index.css";

import { Camera } from "@/camera";
import { CameraController } from "@/camera/camera-controller.ts";
// import { cube } from "@/meshes/cube.ts";
import { sword } from "@/meshes/sword";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerWidth, window.innerHeight);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 0.1, 3000000);

camera.setPosition(0, 0, -20);

new CameraController(camera);
const scene = new Scene();

scene.add(sword);
// scene.add(cube);

renderer.render(scene, camera);
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});
