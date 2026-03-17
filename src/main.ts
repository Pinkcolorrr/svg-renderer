import "./index.css";

import { Camera } from "@/camera";
import { CameraController } from "@/camera/camera-controller.ts";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";

import { cube, cube2, cube3 } from "./meshes/cube";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerWidth, window.innerHeight);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 0.1, 3000000);

camera.setPosition(0, 0, -20);

new CameraController(camera);
const scene = new Scene();

// scene.add(sword);
scene.add(cube);
scene.add(cube2);
scene.add(cube3);

cube.transforms.position.z = 50;
cube2.transforms.position.z = 50;
cube3.transforms.position.z = 50;

renderer.render(scene, camera);
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});
