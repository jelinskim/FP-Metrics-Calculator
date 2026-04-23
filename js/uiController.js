// js/uiController.js
// DOM events to the calculator, services, and help system.

import { FPCalculator, MAX_COUNT } from "./fpCalculator.js";
import { FP_TYPES, FP_TYPE_LABELS, STANDARD_WEIGHTS, COMPLEXITY } from "./weightTable.js";
import { VAF_DEFINITIONS } from "./vafDefinitions.js";
import { ProjectEstimation } from "./projectEstimation.js";
import { StorageManager } from "./storageManager.js";
import { ExportService } from "./exportService.js";
import { HelpSystem } from "./helpSystem.js";
import { ResultsDisplay } from "./resultsDisplay.js";
import { confirmDialog, promptDialog, loadProjectDialog } from "./dialogs.js";

// Description shown as the sub-line on each FP type row
const TYPE_BLURB = {
  EI: "Data or control input that crosses into the application and updates an ILF.",
  EO: "Derived data sent out of the application (calculation, transformation, aggregation).",
  EQ: "Read-only request/response lookup - no derivation, no updates.",
  ILF: "Logically related data the application maintains inside its own boundary.",
  EIF: "Logically related data the application references but does not maintain.",
};

// Short label for each rating value 
const RATE_LABELS = ["none", "incidental", "moderate", "average", "significant", "essential"];

class UIController {
  constructor() {
    this.calculator = new FPCalculator();
    this.storage = new StorageManager();
    this.exporter = new ExportService();
    this.help = new HelpSystem();
    this.results = new ResultsDisplay();
    this.currentProject = null;
  }

  init() {
    this._normalizeLivebarLabels();
    this._buildCountsTable();
    this._buildVAFList();
    this._wireTopbarActions();
    this._wireSummaryActions();
    this._wireRailScrollSpy();
    this._syncViewportOffsets();
    this._wireResponsiveHeader();
    this.help.init();
    this._recalculate();
  }

  // ==================== UI construction ====================

  _buildCountsTable() {
    const tbody = document.getElementById("counts-body");
    for (const type of Object.values(FP_TYPES)) {
      const tr = document.createElement("tr");

      // --- type cell ---
      const tdType = document.createElement("td");
      tdType.className = "type-cell-wrap";
      tdType.dataset.label = "Function type";
      const wrap = document.createElement("div");
      wrap.className = "type-cell";

      const nameRow = document.createElement("div");
      nameRow.style.display = "flex";
      nameRow.style.alignItems = "center";

      const name = document.createElement("span");
      name.className = "type-name";
      name.textContent = FP_TYPE_LABELS[type].replace(/\s*\(.+\)$/, "");
      nameRow.appendChild(name);

      const help = document.createElement("button");
      help.className = "type-help";
      help.type = "button";
      help.textContent = "Help";
      help.setAttribute("aria-label", `Help about ${FP_TYPE_LABELS[type]}`);
      help.addEventListener("click", () => this.help.show(type.toLowerCase()));
      nameRow.appendChild(help);

      wrap.appendChild(nameRow);

      const abbr = document.createElement("span");
      abbr.className = "type-abbr";
      abbr.textContent = type + "  |  " + TYPE_BLURB[type];
      wrap.appendChild(abbr);

      const w = STANDARD_WEIGHTS[type];
      const weights = document.createElement("span");
      weights.className = "type-weights";
      weights.textContent = `weights: simple ${w.simple} · average ${w.average} · complex ${w.complex}`;
      wrap.appendChild(weights);

      tdType.appendChild(wrap);
      tr.appendChild(tdType);

      // --- count inputs ---
      for (const c of Object.values(COMPLEXITY)) {
        const td = document.createElement("td");
        td.className = "num-cell";
        td.dataset.label = c;
        const input = document.createElement("input");
        input.type = "number";
        input.min = 0;
        input.max = MAX_COUNT;
        input.step = 1;
        input.value = 0;
        input.dataset.type = type;
        input.dataset.complexity = c;
        input.className = "count-input";
        input.setAttribute("aria-label", `${FP_TYPE_LABELS[type]} - ${c}`);
        input.title = `0-${MAX_COUNT}`;
        input.addEventListener("input", (e) => this._handleCountChange(e));
        input.addEventListener("focus", (e) => e.target.select());
        td.appendChild(input);
        tr.appendChild(td);
      }

      // --- subtotal ---
      const subtotal = document.createElement("td");
      subtotal.className = "subtotal";
      subtotal.dataset.type = type;
      subtotal.dataset.label = "Subtotal";

      const eq = document.createElement("span");
      eq.className = "subtotal-eq";
      eq.textContent = "=";
      subtotal.appendChild(eq);

      const val = document.createElement("span");
      val.className = "subtotal-val";
      val.textContent = "0";
      subtotal.appendChild(val);

      tr.appendChild(subtotal);

      tbody.appendChild(tr);
    }
  }

  _buildVAFList() {
    const list = document.getElementById("vaf-list");
    for (const def of VAF_DEFINITIONS) {
      const li = document.createElement("li");
      li.className = "vaf-item";
      li.dataset.vafId = def.id;

      // index (F1, F2, …)
      const idx = document.createElement("div");
      idx.className = "vaf-index";
      idx.textContent = String(def.id);
      li.appendChild(idx);

      // body: name + question + rating
      const body = document.createElement("div");
      body.className = "vaf-body";

      const name = document.createElement("div");
      name.className = "vaf-name";
      name.textContent = def.name;
      body.appendChild(name);

      const q = document.createElement("p");
      q.className = "vaf-question";
      q.textContent = def.description;
      body.appendChild(q);

      // Rating 
      const rating = document.createElement("div");
      rating.className = "vaf-rating";
      rating.setAttribute("role", "radiogroup");
      rating.setAttribute("aria-label", `Rating for ${def.name}`);

      const groupName = `vaf-${def.id}`;
      for (let v = 0; v <= 5; v++) {
        const lbl = document.createElement("label");
        lbl.className = "rate";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = groupName;
        input.value = v;
        input.dataset.vafId = def.id;
        input.setAttribute("aria-label", `${v} - ${RATE_LABELS[v]}`);
        input.addEventListener("change", (e) => this._handleVAFChange(e));
        lbl.appendChild(input);

        const chip = document.createElement("span");
        chip.className = "rate-chip";
        const num = document.createElement("span");
        num.className = "rate-num";
        num.textContent = v;
        const word = document.createElement("span");
        word.className = "rate-word";
        word.textContent = RATE_LABELS[v];
        chip.appendChild(num);
        chip.appendChild(word);
        lbl.appendChild(chip);

        rating.appendChild(lbl);
      }

      // Clear-rating button
      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "rate-clear";
      clear.textContent = "Clear";
      clear.dataset.vafId = def.id;
      clear.setAttribute("aria-label", `Clear rating for ${def.name}`);
      clear.addEventListener("click", () => this._handleVAFClear(def.id));
      rating.appendChild(clear);

      body.appendChild(rating);

      li.appendChild(body);
      list.appendChild(li);
    }
  }

  _wireTopbarActions() {
    document.getElementById("btn-new").addEventListener("click", () => this._handleNew());
    document.getElementById("btn-load").addEventListener("click", () => this._handleLoad());
    document.getElementById("btn-save").addEventListener("click", () => this._handleSave());
    document.getElementById("btn-help").addEventListener("click", () => this.help.toggle());
  }

  _wireSummaryActions() {
    document.getElementById("btn-save-project").addEventListener("click", () => this._handleSave());
    document.getElementById("btn-export-json").addEventListener("click", () => this._handleExport("json"));
    document.getElementById("btn-export-csv").addEventListener("click", () => this._handleExport("csv"));
    document.getElementById("btn-reset").addEventListener("click", () => this._handleReset());
  }

  _wireRailScrollSpy() {
    const steps = ["step-1", "step-2", "step-3"].map(id => ({
      id,
      el: document.getElementById(id),
      link: document.querySelector(`.rail-step[href="#${id}"]`),
    }));

    const setActive = (id) => {
      steps.forEach(s => s.link?.classList.toggle("is-active", s.id === id));
    };

    // IntersectionObserver with a top offset
    if (typeof window !== "undefined" && typeof window.IntersectionObserver === "function") {
      const io = new window.IntersectionObserver((entries) => {
        // Pick the entry closest to the top that is currently intersecting.
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActive(visible[0].target.id);
      }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
      steps.forEach(s => s.el && io.observe(s.el));
    } else {
      setActive("step-1");
    }
  }

  _syncViewportOffsets() {
    const topbar = document.querySelector(".topbar");
    if (!topbar || typeof document === "undefined") return;

    const sync = () => {
      const height = Math.ceil(topbar.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--topbar-offset", `${height}px`);
    };

    sync();
    window.addEventListener("resize", sync);

    if (typeof window.ResizeObserver === "function") {
      const observer = new window.ResizeObserver(sync);
      observer.observe(topbar);
      this._topbarObserver = observer;
    }
  }

  _normalizeLivebarLabels() {
    const shortLabels = {
      "m-ufp": "UFP",
      "m-sumfi": "SFI",
      "m-vaf": "VAF",
      "m-afp": "AFP",
    };

    const items = document.querySelectorAll(".livebar .live-item");
    items.forEach((item) => {
      const labels = item.querySelectorAll(".live-label");
      const value = item.querySelector(".live-value");
      const short = shortLabels[value?.id];
      if (labels[0] && short && !labels[0].dataset.short) {
        labels[0].dataset.short = short;
      }
      if (labels.length > 1) {
        labels.forEach((label, index) => {
          if (index > 0) label.remove();
        });
      }
    });
  }

  _wireResponsiveHeader() {
    this.topbar = document.querySelector(".topbar");
    this.livebar = document.querySelector(".livebar");
    if (!this.topbar || !this.livebar) return;

    const updateLayout = () => this._updateResponsiveHeaderState();
    updateLayout();

    window.addEventListener("resize", updateLayout);
    window.addEventListener("scroll", () => this._handleHeaderScroll(), { passive: true });

    if (typeof window.ResizeObserver === "function") {
      const observer = new window.ResizeObserver(updateLayout);
      observer.observe(this.livebar);
      this._livebarObserver = observer;
    }
  }

  _updateResponsiveHeaderState() {
    if (!this.livebar) return;

    const wasCompact = document.body.classList.contains("compact-livebar");
    const narrowViewport = window.innerWidth <= 760;
    const needsCompact = narrowViewport || this._expandedLivebarOverflows();
    document.body.classList.toggle("compact-livebar", needsCompact);

    if (!needsCompact) {
      document.body.classList.remove("livebar-hidden");
      this._lastScrollY = window.scrollY;
      return;
    }

    this._handleHeaderScroll(!wasCompact);
  }

  _expandedLivebarOverflows() {
    const body = document.body;
    const hadCompact = body.classList.contains("compact-livebar");
    const hadHidden = body.classList.contains("livebar-hidden");

    if (hadCompact) {
      body.classList.remove("compact-livebar", "livebar-hidden");
    }

    const overflows = (this.livebar.scrollWidth - this.livebar.clientWidth) > 8;

    if (hadCompact) {
      body.classList.add("compact-livebar");
      if (hadHidden) body.classList.add("livebar-hidden");
    }

    return overflows;
  }

  _handleHeaderScroll(force = false) {
    if (!document.body.classList.contains("compact-livebar")) return;

    const currentY = window.scrollY;
    const lastY = this._lastScrollY ?? currentY;
    const delta = currentY - lastY;

    if (force || currentY <= 16 || delta < -6) {
      document.body.classList.remove("livebar-hidden");
    } else if (delta > 6 && currentY > 72) {
      document.body.classList.add("livebar-hidden");
    }

    this._lastScrollY = currentY;
  }

  // ==================== Event handlers ====================

  _handleCountChange(e) {
    const input = e.target;
    const type = input.dataset.type;
    const complexity = input.dataset.complexity;
    const raw = input.value.trim();
    const n = raw === "" ? 0 : Number(raw);

    if (!Number.isInteger(n) || n < 0) {
      input.classList.add("invalid");
      this._showToast("Counts must be non-negative whole numbers.");
      return;
    }
    if (n > MAX_COUNT) {
      input.classList.add("invalid");
      input.value = String(MAX_COUNT);
      try {
        this.calculator.setCount(type, complexity, MAX_COUNT);
        this._updateRowSubtotal(type);
        this._recalculate();
      } catch (err) { /* ignore - clamp succeeded */ }
      this._showToast(`Counts are capped at ${MAX_COUNT} per cell.`);
      // Clear the invalid flash once the next edit occurs
      setTimeout(() => input.classList.remove("invalid"), 1500);
      return;
    }
    input.classList.remove("invalid");
    try {
      this.calculator.setCount(type, complexity, n);
      this._updateRowSubtotal(type);
      this._recalculate();
    } catch (err) {
      this._showToast(err.message);
    }
  }

  _handleVAFChange(e) {
    const id = parseInt(e.target.dataset.vafId, 10);
    const rating = parseInt(e.target.value, 10);
    try {
      this.calculator.setVAF(id, rating);
      this._markVAFRated(id, true);
      this._recalculate();
    } catch (err) {
      this._showToast(err.message);
    }
  }

  _handleVAFClear(id) {
    // Clear both the UI and the underlying factor.
    const factor = this.calculator.vafList.find(v => v.id === id);
    if (factor) factor.rating = null;
    const radios = document.getElementsByName(`vaf-${id}`);
    radios.forEach(r => { r.checked = false; });
    this._markVAFRated(id, false);
    this._recalculate();
  }

  async _handleNew() {
    const ok = await confirmDialog({
      title: "Start a new project?",
      message: "Any unsaved counts and ratings will be lost. Saved projects are not affected.",
      confirmLabel: "Start new",
      cancelLabel: "Keep working",
      danger: true,
    });
    if (!ok) return;
    this._resetCalculator();
    this.currentProject = null;
    this._showToast("New project started.");
  }

  async _handleSave() {
    const defaultName = this.currentProject?.name || "";
    const name = await promptDialog({
      title: "Save project",
      message: "Give this estimation a name. You can save multiple projects and load them later.",
      defaultValue: defaultName,
      placeholder: "My project",
      confirmLabel: "Save",
    });
    if (name === null) return;
    const trimmed = name.trim();
    if (trimmed === "") return;

    const existing = this.storage.findByName(trimmed);
    try {
      if (existing && (!this.currentProject || existing.id !== this.currentProject.id)) {
        const ok = await confirmDialog({
          title: "Overwrite existing project?",
          message: `A project named "${trimmed}" already exists. Do you want to replace it with the current estimation?`,
          confirmLabel: "Overwrite",
          cancelLabel: "Keep both",
          danger: true,
        });
        if (!ok) return;
        const loaded = this.storage.loadProject(existing.id);
        loaded.name = trimmed;
        loaded.snapshot = this.calculator.snapshot();
        loaded.result = this.calculator.calculateAFP();
        this.storage.saveProject(loaded);
        this.currentProject = loaded;
      } else {
        const proj = ProjectEstimation.fromCalculator(trimmed, this.calculator);
        this.storage.saveProject(proj);
        this.currentProject = proj;
      }
      this._showToast(`Saved "${trimmed}".`);
    } catch (err) {

      //if localStorage is unavailable
      const name = (err && err.name) || "";
      const msg = (err && err.message) || "";
      let friendly;
      if (/quota/i.test(name) || /quota/i.test(msg)) {
        friendly = "Your browser storage is full. Please delete an old saved project and try again.";
      } else {
        friendly = "Your browser has blocked local storage. Try a normal browser window (not private browsing).";
      }
      await confirmDialog({
        title: "Could not save project",
        message: friendly,
        confirmLabel: "OK",
        cancelLabel: "Close",
      });
    }
  }

  async _handleLoad() {
    const result = await loadProjectDialog({ storage: this.storage });
    if (!result || result.action !== "load") return;
    try {
      const loaded = this.storage.loadProject(result.id);
      this.calculator.restore(loaded.snapshot);
      this.currentProject = loaded;
      this._refreshAllInputs();
      this._recalculate();
      this._showToast(`Loaded "${loaded.name}".`);
    } catch (err) {
      await confirmDialog({
        title: "Load failed",
        message: "The selected project could not be loaded: " + err.message,
        confirmLabel: "OK",
        cancelLabel: "Close",
      });
    }
  }

  async _handleExport(format) {
    const proj = this.currentProject
      ? this._makeSnapshotProject(this.currentProject.name)
      : this._makeSnapshotProject("fp-project");

    proj.snapshot = this.calculator.snapshot();
    proj.result = this.calculator.calculateAFP();

    try {
      if (format === "json") {
        this.exporter.exportJSON(proj);
        this._showToast("Exported JSON.");
      } else if (format === "csv") {
        this.exporter.exportCSV(proj);
        this._showToast("Exported CSV.");
      }
    } catch (err) {
      await confirmDialog({
        title: "Export failed",
        message: "The file could not be exported: " + err.message,
        confirmLabel: "OK",
        cancelLabel: "Close",
      });
    }
  }

  async _handleReset() {
    const ok = await confirmDialog({
      title: "Reset the calculator?",
      message: "All counts and VAF ratings will be cleared. Saved projects are not affected.",
      confirmLabel: "Reset",
      cancelLabel: "Cancel",
      danger: true,
    });
    if (!ok) return;
    this._resetCalculator();
    this.currentProject = null;
    this._showToast("Calculator reset.");
  }

  // ==================== Helpers ====================

  _makeSnapshotProject(name) {
    return ProjectEstimation.fromCalculator(name, this.calculator);
  }

  _resetCalculator() {
    this.calculator.reset();
    this._refreshAllInputs();
    this._recalculate();
  }

  _refreshAllInputs() {
    // Counts
    const countInputs = document.querySelectorAll(".count-input");
    countInputs.forEach(inp => {
      const t = inp.dataset.type;
      const c = inp.dataset.complexity;
      inp.value = this.calculator.getCount(t, c);
      inp.classList.remove("invalid");
    });
    for (const type of Object.values(FP_TYPES)) this._updateRowSubtotal(type);

    // VAFs
    for (const v of this.calculator.vafList) {
      const radios = document.getElementsByName(`vaf-${v.id}`);
      radios.forEach(r => { r.checked = Number(r.value) === v.rating; });
      this._markVAFRated(v.id, v.rating !== null && v.rating !== undefined);
    }
  }

  _updateRowSubtotal(type) {
    const td = document.querySelector(`.subtotal[data-type="${type}"] .subtotal-val`);
    if (td) td.textContent = String(this.calculator.getRowSubtotal(type));
  }

  _markVAFRated(id, rated) {
    const li = document.querySelector(`.vaf-item[data-vaf-id="${id}"]`);
    if (li) li.classList.toggle("is-rated", !!rated);
  }

  _recalculate() {
    const result = this.calculator.calculateAFP();
    this.results.render(result);
    this._updateRailMeta(result);
    this._updateResponsiveHeaderState();
  }

  _updateRailMeta(result) {
    const totalFunctions = this._totalFunctionCount();
    const ratedVafs = this.calculator.vafList.filter(
      v => v.rating !== null && v.rating !== undefined
    ).length;

    const c = document.getElementById("rail-meta-counts");
    if (c) c.textContent = `${totalFunctions} function${totalFunctions === 1 ? "" : "s"} counted`;

    const v = document.getElementById("rail-meta-vafs");
    if (v) v.textContent = `${ratedVafs} of 14 rated`;

    const r = document.getElementById("rail-meta-result");
    if (r) r.textContent = result.ufp > 0 ? `AFP = ${result.afp.toFixed(2)}` : "No result yet";
  }

  _totalFunctionCount() {
    let n = 0;
    for (const type of Object.values(FP_TYPES)) {
      for (const c of Object.values(COMPLEXITY)) {
        n += this.calculator.getCount(type, c);
      }
    }
    return n;
  }

  _showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
  }
}

// Boot
document.addEventListener("DOMContentLoaded", () => {
  const ui = new UIController();
  ui.init();
  // Expose for manual console testing 
  window.fpApp = ui;
});
