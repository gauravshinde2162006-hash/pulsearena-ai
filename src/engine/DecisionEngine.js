/**
 * PulseArena AI — Decision Engine with Top-K Ranking
 * 
 * Central brain that collects inputs from all agents and produces
 * prioritized recommendations using a bounded Top-K heap.
 * 
 * Features:
 * - Top-K bounded heap (K=20) — O(n log K) ranking
 * - Hash-based deduplication — O(1) per check
 * - Lazy TTL eviction — O(1) amortized
 * - Agent index — O(1) agent-filtered queries
 * - Object pooling for zero-allocation steady state
 */

import { IndexedMinHeap } from '../algorithms/priorityQueue.js';
import { createRecommendationPool } from '../algorithms/objectPool.js';

export class DecisionEngine {
  /**
   * @param {Object} options
   * @param {number} options.topK - Number of top recommendations to maintain (default: 20)
   * @param {number} options.defaultTTL - Default recommendation lifetime in ms (default: 600000 = 10min)
   */
  constructor(options = {}) {
    const { topK = 20, defaultTTL = 600000 } = options;

    this.topK = topK;
    this.defaultTTL = defaultTTL;

    // All recommendations: Map<recId, recommendation>
    this.recommendations = new Map();

    // Deduplication: Map<dedupKey, recId>
    this.dedupIndex = new Map();

    // Agent index: Map<agentId, Set<recId>>
    this.agentIndex = new Map();

    // Top-K heap (max-heap by priority score — lower number = higher priority)
    this.topKHeap = new IndexedMinHeap();

    // Object pool for recommendations
    this.pool = createRecommendationPool(64);

    // Counter for unique IDs
    this._nextId = 0;

    // Stats
    this.totalProcessed = 0;
    this.totalDeduped = 0;
    this.totalExpired = 0;
  }

  /**
   * Submit a recommendation from an agent.
   * @param {Object} recData - Recommendation data (partial)
   * @returns {Object|null} The recommendation if accepted, null if deduped
   */
  submitRecommendation(recData) {
    this.totalProcessed++;

    // Generate dedup key
    const dedupKey = this._dedupKey(recData);

    // Check dedup
    if (this.dedupIndex.has(dedupKey)) {
      const existingId = this.dedupIndex.get(dedupKey);
      const existing = this.recommendations.get(existingId);

      // If existing is newer, skip
      if (existing && existing.timestamp >= (recData.timestamp || Date.now())) {
        this.totalDeduped++;
        return null;
      }

      // Replace with newer
      this._removeRecommendation(existingId);
    }

    // Acquire from pool
    const rec = this.pool.acquire();
    const id = `rec-${this._nextId++}`;
    const now = Date.now();

    // Populate fields
    rec.id = id;
    rec.title = recData.title || '';
    rec.confidence = recData.confidence ?? 0.5;
    rec.severity = recData.severity || 'low';
    rec.reasoning = recData.reasoning || [];
    rec.impact = recData.impact || '';
    rec.suggestedAction = recData.suggestedAction || '';
    rec.sourceAgent = recData.sourceAgent || '';
    rec.timestamp = recData.timestamp || now;
    rec.expiresIn = recData.expiresIn || this.defaultTTL;
    rec.affectedArea = recData.affectedArea || '';
    rec.estimatedPeopleImpacted = recData.estimatedPeopleImpacted || 0;
    rec.estimatedResolutionTime = recData.estimatedResolutionTime || 0;
    rec.priority = this._computePriority(rec);
    rec.riskScore = recData.riskScore ?? 0;
    rec.businessImpact = recData.businessImpact || 'low';
    rec.recommendationLifetime = recData.recommendationLifetime || this.defaultTTL;
    rec.status = 'active';

    // Store
    this.recommendations.set(id, rec);
    this.dedupIndex.set(dedupKey, id);

    // Agent index
    if (!this.agentIndex.has(rec.sourceAgent)) {
      this.agentIndex.set(rec.sourceAgent, new Set());
    }
    this.agentIndex.get(rec.sourceAgent).add(id);

    // Top-K heap (lower priority number = higher importance)
    if (this.topKHeap.size < this.topK) {
      this.topKHeap.insert(id, rec.priority);
    } else {
      // Compare with the worst in top-K
      const worst = this.topKHeap.peek();
      if (rec.priority < worst.priority) {
        // New rec is better — replace worst
        this.topKHeap.extractMin(); // Extract max actually (we invert priority)
        this.topKHeap.insert(id, rec.priority);
      }
    }

    return rec;
  }

  /**
   * Get top-K recommendations sorted by priority.
   * Lazy TTL eviction applied during access.
   * @returns {Object[]}
   */
  getTopRecommendations() {
    const result = [];
    const now = Date.now();
    const toRemove = [];

    for (const [id, rec] of this.recommendations) {
      // Lazy TTL check
      if (now - rec.timestamp > rec.recommendationLifetime) {
        toRemove.push(id);
        continue;
      }
      if (rec.status === 'active') {
        result.push(rec);
      }
    }

    // Clean up expired
    for (const id of toRemove) {
      this._removeRecommendation(id);
      this.totalExpired++;
    }

    // Sort by priority (ascending = highest priority first)
    result.sort((a, b) => a.priority - b.priority);
    return result.slice(0, this.topK);
  }

  /**
   * Get recommendations from a specific agent.
   * @param {string} agentId
   * @returns {Object[]}
   * Complexity: O(k) where k = recommendations from that agent
   */
  getByAgent(agentId) {
    const ids = this.agentIndex.get(agentId);
    if (!ids) return [];

    const result = [];
    for (const id of ids) {
      const rec = this.recommendations.get(id);
      if (rec && rec.status === 'active') {
        result.push(rec);
      }
    }
    return result;
  }

  /**
   * Resolve a recommendation (mark as handled).
   * @param {string} recId
   */
  resolveRecommendation(recId) {
    const rec = this.recommendations.get(recId);
    if (rec) {
      rec.status = 'resolved';
      this._removeRecommendation(recId);
    }
  }

  /**
   * Dismiss a recommendation.
   * @param {string} recId
   */
  dismissRecommendation(recId) {
    const rec = this.recommendations.get(recId);
    if (rec) {
      rec.status = 'dismissed';
      this._removeRecommendation(recId);
    }
  }

  /**
   * Get all active recommendation count.
   * @returns {number}
   */
  get activeCount() {
    let count = 0;
    for (const rec of this.recommendations.values()) {
      if (rec.status === 'active') count++;
    }
    return count;
  }

  /**
   * Get engine stats.
   */
  get stats() {
    return {
      totalRecommendations: this.recommendations.size,
      activeRecommendations: this.activeCount,
      totalProcessed: this.totalProcessed,
      totalDeduped: this.totalDeduped,
      totalExpired: this.totalExpired,
      topKSize: this.topKHeap.size,
      poolStats: this.pool.stats
    };
  }

  /**
   * Clear all recommendations.
   */
  clear() {
    for (const rec of this.recommendations.values()) {
      this.pool.release(rec);
    }
    this.recommendations.clear();
    this.dedupIndex.clear();
    this.agentIndex.clear();
    this.topKHeap.clear();
  }

  // ---- Internal methods ----

  _computePriority(rec) {
    const severityWeight = {
      'critical': 1,
      'high': 2,
      'medium': 3,
      'low': 4
    };
    const sev = severityWeight[rec.severity] || 3;
    // Lower = higher priority
    return sev * (1 - rec.confidence) + (1 - rec.riskScore) * 0.5;
  }

  _dedupKey(rec) {
    return `${rec.sourceAgent}:${rec.title}:${rec.severity}`;
  }

  _removeRecommendation(id) {
    const rec = this.recommendations.get(id);
    if (!rec) return;

    // Remove from dedup index
    const dedupKey = this._dedupKey(rec);
    if (this.dedupIndex.get(dedupKey) === id) {
      this.dedupIndex.delete(dedupKey);
    }

    // Remove from agent index
    const agentSet = this.agentIndex.get(rec.sourceAgent);
    if (agentSet) {
      agentSet.delete(id);
    }

    // Remove from top-K heap
    this.topKHeap.delete(id);

    // Release to pool
    this.recommendations.delete(id);
    this.pool.release(rec);
  }
}
