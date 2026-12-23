import { getBounds, Mesh } from "../mesh";
import { degToRad } from "../shared/deg-to-rad.ts";
import { Camera } from "./camera.ts";

/**
 * Puts the camera in front of the mesh, on the negative z side, at the distance where the mesh fits the screen.
 * The width is taken with a reserve for spinning around the vertical axis.
 *
 * @param margin free space around the mesh. Perspective enlarges the near parts, so it should be greater than 1
 */
export function fitCameraToMesh(camera: Camera, mesh: Mesh, margin = 1.35) {
  const vertices = mesh.worldVertices;
  if (vertices.length === 0) {
    return;
  }

  const { min, max, center } = getBounds(vertices);
  const halfHeight = (max.y - min.y) / 2;
  const radius = Math.max(...vertices.map(({ x, z }) => Math.hypot(x - center.x, z - center.z)));

  const tanY = Math.tan(degToRad(camera.fov) / 2);
  const tanX = tanY * camera.aspect;
  const distance = Math.max(halfHeight / tanY, radius / tanX) * margin;

  camera.setPosition(center.x, center.y, center.z - distance);
  camera.setLookAt(center.x, center.y, center.z);
}
