/**
 * PulseArena AI — Seeded PRNG (Mulberry32)
 * 
 * Deterministic pseudo-random number generator for reproducible simulation.
 * Same seed → same sequence → reproducible demos.
 * 
 * Complexity: O(1) per call, zero allocations.
 */

/**
 * Create a Mulberry32 seeded PRNG.
 * @param {number} seed - Initial seed value
 * @returns {Function} () => number in [0, 1)
 */
export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * PRNG utility class with convenience methods.
 */
export class SeededRandom {
  /**
   * @param {number} seed - Initial seed
   */
  constructor(seed = 42) {
    this.seed = seed;
    this.rng = mulberry32(seed);
  }

  /**
   * Get next random float in [0, 1).
   * @returns {number}
   */
  random() {
    return this.rng();
  }

  /**
   * Get a random float in [min, max).
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  float(min, max) {
    return min + this.rng() * (max - min);
  }

  /**
   * Get a random integer in [min, max] (inclusive).
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  int(min, max) {
    return Math.floor(min + this.rng() * (max - min + 1));
  }

  /**
   * Random boolean with given probability of true.
   * @param {number} p - Probability of true (0–1)
   * @returns {boolean}
   */
  bool(p = 0.5) {
    return this.rng() < p;
  }

  /**
   * Pick a random element from an array.
   * @param {Array} arr
   * @returns {*}
   */
  pick(arr) {
    return arr[Math.floor(this.rng() * arr.length)];
  }

  /**
   * Pick N random elements from an array (no duplicates).
   * @param {Array} arr
   * @param {number} n
   * @returns {Array}
   */
  sample(arr, n) {
    const copy = [...arr];
    const result = [];
    n = Math.min(n, copy.length);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(this.rng() * copy.length);
      result.push(copy[idx]);
      copy[idx] = copy[copy.length - 1];
      copy.pop();
    }
    return result;
  }

  /**
   * Shuffle an array in-place (Fisher-Yates).
   * @param {Array} arr
   * @returns {Array}
   */
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * Gaussian (normal) distribution using Box-Muller transform.
   * @param {number} mean
   * @param {number} stddev
   * @returns {number}
   */
  gaussian(mean = 0, stddev = 1) {
    const u1 = this.rng();
    const u2 = this.rng();
    const z = Math.sqrt(-2 * Math.log(u1 || 1e-10)) * Math.cos(2 * Math.PI * u2);
    return mean + z * stddev;
  }

  /**
   * Clamp a gaussian value to a range.
   * @param {number} mean
   * @param {number} stddev
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  gaussianClamped(mean, stddev, min, max) {
    return Math.max(min, Math.min(max, this.gaussian(mean, stddev)));
  }

  /**
   * Weighted random selection.
   * @param {Array<{item: *, weight: number}>} weightedItems
   * @returns {*}
   */
  weightedPick(weightedItems) {
    const totalWeight = weightedItems.reduce((sum, w) => sum + w.weight, 0);
    let r = this.rng() * totalWeight;
    for (const { item, weight } of weightedItems) {
      r -= weight;
      if (r <= 0) return item;
    }
    return weightedItems[weightedItems.length - 1].item;
  }

  /**
   * Reset with a new seed.
   * @param {number} seed
   */
  reset(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
  }
}
