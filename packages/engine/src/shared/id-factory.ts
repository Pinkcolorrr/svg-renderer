export class Id {
  private static instance: Id;
  private id = 0;

  private constructor() {}

  public static get(): number {
    if (!Id.instance) {
      Id.instance = new Id();
    }

    return Id.instance.id++;
  }
}
