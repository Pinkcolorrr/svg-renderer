import "./index.css";

import { Camera } from "@/camera";
import { cube } from "@/meshes/cube.ts";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerHeight, window.innerWidth);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 12, 3000);
camera.position.y = 0;

const scene = new Scene();

scene.add(cube);

renderer.render(scene, camera);
renderer.setAnimationLoop(() => {
  cube.transforms.rotation.y += 1;
  cube.transforms.rotation.x += 1;
  renderer.render(scene, camera);
});
