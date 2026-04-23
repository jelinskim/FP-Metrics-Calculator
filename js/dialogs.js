// js/dialogs.js
// Small custom-dialog system: confirmDialog, promptDialog, loadProjectDialog

const stack = [];

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

document.addEventListener("keydown", (e) => {
  if (stack.length === 0) return;
  const top = stack[stack.length - 1];
  if (e.key === "Escape") {
    e.preventDefault();
    top._cancel();
  } else if (e.key === "Enter" && top._enterFires) {

    const active = document.activeElement;
    if (active && active.tagName !== "TEXTAREA") {
      e.preventDefault();
      top._primary?.();
    }
  } else if (e.key === "Tab") {
    // Simple focus 
    const focusable = top.backdrop.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
});

class Dialog {
  constructor({ innerHTML, enterFires = true }) {
    this.backdrop = document.createElement("div");
    this.backdrop.className = "dlg-backdrop";
    this.backdrop.innerHTML = `<div class="dlg" role="dialog" aria-modal="true">${innerHTML}</div>`;
    document.body.appendChild(this.backdrop);
    stack.push(this);

    // Click outside to cancel
    this.backdrop.addEventListener("mousedown", (e) => {
      if (e.target === this.backdrop) this._cancel();
    });

    this._enterFires = enterFires;
    this._resolve = null;
    this._primary = null;
  }

  _cancel() {
    this._resolve?.(null);
    this.close();
  }

  close() {
    const i = stack.indexOf(this);
    if (i >= 0) stack.splice(i, 1);
    this.backdrop?.remove();
    this.backdrop = null;
  }

  $(sel) { return this.backdrop.querySelector(sel); }
  $$(sel) { return [...this.backdrop.querySelectorAll(sel)]; }
}


// confirmDialog({ title, message, confirmLabel, cancelLabel, danger })
// Resolves to true if the user confirmed, false otherwise.

export function confirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    const dlg = new Dialog({
      innerHTML: `
        <header class="dlg-head">
          <h2 class="dlg-title">${escapeHtml(title)}</h2>
        </header>
        <div class="dlg-body">
          <p>${escapeHtml(message)}</p>
        </div>
        <footer class="dlg-foot">
          <button class="btn btn-ghost" data-role="cancel"  type="button">${escapeHtml(cancelLabel)}</button>
          <button class="btn ${danger ? "btn-danger-filled" : "btn-primary"}" data-role="confirm" type="button">${escapeHtml(confirmLabel)}</button>
        </footer>
      `,
    });
    dlg._resolve = (v) => resolve(v === null ? false : !!v);
    dlg._primary = () => { dlg._resolve(true); dlg.close(); };
    dlg.$('[data-role="cancel"]').addEventListener("click", () => { dlg._resolve(false); dlg.close(); });
    dlg.$('[data-role="confirm"]').addEventListener("click", () => { dlg._resolve(true); dlg.close(); });
    // Focus primary by default; for destructive, focus cancel instead 
    (danger ? dlg.$('[data-role="cancel"]') : dlg.$('[data-role="confirm"]')).focus();
  });
}


// promptDialog({ title, message, defaultValue, placeholder, confirmLabel, cancelLabel, validate })
// Resolves to the typed string (trimmed) or null if cancelled.


export function promptDialog({
  title,
  message,
  defaultValue = "",
  placeholder = "",
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  validate = null,
} = {}) {
  return new Promise((resolve) => {
    const dlg = new Dialog({
      innerHTML: `
        <header class="dlg-head">
          <h2 class="dlg-title">${escapeHtml(title)}</h2>
        </header>
        <div class="dlg-body">
          ${message ? `<p>${escapeHtml(message)}</p>` : ""}
          <input type="text" class="dlg-input" value="${escapeHtml(defaultValue)}" placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(title)}">
          <div class="dlg-error" role="alert"></div>
        </div>
        <footer class="dlg-foot">
          <button class="btn btn-ghost" data-role="cancel"  type="button">${escapeHtml(cancelLabel)}</button>
          <button class="btn btn-primary" data-role="confirm" type="button">${escapeHtml(confirmLabel)}</button>
        </footer>
      `,
    });

    const input = dlg.$(".dlg-input");
    const errEl = dlg.$(".dlg-error");
    const submit = () => {
      const v = input.value.trim();
      if (validate) {
        const err = validate(v);
        if (err) {
          errEl.textContent = err;
          input.classList.add("invalid");
          input.focus();
          return;
        }
      }
      if (v === "") {
        errEl.textContent = "Please enter a value.";
        input.classList.add("invalid");
        input.focus();
        return;
      }
      resolve(v);
      dlg.close();
    };

    dlg._resolve = (v) => resolve(v);
    dlg._primary = submit;
    dlg.$('[data-role="cancel"]').addEventListener("click", () => { resolve(null); dlg.close(); });
    dlg.$('[data-role="confirm"]').addEventListener("click", submit);

    input.addEventListener("input", () => {
      input.classList.remove("invalid");
      errEl.textContent = "";
    });
    input.focus();
    input.select();
  });
}

// loadProjectDialog({ storage }) — list of saved projects with Load and Delete buttons per row.

export function loadProjectDialog({ storage } = {}) {
  return new Promise((resolve) => {
    const dlg = new Dialog({
      innerHTML: `
        <header class="dlg-head">
          <h2 class="dlg-title">Saved Projects</h2>
          <button class="dlg-close" type="button" aria-label="Close" data-role="close">×</button>
        </header>
        <div class="dlg-body dlg-body-scroll">
          <div class="project-list" id="project-list"></div>
        </div>
        <footer class="dlg-foot">
          <button class="btn btn-ghost" data-role="cancel" type="button">Close</button>
        </footer>
      `,
    });

    const listEl = dlg.$("#project-list");

    function render() {
      const projects = storage.listProjects();
      if (projects.length === 0) {
        listEl.innerHTML = `
          <div class="project-empty">
            <p>No saved projects yet.</p>
            <p class="dim">Save one from the main screen and it will appear here.</p>
          </div>`;
        return;
      }
      listEl.innerHTML = projects.map(p => `
        <article class="project-row" data-id="${escapeHtml(p.id)}">
          <div class="project-info">
            <h3 class="project-name">${escapeHtml(p.name)}</h3>
            <p class="project-meta">Last updated ${escapeHtml(new Date(p.updatedAt).toLocaleString())}</p>
          </div>
          <div class="project-actions">
            <button class="btn btn-sm btn-primary" data-act="load" type="button">Load</button>
            <button class="btn-icon-danger" data-act="delete" type="button" aria-label="Delete ${escapeHtml(p.name)}" title="Delete ${escapeHtml(p.name)}">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
              </svg>
            </button>
          </div>
        </article>
      `).join("");

      // per-row actions
      dlg.$$(".project-row").forEach(row => {
        const id = row.dataset.id;
        row.querySelector('[data-act="load"]').addEventListener("click", () => {
          resolve({ action: "load", id });
          dlg.close();
        });
        row.querySelector('[data-act="delete"]').addEventListener("click", async () => {
          const proj = storage.listProjects().find(x => x.id === id);
          if (!proj) return;
          const ok = await confirmDialog({
            title: "Delete project?",
            message: `This permanently removes "${proj.name}" from this browser. This cannot be undone.`,
            confirmLabel: "Delete",
            cancelLabel: "Keep",
            danger: true,
          });
          if (!ok) return;
          storage.deleteProject(id);
          render(); // refresh list
        });
      });
    }

    render();

    const cancel = () => { resolve(null); dlg.close(); };
    dlg._resolve = (v) => resolve(v);
    dlg._primary = null; // no Enter-to-confirm on a list
    dlg.$('[data-role="close"]').addEventListener("click", cancel);
    dlg.$('[data-role="cancel"]').addEventListener("click", cancel);
    dlg.$('[data-role="close"]').focus();
  });
}
