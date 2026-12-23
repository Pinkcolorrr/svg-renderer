import { Mesh } from "../mesh";
import { Object3 } from "../object3";

export type SceneObject = Mesh | Object3;

export class Scene {
  private _objects: Mesh[] = [];

  constructor() {}

  add<T extends SceneObject>(obj: T): void {
    if (obj instanceof Mesh) {
      this._objects.push(obj);
    }

    if (obj instanceof Object3) {
      obj.getMesh().then((mesh) => this._objects.push(mesh));
    }
  }

  removeObject(toRemoveObj: Mesh): void {
    this._objects = this._objects.filter((obj) => obj !== toRemoveObj);
  }

  get objects(): Mesh[] {
    return this._objects;
  }

  clear(): void {
    this._objects.length = 0;
  }
}
