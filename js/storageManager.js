// js/storageManager.js
// Wraps the browser localStorage API. 
import { ProjectEstimation } from "./projectEstimation.js";

const INDEX_KEY = "fpcalc.index";
const PROJECT_PREFIX = "fpcalc.project.";

export class StorageManager {
  constructor(storage = window.localStorage) {
    this.storage = storage;
  }

  _readIndex() {
    try {
      const raw = this.storage.getItem(INDEX_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  _writeIndex(entries) {
    this.storage.setItem(INDEX_KEY, JSON.stringify(entries));
  }

  saveProject(project) {
    project.updatedAt = new Date().toISOString();
    const key = PROJECT_PREFIX + project.id;
    this.storage.setItem(key, JSON.stringify(project.toJSON()));

    const index = this._readIndex();
    const existing = index.find(e => e.id === project.id);
    if (existing) {
      existing.name = project.name;
      existing.updatedAt = project.updatedAt;
    } else {
      index.push({
        id: project.id,
        name: project.name,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      });
    }
    this._writeIndex(index);
    return project;
  }

  loadProject(id) {
    const raw = this.storage.getItem(PROJECT_PREFIX + id);
    if (!raw) throw new Error(`Project not found: ${id}`);
    return ProjectEstimation.fromJSON(raw);
  }

  listProjects() {
    const index = this._readIndex();
    return index.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  }

  deleteProject(id) {
    this.storage.removeItem(PROJECT_PREFIX + id);
    const index = this._readIndex().filter(e => e.id !== id);
    this._writeIndex(index);
  }

  findByName(name) {
    return this._readIndex().find(e => e.name === name) || null;
  }
}
