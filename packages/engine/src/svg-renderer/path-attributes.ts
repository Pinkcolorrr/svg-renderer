import { FramePath } from "../renderer/frame.ts";

/** Attributes of a <path>, the same for the page and for a saved file. */
export function getPathAttributes({ d, styles = {} }: FramePath): [name: string, value: string][] {
  const { brightness, ...rest } = styles;
  const attributes = Object.entries({
    d,
    ...rest,
    style: brightness === undefined ? undefined : `filter: brightness(${brightness});`,
  });

  return attributes.filter(([, value]) => value !== undefined).map(([name, value]) => [name, `${value}`]);
}
