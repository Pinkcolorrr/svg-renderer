import "./index.css";

import { Camera } from "@/camera";
import { CameraController } from "@/camera/camera-controller.ts";
import { DirectionLight } from "@/light/directionLight.ts";
import { Mesh } from "@/mesh";
import { cube, cube2, cube3, cube4, cube5, cube6, cube7 } from "@/meshes/cube.ts";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";
import { Vector4 } from "@/vector4";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerWidth, window.innerHeight);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 0.1, 3000);

camera.setPosition(0, 0, -20);

new CameraController(camera);
const scene = new Scene();
const dirLight = new DirectionLight();

scene.add(dirLight);
scene.add(cube);
scene.add(cube2);
scene.add(cube3);
scene.add(cube4);
scene.add(cube5);
scene.add(cube6);
scene.add(cube7);

export const tri = new Mesh({
  vertices: [
    { x: -1, y: -1, z: 1 },
    { x: 1, y: -1, z: 1 },
    { x: 1, y: 1, z: 1 },
  ],
  indices: [[0, 1, 2]],
  styles: {
    stroke: "gray",
  },
  transforms: {
    position: new Vector4(0, 0, -30),
    scale: new Vector4(3, 3, 3),
  },
});

// scene.add(tri);

renderer.render(scene, camera);
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});
