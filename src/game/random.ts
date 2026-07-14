// Seeded, deterministic RNG. Never call Math.random() directly in the engine —
// a game issued with the same seed must replay identically (bug reproduction).

export type Rng = {
  /** float in [0, 1) */
  next(): number;
  /** integer in [min, max] inclusive */
  int(min: number, max: number): number;
  /** current internal state, so it can be persisted with the save */
  state(): number;
};

// xmur3 string hash -> 32-bit seed
function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

// mulberry32 PRNG
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Create an RNG from a string seed, optionally resuming from a saved state. */
export function makeRng(seed: string, resumeState?: number): Rng {
  const start = resumeState ?? xmur3(seed)();
  let internal = start;
  const step = mulberry32(internal);

  return {
    next() {
      const v = step();
      // keep a copy of the advancing state for persistence
      internal = (internal + 0x6d2b79f5) | 0;
      return v;
    },
    int(min, max) {
      if (max < min) [min, max] = [max, min];
      return min + Math.floor(this.next() * (max - min + 1));
    },
    state() {
      return internal >>> 0;
    },
  };
}
