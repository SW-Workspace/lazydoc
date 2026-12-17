/** Error whose message is safe to show to the user. */
export class DocumentError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "DocumentError";
    this.status = status;
  }
}
