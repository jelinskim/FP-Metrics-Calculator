// js/fpCalculator.js
// Core calculation engine for the Enhanced FP Metrics Calculator

import { ComplexityWeightTable, FP_TYPES, COMPLEXITY } from "./weightTable.js";
import { createStandardVAFList } from "./vafDefinitions.js";

// The per-cell count cap
export const MAX_COUNT = 9999;

export class FunctionPointItem {
  constructor(type, complexity, count = 0) {
    this.type = type;
    this.complexity = complexity;
    this.count = count;
  }

  getContribution(weightTable) {
    return this.count * weightTable.getWeight(this.type, this.complexity);
  }

  toJSON() {
    return { type: this.type, complexity: this.complexity, count: this.count };
  }
}

export class FPCalculator {
  constructor() {
    this.weightTable = new ComplexityWeightTable();
    this.counts = this._buildCountsGrid();
    this.vafList = createStandardVAFList();
  }

  _buildCountsGrid() {
    const grid = {};
    for (const type of Object.values(FP_TYPES)) {
      grid[type] = {};
      for (const c of Object.values(COMPLEXITY)) {
        grid[type][c] = new FunctionPointItem(type, c, 0);
      }
    }
    return grid;
  }

  setCount(type, complexity, n) {
    if (!Number.isInteger(n) || n < 0) {
      throw new Error(`Count must be a non-negative integer, got: ${n}`);
    }
    if (n > MAX_COUNT) {
      throw new Error(`Count must not exceed ${MAX_COUNT} per cell, got: ${n}`);
    }
    if (!this.counts[type] || !this.counts[type][complexity]) {
      throw new Error(`Invalid type/complexity combination: ${type}/${complexity}`);
    }
    this.counts[type][complexity].count = n;
  }

  getCount(type, complexity) {
    return this.counts[type][complexity].count;
  }

  getRowSubtotal(type) {
    let subtotal = 0;
    for (const c of Object.values(COMPLEXITY)) {
      subtotal += this.counts[type][c].getContribution(this.weightTable);
    }
    return subtotal;
  }

  setVAF(id, rating) {
    const factor = this.vafList.find(v => v.id === id);
    if (!factor) {
      throw new Error(`VAF id out of range (1..14): ${id}`);
    }
    factor.setRating(rating);
  }

  /** Sum of weight * count across all 15 cells. */
  calculateUFP() {
    let total = 0;
    for (const type of Object.values(FP_TYPES)) {
      for (const c of Object.values(COMPLEXITY)) {
        total += this.counts[type][c].getContribution(this.weightTable);
      }
    }
    return total;
  }

  /** Sum of the 14 VAF ratings (EFi). Unrated factors count as 0. */
  calculateSumFi() {
    return this.vafList.reduce((s, v) => s + (v.rating ?? 0), 0);
  }

  /** VAF = 0.65 + 0.01 * EFi. */
  calculateVAF() {
    return 0.65 + 0.01 * this.calculateSumFi();
  }

  /** Adjusted FP = UFP × VAF. Returns a CalculationResult object. */
  calculateAFP() {
    const ufp = this.calculateUFP();
    const sumFi = this.calculateSumFi();
    const vaf = 0.65 + 0.01 * sumFi;
    const afp = ufp * vaf;
    return { ufp, sumFi, vaf, afp, timestamp: new Date() };
  }

  reset() {
    this.counts = this._buildCountsGrid();
    this.vafList = createStandardVAFList();
  }

  /** Serialize the current state into a plain object suitable for JSON. */
  snapshot() {
    const countsSnapshot = {};
    for (const type of Object.values(FP_TYPES)) {
      countsSnapshot[type] = {};
      for (const c of Object.values(COMPLEXITY)) {
        countsSnapshot[type][c] = this.counts[type][c].count;
      }
    }
    return {
      counts: countsSnapshot,
      vafList: this.vafList.map(v => v.toJSON()),
    };
  }

  /** Restore state from a snapshot produced by snapshot(). */
  restore(snap) {
    this.reset();
    if (snap.counts) {
      for (const type of Object.keys(snap.counts)) {
        for (const c of Object.keys(snap.counts[type])) {
          this.setCount(type, c, snap.counts[type][c] || 0);
        }
      }
    }
    if (snap.vafList) {
      for (const v of snap.vafList) {
        if (v.rating !== null && v.rating !== undefined) {
          this.setVAF(v.id, v.rating);
        }
      }
    }
  }
}
