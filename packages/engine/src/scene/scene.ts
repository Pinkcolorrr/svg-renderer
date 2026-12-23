import { Light } from "../light";
import { Mesh } from "../mesh";
import { Object3 } from "../object3";

export type SceneObject = Mesh | Object3 | Light;

export class Scene {
  private _objects: Mesh[] = [];
  private _lights: Light[] = [];

  constructor() {}

  add<T extends SceneObject>(obj: T): void {
    if (obj instanceof Mesh) {
      this._objects.push(obj);
    }

    if (obj instanceof Light) {
      this._lights.push(obj);
    }

    if (obj instanceof Object3) {
      obj.getMesh().then((mesh) => this._objects.push(mesh));
    }
  }

  removeObject(toRemoveObj: Mesh | Light): void {
    this._objects = this._objects.filter((obj) => obj !== toRemoveObj);
    this._lights = this._lights.filter((light) => light !== toRemoveObj);
  }

  get objects(): Mesh[] {
    return this._objects;
  }

  /** Without lights materials are shown in their full color. */
  get lights(): Light[] {
    return this._lights;
  }

  clear(): void {
    this._objects.length = 0;
    this._lights.length = 0;
  }
}
