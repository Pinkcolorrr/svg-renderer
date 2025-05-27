import { DirectionLight } from "@/light/directionLight.ts";
import { Mesh } from "@/mesh";

export class Scene {
  private _objects: Mesh[] = [];
  private _lights: DirectionLight[] = [];

  constructor() {}

  add<T extends Mesh | DirectionLight>(obj: T): void {
    if (obj instanceof Mesh) {
      this._objects.push(obj);
    }

    if (obj instanceof DirectionLight) {
      this._lights.push(obj);
    }
  }

  removeObject(toRemoveObj: Mesh): void {
    this._objects = this._objects.filter((obj) => obj !== toRemoveObj);
  }

  get objects(): Mesh[] {
    return this._objects;
  }

  get lights(): DirectionLight[] {
    return this._lights;
  }

  clear(): void {
    this._objects.length = 0;
  }
}
