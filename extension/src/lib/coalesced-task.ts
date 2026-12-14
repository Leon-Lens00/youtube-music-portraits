export class CoalescedTask {
  readonly #task: (force: boolean) => Promise<void>;
  #running?: Promise<void>;
  #rerun = false;
  #force = false;

  constructor(task: (force: boolean) => Promise<void>) {
    this.#task = task;
  }

  run(force = false): Promise<void> {
    if (this.#running) {
      this.#rerun = true;
      this.#force ||= force;
      return this.#running;
    }

    this.#running = this.#drain(force).finally(() => {
      this.#running = undefined;
    });
    return this.#running;
  }

  async idle(): Promise<void> {
    await this.#running;
  }

  async #drain(initialForce: boolean): Promise<void> {
    let force = initialForce;
    do {
      this.#rerun = false;
      this.#force = false;
      await this.#task(force);
      force = this.#force;
    } while (this.#rerun);
  }
}
