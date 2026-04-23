// js/projectEstimation.js
// A snapshot of a named estimation project for save/load/export.

export class ProjectEstimation {
  constructor({ id, name, createdAt, updatedAt, snapshot, result }) {
    this.id = id;
    this.name = name;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.snapshot = snapshot;   // { counts, vafList }
    this.result = result;       // { ufp, sumFi, vaf, afp, timestamp }
    this.schemaVersion = 1;
  }

  static fromCalculator(name, calculator) {
    const now = new Date().toISOString();
    return new ProjectEstimation({
      id: ProjectEstimation._makeId(),
      name,
      createdAt: now,
      updatedAt: now,
      snapshot: calculator.snapshot(),
      result: calculator.calculateAFP(),
    });
  }

  static _makeId() {
    // random id sufficient for local storage keys.
    return "p_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  }

  toJSON() {
    return {
      schemaVersion: this.schemaVersion,
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      snapshot: this.snapshot,
      result: this.result,
    };
  }

  static fromJSON(obj) {
    if (typeof obj === "string") obj = JSON.parse(obj);
    return new ProjectEstimation({
      id: obj.id,
      name: obj.name,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
      snapshot: obj.snapshot,
      result: obj.result,
    });
  }
}
