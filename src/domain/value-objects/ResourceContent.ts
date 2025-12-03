export class ResourceContent {
  constructor(
    public readonly text: string,
    public readonly mimeType: string
  ) {}

  get length(): number {
    return this.text.length;
  }

  get preview(): string {
    return this.text.substring(0, 500);
  }
}
