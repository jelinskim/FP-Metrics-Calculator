// js/exportService.js
// Converts a ProjectEstimation into a downloadable JSON or CSV file and triggers the browser download.

import { FP_TYPES, FP_TYPE_LABELS, COMPLEXITY } from "./weightTable.js";

export class ExportService {
  exportJSON(project) {
    const json = JSON.stringify(project.toJSON(), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const name = this._sanitize(project.name) + ".json";
    this.triggerDownload(blob, name);
  }

  exportCSV(project) {
    const lines = [];
    lines.push("Project," + this._csvQuote(project.name));
    lines.push("Exported," + new Date().toISOString());
    lines.push("");
    lines.push("Section,Key,Value");

    // Counts
    const counts = project.snapshot.counts;
    for (const type of Object.values(FP_TYPES)) {
      for (const c of Object.values(COMPLEXITY)) {
        lines.push(`Counts,${type} ${c},${counts[type][c] || 0}`);
      }
    }

    // VAFs
    const vafs = project.snapshot.vafList || [];
    for (const v of vafs) {
      lines.push(`VAF,F${v.id} ${this._csvQuote(v.name)},${v.rating ?? ""}`);
    }

    // Result
    const r = project.result || {};
    lines.push(`Result,UFP,${r.ufp ?? ""}`);
    lines.push(`Result,ΣFi,${r.sumFi ?? ""}`);
    lines.push(`Result,VAF,${r.vaf ?? ""}`);
    lines.push(`Result,AFP,${r.afp ?? ""}`);

    const csv = lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const name = this._sanitize(project.name) + ".csv";
    this.triggerDownload(blob, name);
  }

  triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Release the blob URL after a short delay
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  _sanitize(name) {
    return (name || "fp-project").replace(/[^a-zA-Z0-9_\-]/g, "_").slice(0, 60);
  }

  _csvQuote(s) {
    if (s == null) return "";
    const needs = /[",\n]/.test(String(s));
    const escaped = String(s).replace(/"/g, '""');
    return needs ? `"${escaped}"` : escaped;
  }
}
