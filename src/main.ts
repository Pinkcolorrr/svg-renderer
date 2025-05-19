import "./index.css";

import { Camera } from "@/camera";
import { Mesh } from "@/primitives";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerHeight, window.innerWidth);
const camera = new Camera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const scene = new Scene();

const mesh = new Mesh(
  [
    { x: 0, y: 0, z: -100 },
    { x: 30, y: 0, z: -100 },
    { x: 30, y: 30, z: -100 },
    { x: 0, y: 30, z: -100 },
  ],
  [
    [0, 1, 2],
    [2, 3, 0],
  ],
  {
    stroke: "black",
    fill: "transparent",
  },
);

scene.add(mesh);

renderer.render(scene, camera);

// renderer.setAnimationLoop(() => {
//   renderer.render(scene, camera);
// });
