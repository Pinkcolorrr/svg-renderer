/** Red, green and blue, each from 0 to 1. */
export type Color = readonly [red: number, green: number, blue: number];

/** What a surface is made of. Unlike a plain `fill`, it is shaded by the lights of the scene. */
export interface Material {
  color: Color;
  /** From 0, invisible, to 1. */
  opacity?: number;
}

export const DEFAULT_MATERIAL: Material = { color: [0.8, 0.8, 0.8] };

export function getHexColor(color: Color, brightness = 1): string {
  const channels = color.map((channel) => Math.round(Math.min(Math.max(channel * brightness, 0), 1) * 255));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}
