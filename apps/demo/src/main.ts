import "./index.css";

import { buildFrame, getSvgText, Renderer } from "@svg-renderer/engine";

import { createSaveButton } from "./save-button.ts";
import { createStreetScene } from "./scenes/street.ts";
import { createSwordScene } from "./scenes/sword.ts";

const container = document.createElement("div");
container.id = "renderer-container";
document.body.appendChild(container);

const { innerWidth: width, innerHeight: height } = window;
const renderer = new Renderer(container, width, height);

async function initScene() {
  // The street is shown by default, the sword is at ?scene=sword.
  const isSword = new URLSearchParams(location.search).get("scene") === "sword";
  const { name, background, hint, scene, camera, animate } = isSword
    ? await createSwordScene(width / height)
    : createStreetScene(width / height);

  document.body.style.background = background;
  const startedAt = performance.now();

  let lastView = "";

  const animateScene = () => {
    const view = JSON.stringify([camera.position, camera.lookAt]);
    if (!animate && view === lastView) {
      return;
    }
    lastView = view;
    animate?.((performance.now() - startedAt) / 1000);
    renderer.render(scene, camera);
  };

  animateScene();
  renderer.setAnimationLoop(animateScene);

  document.body.appendChild(
    createSaveButton(`${name}.svg`, () => getSvgText(buildFrame(scene, camera, width, height), { background })),
  );

  if (hint) {
    const hintElement = document.createElement("div");
    hintElement.id = "hint";
    hintElement.textContent = hint;
    document.body.appendChild(hintElement);
  }
}

void initScene();
