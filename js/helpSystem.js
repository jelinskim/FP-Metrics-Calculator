// js/helpSystem.js
// Manages the in-layout help panel and its topic navigation.

import { HELP_TOPICS, HELP_TOPIC_ORDER } from "./helpTopics.js";

export class HelpSystem {
  constructor() {
    this.panel = document.getElementById("help-panel");
    this.navList = document.getElementById("help-nav");
    this.content = document.getElementById("help-content");
    this.closeBtn = document.getElementById("btn-close-help");
    this.helpBtn = document.getElementById("btn-help");
    this.menuBtn = document.getElementById("btn-help-topics");
    this.menu = document.getElementById("help-topic-menu");
    this.currentId = "overview";
    this.previousFocus = null;
  }

  init() {
    // Build the topic nav inside the panel.
    for (const id of HELP_TOPIC_ORDER) {
      const topic = HELP_TOPICS[id];
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "help-topic-link";
      btn.textContent = topic.title;
      btn.dataset.topic = id;
      btn.addEventListener("click", () => {
        this.render(id);
        this.hideMenu();
      });
      li.appendChild(btn);
      this.navList.appendChild(li);
    }

    this.closeBtn.addEventListener("click", () => this.hide());
    this.menuBtn.addEventListener("click", () => this.toggleMenu());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isMenuOpen()) {
        this.hideMenu();
      } else if (e.key === "Escape" && this.isOpen()) {
        this.hide();
      }
    });
    document.addEventListener("click", (e) => {
      if (!this.isMenuOpen()) return;
      if (this.menu.contains(e.target) || this.menuBtn.contains(e.target)) return;
      this.hideMenu();
    });

    this.panel.setAttribute("aria-hidden", "true");
    this.panel.setAttribute("inert", "");
    this.helpBtn?.setAttribute("aria-expanded", "false");
    this.menuBtn?.setAttribute("aria-expanded", "false");
    this.menu.classList.add("hidden");
    this.render(this.currentId);
  }

  render(id) {
    const topic = HELP_TOPICS[id];
    if (!topic) return;
    this.currentId = id;

    // Update active state in nav
    const links = this.navList.querySelectorAll("[data-topic]");
    links.forEach(a => a.classList.toggle("active", a.dataset.topic === id));

    // Render content
    this.content.innerHTML = `<h2>${topic.title}</h2>${topic.body}`;
    this.content.scrollTop = 0;
  }

  isOpen() {
    return document.body.classList.contains("help-open");
  }

  isMenuOpen() {
    return !this.menu.classList.contains("hidden");
  }

  toggle(id) {
    if (this.isOpen()) {
      if (id && id !== this.currentId) {
        this.show(id);
        return;
      }
      this.hide();
      return;
    }
    this.show(id);
  }

  toggleMenu() {
    if (!this.isOpen()) this.show(this.currentId);
    if (this.isMenuOpen()) {
      this.hideMenu();
    } else {
      this.showMenu();
    }
  }

  showMenu() {
    this.menu.classList.remove("hidden");
    this.menuBtn?.setAttribute("aria-expanded", "true");
  }

  hideMenu() {
    this.menu.classList.add("hidden");
    this.menuBtn?.setAttribute("aria-expanded", "false");
  }

  show(id) {
    if (id) this.render(id);
    if (!this.isOpen()) {
      this.previousFocus = document.activeElement;
    }

    document.body.classList.add("help-open");
    this.panel.setAttribute("aria-hidden", "false");
    this.panel.removeAttribute("inert");
    this.helpBtn?.setAttribute("aria-expanded", "true");
    this.hideMenu();

    requestAnimationFrame(() => {
      this.menuBtn.focus();
      if (window.matchMedia("(max-width: 980px)").matches) {
        this.panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  hide() {
    if (!this.isOpen()) return;

    document.body.classList.remove("help-open");
    this.panel.setAttribute("aria-hidden", "true");
    this.panel.setAttribute("inert", "");
    this.helpBtn?.setAttribute("aria-expanded", "false");
    this.hideMenu();

    // Restore focus to whatever control opened the panel.
    if (this.previousFocus && typeof this.previousFocus.focus === "function"
      && document.contains(this.previousFocus)) {
      this.previousFocus.focus();
    }
    this.previousFocus = null;
  }
}
