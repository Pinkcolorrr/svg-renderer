import { Color, Material } from "@svg-renderer/engine";

import { MeshBuilder, Point } from "./mesh-builder.ts";

export interface HouseParams {
  width: number;
  floorCount: 1 | 2;
  wall: Color;
  roof: Color;
}

export const HOUSE_DEPTH = 8;

const FLOOR_HEIGHT = 3;
const ROOF_HEIGHT = 2.8;
const ROOF_OVERHANG = 0.5;
// Details lie a little above the walls: surfaces in one plane have no order.
const DETAIL_GAP = 0.05;

const FRAME: Material = { color: [0.97, 0.96, 0.92] };
const GLASS: Material = { color: [0.45, 0.68, 0.85] };
const DOOR: Material = { color: [0.42, 0.25, 0.15] };
const CHIMNEY: Material = { color: [0.6, 0.32, 0.26] };

/** The house stands at the origin, its front looks along the z axis. */
export function addHouse(builder: MeshBuilder, { width, floorCount, wall, roof }: HouseParams) {
  const wallMaterial: Material = { color: wall };
  const roofMaterial: Material = { color: roof };
  const halfWidth = width / 2;
  const halfDepth = HOUSE_DEPTH / 2;
  const height = floorCount * FLOOR_HEIGHT;

  builder.addBox([-halfWidth, halfWidth], [0, height], [-halfDepth, halfDepth], { sides: wallMaterial });

  const eaves = halfDepth + ROOF_OVERHANG;
  const ridge = height + ROOF_HEIGHT;
  // Slopes
  builder.addPolygon(
    [
      [-halfWidth, height, eaves],
      [halfWidth, height, eaves],
      [halfWidth, ridge, 0],
      [-halfWidth, ridge, 0],
    ],
    roofMaterial,
  );
  builder.addPolygon(
    [
      [halfWidth, height, -eaves],
      [-halfWidth, height, -eaves],
      [-halfWidth, ridge, 0],
      [halfWidth, ridge, 0],
    ],
    roofMaterial,
  );
  // Undersides of the overhangs
  builder.addCeiling([-halfWidth, halfWidth], height, [halfDepth, eaves], roofMaterial);
  builder.addCeiling([-halfWidth, halfWidth], height, [-eaves, -halfDepth], roofMaterial);
  // Gables
  builder.addPolygon(
    [
      [halfWidth, height, eaves],
      [halfWidth, height, -eaves],
      [halfWidth, ridge, 0],
    ],
    wallMaterial,
  );
  builder.addPolygon(
    [
      [-halfWidth, height, -eaves],
      [-halfWidth, height, eaves],
      [-halfWidth, ridge, 0],
    ],
    wallMaterial,
  );

  const getRoofY = (z: number) => ridge - (Math.abs(z) / eaves) * ROOF_HEIGHT;
  builder.addBox([halfWidth - 2.4, halfWidth - 1.4], [getRoofY, ridge + 0.6], [-2, -1], {
    top: CHIMNEY,
    sides: CHIMNEY,
  });

  // Turn a point of a wall, as it is seen from the outside, into a point of the house.
  const front = (u: number, y: number, gap: number): Point => [u, y, halfDepth + gap];
  const back = (u: number, y: number, gap: number): Point => [-u, y, -halfDepth - gap];
  const right = (u: number, y: number, gap: number): Point => [halfWidth + gap, y, -u];
  const left = (u: number, y: number, gap: number): Point => [-halfWidth - gap, y, u];

  const addPanel = (side: typeof front, u: number, y: number, size: [number, number], gap: number, look: Material) => {
    const [halfPanel, panelHeight] = [size[0] / 2, size[1]];
    builder.addPolygon(
      [
        side(u - halfPanel, y, gap),
        side(u + halfPanel, y, gap),
        side(u + halfPanel, y + panelHeight, gap),
        side(u - halfPanel, y + panelHeight, gap),
      ],
      look,
    );
  };

  const addWindow = (side: typeof front, u: number, floor: number) => {
    const y = floor * FLOOR_HEIGHT + 1;
    addPanel(side, u, y, [1.5, 1.4], DETAIL_GAP, FRAME);
    addPanel(side, u, y + 0.15, [1.2, 1.1], DETAIL_GAP * 2, GLASS);
  };

  const windowOffset = width / 3.2;
  for (let floor = 0; floor < floorCount; floor++) {
    for (const u of [-windowOffset, windowOffset]) {
      addWindow(front, u, floor);
      addWindow(back, u, floor);
    }
    addWindow(left, 0, floor);
    addWindow(right, 0, floor);
  }
  if (floorCount > 1) {
    addWindow(front, 0, 1);
  }

  addPanel(front, 0, 0, [1.5, 2.3], DETAIL_GAP, FRAME);
  addPanel(front, 0, 0, [1.2, 2.15], DETAIL_GAP * 2, DOOR);
}
