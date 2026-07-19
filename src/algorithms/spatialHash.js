/**
 * PulseArena AI — Spatial Hash Grid
 * 
 * Grid-based spatial index for O(1) point-in-zone queries.
 * Stadium divided into grid cells for fast spatial lookups.
 * 
 * Used by: Crowd Agent, Emergency Agent, Food Agent, Volunteer Agent, NavMesh.
 */

export class SpatialHashGrid {
  /**
   * @param {number} cellSize - Size of each grid cell in world units
   * @param {Object} bounds - {minX, minY, maxX, maxY} world bounds
   */
  constructor(cellSize = 30, bounds = { minX: 0, minY: 0, maxX: 600, maxY: 600 }) {
    this.cellSize = cellSize;
    this.bounds = bounds;
    this.cols = Math.ceil((bounds.maxX - bounds.minX) / cellSize);
    this.rows = Math.ceil((bounds.maxY - bounds.minY) / cellSize);

    // Grid: Map<cellKey, Map<entityId, entityData>>
    this.grid = new Map();

    // Reverse lookup: Map<entityId, {cellKey, x, y, data}>
    this.entityIndex = new Map();
  }

  /**
   * Get the cell key for a world coordinate.
   * @param {number} x
   * @param {number} y
   * @returns {string} Cell key "col:row"
   */
  _cellKey(x, y) {
    const col = Math.floor((x - this.bounds.minX) / this.cellSize);
    const row = Math.floor((y - this.bounds.minY) / this.cellSize);
    return `${col}:${row}`;
  }

  /**
   * Get the col/row indices for a world coordinate.
   * @param {number} x
   * @param {number} y
   * @returns {{col: number, row: number}}
   */
  _cellCoords(x, y) {
    return {
      col: Math.floor((x - this.bounds.minX) / this.cellSize),
      row: Math.floor((y - this.bounds.minY) / this.cellSize)
    };
  }

  /**
   * Insert an entity at a position.
   * @param {string|number} id - Unique entity identifier
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {*} data - Associated data
   * Complexity: O(1)
   */
  insert(id, x, y, data = null) {
    // Remove if already exists (for re-insert / move)
    if (this.entityIndex.has(id)) {
      this.remove(id);
    }

    const cellKey = this._cellKey(x, y);

    if (!this.grid.has(cellKey)) {
      this.grid.set(cellKey, new Map());
    }
    this.grid.get(cellKey).set(id, { x, y, data });

    this.entityIndex.set(id, { cellKey, x, y, data });
  }

  /**
   * Remove an entity by ID.
   * @param {string|number} id
   * @returns {boolean} true if removed
   * Complexity: O(1)
   */
  remove(id) {
    const entry = this.entityIndex.get(id);
    if (!entry) return false;

    const cell = this.grid.get(entry.cellKey);
    if (cell) {
      cell.delete(id);
      if (cell.size === 0) {
        this.grid.delete(entry.cellKey);
      }
    }
    this.entityIndex.delete(id);
    return true;
  }

  /**
   * Update an entity's position.
   * @param {string|number} id
   * @param {number} newX
   * @param {number} newY
   * @returns {boolean} true if updated
   * Complexity: O(1)
   */
  update(id, newX, newY) {
    const entry = this.entityIndex.get(id);
    if (!entry) return false;

    const newCellKey = this._cellKey(newX, newY);

    if (newCellKey !== entry.cellKey) {
      // Cell changed — move between cells
      const oldCell = this.grid.get(entry.cellKey);
      if (oldCell) {
        oldCell.delete(id);
        if (oldCell.size === 0) {
          this.grid.delete(entry.cellKey);
        }
      }

      if (!this.grid.has(newCellKey)) {
        this.grid.set(newCellKey, new Map());
      }
      this.grid.get(newCellKey).set(id, { x: newX, y: newY, data: entry.data });
    } else {
      // Same cell — just update coords
      const cell = this.grid.get(entry.cellKey);
      if (cell) {
        const entityData = cell.get(id);
        if (entityData) {
          entityData.x = newX;
          entityData.y = newY;
        }
      }
    }

    entry.x = newX;
    entry.y = newY;
    entry.cellKey = newCellKey;
    return true;
  }

  /**
   * Query all entities in a specific cell (by coordinate).
   * @param {number} x
   * @param {number} y
   * @returns {Array<{id, x, y, data}>}
   * Complexity: O(k) where k = entities in cell
   */
  query(x, y) {
    const cellKey = this._cellKey(x, y);
    const cell = this.grid.get(cellKey);
    if (!cell) return [];

    const result = [];
    for (const [id, entry] of cell) {
      result.push({ id, x: entry.x, y: entry.y, data: entry.data });
    }
    return result;
  }

  /**
   * Query all entities within a radius.
   * @param {number} cx - Center X
   * @param {number} cy - Center Y
   * @param {number} radius
   * @returns {Array<{id, x, y, data, distance}>}
   * Complexity: O(cells_in_radius × k)
   */
  queryRadius(cx, cy, radius) {
    const radiusSq = radius * radius;
    const { col: minCol, row: minRow } = this._cellCoords(cx - radius, cy - radius);
    const { col: maxCol, row: maxRow } = this._cellCoords(cx + radius, cy + radius);

    const result = [];

    for (let c = Math.max(0, minCol); c <= Math.min(this.cols - 1, maxCol); c++) {
      for (let r = Math.max(0, minRow); r <= Math.min(this.rows - 1, maxRow); r++) {
        const cellKey = `${c}:${r}`;
        const cell = this.grid.get(cellKey);
        if (!cell) continue;

        for (const [id, entry] of cell) {
          const dx = entry.x - cx;
          const dy = entry.y - cy;
          const distSq = dx * dx + dy * dy;
          if (distSq <= radiusSq) {
            result.push({
              id,
              x: entry.x,
              y: entry.y,
              data: entry.data,
              distance: Math.sqrt(distSq)
            });
          }
        }
      }
    }

    // Sort by distance (closest first)
    result.sort((a, b) => a.distance - b.distance);
    return result;
  }

  /**
   * Query all entities within a bounding rectangle.
   * @param {number} x1 - Min X
   * @param {number} y1 - Min Y
   * @param {number} x2 - Max X
   * @param {number} y2 - Max Y
   * @returns {Array<{id, x, y, data}>}
   * Complexity: O(cells × k)
   */
  queryRect(x1, y1, x2, y2) {
    const { col: minCol, row: minRow } = this._cellCoords(x1, y1);
    const { col: maxCol, row: maxRow } = this._cellCoords(x2, y2);

    const result = [];

    for (let c = Math.max(0, minCol); c <= Math.min(this.cols - 1, maxCol); c++) {
      for (let r = Math.max(0, minRow); r <= Math.min(this.rows - 1, maxRow); r++) {
        const cellKey = `${c}:${r}`;
        const cell = this.grid.get(cellKey);
        if (!cell) continue;

        for (const [id, entry] of cell) {
          if (entry.x >= x1 && entry.x <= x2 && entry.y >= y1 && entry.y <= y2) {
            result.push({ id, x: entry.x, y: entry.y, data: entry.data });
          }
        }
      }
    }

    return result;
  }

  /**
   * Get an entity by its ID.
   * @param {string|number} id
   * @returns {{x, y, data}|null}
   * Complexity: O(1)
   */
  getEntity(id) {
    const entry = this.entityIndex.get(id);
    return entry ? { x: entry.x, y: entry.y, data: entry.data } : null;
  }

  /**
   * Get total entity count.
   * @returns {number}
   */
  get size() {
    return this.entityIndex.size;
  }

  /**
   * Clear all entities.
   */
  clear() {
    this.grid.clear();
    this.entityIndex.clear();
  }

  /**
   * Get all entities as an array.
   * @returns {Array<{id, x, y, data}>}
   */
  getAll() {
    const result = [];
    for (const [id, entry] of this.entityIndex) {
      result.push({ id, x: entry.x, y: entry.y, data: entry.data });
    }
    return result;
  }
}
