import "./index.css";

import { Camera } from "@/camera";
import { Mesh } from "@/mesh";
import { Renderer } from "@/renderer";
import { Scene } from "@/scene";

import { sword } from "./meshes/sword";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const renderer = new Renderer(container, window.innerWidth, window.innerHeight);
const camera = new Camera(50, window.innerWidth / window.innerHeight, 0.1, 3000000);
const scene = new Scene();

const swordScale = 0.2;
const swordSpinSpeed = 18;
const swordWorldPosition = { x: 0, y: -8, z: 58 };

function rotateMeshVerticesX(mesh: Mesh, angleDeg: number) {
  const angleRad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);

  for (const vertex of mesh.vertices) {
    const y = vertex.y;
    const z = vertex.z;
    vertex.y = y * cos - z * sin;
    vertex.z = y * sin + z * cos;
  }
}

function getLocalBounds(mesh: Mesh) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const vertex of mesh.vertices) {
    if (vertex.x < minX) minX = vertex.x;
    if (vertex.x > maxX) maxX = vertex.x;
    if (vertex.y < minY) minY = vertex.y;
    if (vertex.y > maxY) maxY = vertex.y;
    if (vertex.z < minZ) minZ = vertex.z;
    if (vertex.z > maxZ) maxZ = vertex.z;
  }

  return { minX, maxX, minY, maxY, minZ, maxZ };
}

async function initScene() {
  const swordMesh = await sword.getMesh();
  scene.add(swordMesh);

  // Bake initial orientation into vertices, so runtime rotation.y spins the standing sword naturally.
  rotateMeshVerticesX(swordMesh, -90);

  swordMesh.transforms.scale.x = swordScale;
  swordMesh.transforms.scale.y = swordScale;
  swordMesh.transforms.scale.z = swordScale;
  swordMesh.transforms.position.x = swordWorldPosition.x;
  swordMesh.transforms.position.y = swordWorldPosition.y;
  swordMesh.transforms.position.z = swordWorldPosition.z;
  swordMesh.transforms.rotation.x = 0;
  swordMesh.transforms.rotation.z = 0;

  const bounds = getLocalBounds(swordMesh);
  const centerLocal = {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
    z: (bounds.minZ + bounds.maxZ) / 2,
  };
  const centerWorld = {
    x: swordWorldPosition.x + centerLocal.x * swordScale,
    y: swordWorldPosition.y + centerLocal.y * swordScale,
    z: swordWorldPosition.z + centerLocal.z * swordScale,
  };

  let maxHorizontalRadius = 0;
  for (const vertex of swordMesh.vertices) {
    const dx = (vertex.x - centerLocal.x) * swordScale;
    const dz = (vertex.z - centerLocal.z) * swordScale;
    const horizontalRadius = Math.sqrt(dx * dx + dz * dz);
    if (horizontalRadius > maxHorizontalRadius) {
      maxHorizontalRadius = horizontalRadius;
    }
  }

  const halfHeight = ((bounds.maxY - bounds.minY) * swordScale) / 2;
  const fovY = (camera.fov * Math.PI) / 180;
  const fovX = 2 * Math.atan(Math.tan(fovY / 2) * camera.aspect);
  const fitDistanceY = halfHeight / Math.tan(fovY / 2);
  const fitDistanceX = maxHorizontalRadius / Math.tan(fovX / 2);
  const cameraDistance = Math.max(fitDistanceX, fitDistanceY) * 1.35;

  camera.position.x = centerWorld.x;
  camera.position.y = centerWorld.y;
  camera.position.z = centerWorld.z - cameraDistance;
  camera.lookAt.x = centerWorld.x;
  camera.lookAt.y = centerWorld.y;
  camera.lookAt.z = centerWorld.z;

  const startedAt = performance.now();

  const animateScene = () => {
    const elapsedSeconds = (performance.now() - startedAt) / 1000;
    swordMesh.transforms.rotation.y = elapsedSeconds * swordSpinSpeed;

    renderer.render(scene, camera);
  };

  animateScene();
  renderer.setAnimationLoop(animateScene);
}

void initScene();
