import { Vector4 } from "../vector4";

function getIntersectVector(p1: Vector4, p2: Vector4, t: number): Vector4 {
  return new Vector4(
    p1.x + (p2.x - p1.x) * t,
    p1.y + (p2.y - p1.y) * t,
    p1.z + (p2.z - p1.z) * t,
    p1.w + (p2.w - p1.w) * t,
  );
}

function intersectXMin(p1: Vector4, p2: Vector4): Vector4 {
  const t = (-p1.w - p1.x) / (p2.x - p1.x + (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

function intersectXMax(p1: Vector4, p2: Vector4): Vector4 {
  const t = (p1.w - p1.x) / (p2.x - p1.x - (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

function intersectYMin(p1: Vector4, p2: Vector4): Vector4 {
  const t = (-p1.w - p1.y) / (p2.y - p1.y + (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

function intersectYMax(p1: Vector4, p2: Vector4): Vector4 {
  const t = (p1.w - p1.y) / (p2.y - p1.y - (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

function intersectZMin(p1: Vector4, p2: Vector4): Vector4 {
  const t = (-p1.w - p1.z) / (p2.z - p1.z + (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

function intersectZMax(p1: Vector4, p2: Vector4): Vector4 {
  const t = (p1.w - p1.z) / (p2.z - p1.z - (p2.w - p1.w));
  return getIntersectVector(p1, p2, t);
}

export const PLANES = [
  { isInside: (p: Vector4) => p.x >= -p.w, intersect: intersectXMin },
  { isInside: (p: Vector4) => p.x <= p.w, intersect: intersectXMax },
  { isInside: (p: Vector4) => p.y >= -p.w, intersect: intersectYMin },
  { isInside: (p: Vector4) => p.y <= p.w, intersect: intersectYMax },
  { isInside: (p: Vector4) => p.z >= -p.w, intersect: intersectZMin },
  { isInside: (p: Vector4) => p.z <= p.w, intersect: intersectZMax },
];
