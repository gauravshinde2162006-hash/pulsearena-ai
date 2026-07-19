/**
 * PulseArena AI — Game Loop
 * 
 * requestAnimationFrame-driven game loop with fixed timestep accumulator.
 * Replaces setInterval for deterministic, frame-synced simulation.
 * 
 * Features:
 * - Fixed timestep (16.67ms = 60 updates/sec)
 * - Speed multiplier (1x, 2x, 5x, 10x)
 * - Spiral-of-death guard (200ms max accumulator)
 * - Interpolation alpha for smooth rendering
 * - Auto-pause when tab is backgrounded (rAF native)
 */

export class GameLoop {
  /**
   * @param {Object} options
   * @param {Function} options.onFixedUpdate - (dt: number, simTime: number) => void
   * @param {Function} options.onRender - (alpha: number, simTime: number) => void
   * @param {number} options.fixedTimestep - Fixed simulation step in ms (default: 16.67)
   * @param {number} options.maxAccumulator - Max catchup in ms (default: 200)
   */
  constructor(options = {}) {
    const {
      onFixedUpdate = () => {},
      onRender = () => {},
      fixedTimestep = 1000 / 60,
      maxAccumulator = 200
    } = options;

    this.onFixedUpdate = onFixedUpdate;
    this.onRender = onRender;
    this.fixedTimestep = fixedTimestep;
    this.maxAccumulator = maxAccumulator;

    this.speed = 1;          // Simulation speed multiplier
    this.accumulator = 0;
    this.simulationTime = 0;
    this.lastFrameTime = 0;
    this.running = false;
    this.paused = false;
    this.rafId = null;

    // Metrics
    this.frameCount = 0;
    this.tickCount = 0;
    this.fps = 0;
    this.tps = 0;           // Ticks per second
    this._fpsAccumulator = 0;
    this._fpsFrameCount = 0;
    this._tpsAccumulator = 0;
    this._tpsTickCount = 0;
    this._lastFpsUpdate = 0;

    // Bind loop for RAF
    this._loop = this._loop.bind(this);
  }

  /**
   * Start the game loop.
   */
  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastFrameTime = performance.now();
    this._lastFpsUpdate = this.lastFrameTime;
    this.rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Pause the simulation (keeps RAF running for UI, but no sim updates).
   */
  pause() {
    this.paused = true;
  }

  /**
   * Resume from pause.
   */
  resume() {
    if (!this.running) {
      this.start();
      return;
    }
    this.paused = false;
    this.lastFrameTime = performance.now();
    this.accumulator = 0; // Prevent catchup spike
  }

  /**
   * Stop the game loop completely.
   */
  stop() {
    this.running = false;
    this.paused = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Set simulation speed multiplier.
   * @param {number} multiplier - 1, 2, 5, 10
   */
  setSpeed(multiplier) {
    this.speed = Math.max(0.1, Math.min(20, multiplier));
  }

  /**
   * Get current simulation time in seconds.
   * @returns {number}
   */
  getSimulationTimeSeconds() {
    return this.simulationTime / 1000;
  }

  /**
   * Format simulation time as MM:SS.
   * @returns {string}
   */
  getFormattedTime() {
    const totalSeconds = Math.floor(this.simulationTime / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  /**
   * Get loop performance metrics.
   */
  get metrics() {
    return {
      fps: this.fps,
      tps: this.tps,
      frameCount: this.frameCount,
      tickCount: this.tickCount,
      simulationTime: this.simulationTime,
      speed: this.speed,
      running: this.running,
      paused: this.paused
    };
  }

  // ---- Internal: The main loop ----

  _loop(currentTime) {
    if (!this.running) return;

    const rawDelta = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;
    this.frameCount++;

    // FPS calculation (update every 500ms)
    this._fpsFrameCount++;
    this._fpsAccumulator += rawDelta;
    if (this._fpsAccumulator >= 500) {
      this.fps = Math.round((this._fpsFrameCount / this._fpsAccumulator) * 1000);
      this.tps = Math.round((this._tpsTickCount / this._fpsAccumulator) * 1000);
      this._fpsFrameCount = 0;
      this._fpsAccumulator = 0;
      this._tpsTickCount = 0;
    }

    if (!this.paused) {
      // Apply speed multiplier to raw delta (e.g. 2x speed means 33.3ms passed instead of 16.6ms)
      const delta = rawDelta * this.speed;

      // Spiral-of-death guard: 
      // If the browser tab is backgrounded, requestAnimationFrame might pause or throttle.
      // When the user returns, rawDelta could be massive (e.g., 5000ms).
      // If we try to simulate 5000ms worth of fixed updates all at once, the CPU will choke,
      // taking longer than 16ms to process them, causing the NEXT frame to have an even bigger delta.
      // Capping the accumulator at maxAccumulator (e.g., 200ms) prevents this infinite feedback loop,
      // sacrificing perfect simulation time sync for stability.
      this.accumulator = Math.min(this.accumulator + delta, this.maxAccumulator);

      // Fixed timestep updates — deterministic regardless of variable frame rates (like 60hz vs 144hz monitors)
      // It consumes the accumulated time in fixed chunks (e.g., 16.67ms).
      while (this.accumulator >= this.fixedTimestep) {
        this.onFixedUpdate(this.fixedTimestep, this.simulationTime);
        this.simulationTime += this.fixedTimestep;
        this.accumulator -= this.fixedTimestep;
        this.tickCount++;
        this._tpsTickCount++;
      }

      // Interpolation factor for smooth rendering:
      // If there's leftover time in the accumulator (e.g., 8ms left over out of 16.67ms),
      // alpha will be 0.48. Renderers can use this alpha to lerp between previous and current physics states.
      const alpha = this.accumulator / this.fixedTimestep;
      this.onRender(alpha, this.simulationTime);
    }

    this.rafId = requestAnimationFrame(this._loop);
  }
}
