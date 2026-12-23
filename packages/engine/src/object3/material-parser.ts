import { Color, DEFAULT_MATERIAL, Material } from "../material";

/** Reads the main color and the opacity of every material of an MTL file. */
export function parseMTL(mtlText: string): Map<string, Material> {
  const materials = new Map<string, Material>();
  let current: Material | null = null;

  for (const line of mtlText.split("\n")) {
    const [keyword, ...values] = line.trim().split(/\s+/);

    if (keyword === "newmtl") {
      current = { ...DEFAULT_MATERIAL };
      materials.set(values.join(" "), current);
    } else if (!current) {
      continue;
    } else if (keyword === "Kd") {
      const color = values.slice(0, 3).map(Number);
      // "Kd spectral file.rfl" and "Kd xyz ..." are allowed by the format too, but nobody writes them.
      if (color.length === 3 && !color.some(Number.isNaN)) {
        current.color = color as unknown as Color;
      }
    } else if (keyword === "d" && !Number.isNaN(Number(values[0]))) {
      current.opacity = Number(values[0]);
    } else if (keyword === "Tr" && !Number.isNaN(Number(values[0]))) {
      current.opacity = 1 - Number(values[0]);
    }
  }

  return materials;
}
