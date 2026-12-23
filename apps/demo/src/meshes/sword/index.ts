import { Object3 } from "@svg-renderer/engine";

// The app may be served from a subfolder (GitHub Pages), so the path must be relative to the base url.
export const sword = new Object3(`${import.meta.env.BASE_URL}meshes/sword/tinker.obj`);
