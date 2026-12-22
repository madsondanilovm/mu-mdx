/** Turns "does the game answer?" into the two moments worth a message. */

/** Failed looks in a row before the game counts as down: a restart after an update passes unannounced. */
export const DOWN_AFTER = 8;

export class ServerWatch {
  #misses = 0;
  #down = false;

  get up(): boolean {
    return this.#misses === 0;
  }

  /** Feed one look; the moment it makes, if any. */
  look(answers: boolean): 'down' | 'back' | null {
    if (answers) {
      this.#misses = 0;
      if (!this.#down) return null;
      this.#down = false;
      return 'back';
    }
    this.#misses++;
    if (this.#down || this.#misses < DOWN_AFTER) return null;
    this.#down = true;
    return 'down';
  }
}
