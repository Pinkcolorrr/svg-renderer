import { Mesh } from "@/primitives";

export class Scene {
  private _objects: Mesh[] = [];

  constructor() {}

  add(obj: Mesh): void {
    this._objects.push(obj);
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
