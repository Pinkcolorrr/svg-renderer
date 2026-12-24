import { Material, Mesh } from "@svg-renderer/engine";

import { addHouse, HOUSE_DEPTH, HouseParams } from "./house.ts";
import { MeshBuilder } from "./mesh-builder.ts";

const HALF_LENGTH = 30;
const HALF_WIDTH = 20;
const ROAD_EDGE = 4;
const SIDEWALK_EDGE = 6.5;
const SIDEWALK_HEIGHT = 0.2;
const HOUSE_Z = 13.5;
const MARKING_Y = 0.03;

const GRASS: Material = { color: [0.47, 0.7, 0.35] };
const EARTH: Material = { color: [0.5, 0.38, 0.28] };
const ASPHALT: Material = { color: [0.36, 0.38, 0.42] };
const SIDEWALK: Material = { color: [0.78, 0.77, 0.74] };
const MARKING: Material = { color: [0.96, 0.96, 0.94] };
const TRUNK: Material = { color: [0.45, 0.31, 0.2] };
const LEAVES: Material = { color: [0.3, 0.58, 0.27] };
const NEEDLES: Material = { color: [0.18, 0.45, 0.32] };
const METAL: Material = { color: [0.25, 0.28, 0.32] };
const LAMP: Material = { color: [1, 0.9, 0.55] };

const HOUSES: (HouseParams & { x: number; isTurned: boolean })[] = [
  { x: -22, isTurned: false, width: 9, floorCount: 2, wall: [0.95, 0.84, 0.62], roof: [0.72, 0.3, 0.24] },
  { x: -7.5, isTurned: false, width: 10, floorCount: 1, wall: [0.68, 0.82, 0.86], roof: [0.35, 0.4, 0.5] },
  { x: 7.5, isTurned: false, width: 9, floorCount: 2, wall: [0.92, 0.66, 0.56], roof: [0.48, 0.3, 0.26] },
  { x: 22, isTurned: false, width: 10, floorCount: 1, wall: [0.95, 0.93, 0.86], roof: [0.3, 0.5, 0.46] },
  { x: -22, isTurned: true, width: 10, floorCount: 1, wall: [0.8, 0.86, 0.7], roof: [0.55, 0.33, 0.25] },
  { x: -7.5, isTurned: true, width: 9, floorCount: 2, wall: [0.95, 0.93, 0.86], roof: [0.35, 0.4, 0.5] },
  { x: 7.5, isTurned: true, width: 10, floorCount: 1, wall: [0.95, 0.84, 0.62], roof: [0.72, 0.3, 0.24] },
  { x: 22, isTurned: true, width: 9, floorCount: 2, wall: [0.7, 0.74, 0.88], roof: [0.4, 0.32, 0.42] },
];

/** The street goes along the x axis, the houses stand on both sides of it. */
export function createStreet(): Mesh {
  const builder = new MeshBuilder();
  addGround(builder);

  for (const { x, isTurned, ...house } of HOUSES) {
    builder.at(x, 0, isTurned ? HOUSE_Z : -HOUSE_Z, isTurned, () => {
      addHouse(builder, house);
      // Path from the door to the sidewalk
      builder.addFloor([-0.9, 0.9], MARKING_Y, [HOUSE_DEPTH / 2, HOUSE_Z - SIDEWALK_EDGE], SIDEWALK);
    });
  }

  for (const side of [-1, 1]) {
    for (const x of [-14.7, 0, 14.7]) {
      builder.at(x, 0, side * 10, false, () => addTree(builder));
      builder.at(x + side, 0, side * 17, false, () => addPine(builder));
    }
    for (const x of [-22, -7.5, 7.5, 22]) {
      builder.at(x + 3, SIDEWALK_HEIGHT, side * 4.7, false, () => addLamp(builder));
    }
  }

  return builder.build("street");
}

function addGround(builder: MeshBuilder) {
  const length: [number, number] = [-HALF_LENGTH, HALF_LENGTH];

  builder.addBox(length, [-1, 0], [-HALF_WIDTH, HALF_WIDTH], { sides: EARTH });
  builder.addFloor(length, 0, [-ROAD_EDGE, ROAD_EDGE], ASPHALT);
  builder.addFloor(length, 0, [-HALF_WIDTH, -SIDEWALK_EDGE], GRASS);
  builder.addFloor(length, 0, [SIDEWALK_EDGE, HALF_WIDTH], GRASS);

  const sidewalk = { top: SIDEWALK, sides: SIDEWALK };
  builder.addBox(length, [0, SIDEWALK_HEIGHT], [-SIDEWALK_EDGE, -ROAD_EDGE], sidewalk);
  builder.addBox(length, [0, SIDEWALK_HEIGHT], [ROAD_EDGE, SIDEWALK_EDGE], sidewalk);

  // Dashed line with a gap for the crossing in the middle
  for (let x = 4; x < HALF_LENGTH; x += 4) {
    builder.addFloor([x, x + 2], MARKING_Y, [-0.12, 0.12], MARKING);
    builder.addFloor([-x - 2, -x], MARKING_Y, [-0.12, 0.12], MARKING);
  }
  for (let z = -3.5; z < ROAD_EDGE - 0.5; z += 1.2) {
    builder.addFloor([-1.5, 1.5], MARKING_Y, [z, z + 0.6], MARKING);
  }
}

function addTree(builder: MeshBuilder) {
  builder.addBox([-0.25, 0.25], [0, 1.8], [-0.25, 0.25], { sides: TRUNK });
  builder.addLathe(
    [
      { y: 1.8, radius: 0.9 },
      { y: 3, radius: 1.8 },
      { y: 4.4, radius: 1.4 },
      { y: 5.3, radius: 0 },
    ],
    7,
    LEAVES,
  );
}

function addPine(builder: MeshBuilder) {
  builder.addBox([-0.2, 0.2], [0, 1], [-0.2, 0.2], { sides: TRUNK });
  builder.addLathe(
    [
      { y: 1, radius: 1.5 },
      { y: 6.5, radius: 0 },
    ],
    7,
    NEEDLES,
  );
}

function addLamp(builder: MeshBuilder) {
  builder.addBox([-0.1, 0.1], [0, 3.8], [-0.1, 0.1], { sides: METAL });
  builder.addBox([-0.3, 0.3], [3.8, 4.3], [-0.3, 0.3], { top: METAL, bottom: METAL, sides: LAMP });
}
