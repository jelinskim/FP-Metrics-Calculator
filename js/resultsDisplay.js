// js/resultsDisplay.js
// Writes CalculationResult values 

export class ResultsDisplay {
  constructor() {
    // Top live bar
    this.liveUFP = document.getElementById("m-ufp");
    this.liveSumFi = document.getElementById("m-sumfi");
    this.liveVAF = document.getElementById("m-vaf");
    this.liveAFP = document.getElementById("m-afp");

    // Step 3 summary card
    this.sumUFP = document.getElementById("s-ufp");
    this.sumSumFi = document.getElementById("s-sumfi");
    this.sumVAF = document.getElementById("s-vaf");
    this.sumAFP = document.getElementById("s-afp");

    this._prev = { ufp: null, sumFi: null, vaf: null, afp: null };
  }

  render(result) {
    if (!result) { this.clear(); return; }

    const ufp = this._fmtInt(result.ufp);
    const sumFi = this._fmtInt(result.sumFi);
    const vaf = this._fmtDec(result.vaf, 2);
    const afp = this._fmtDec(result.afp, 2);

    this._write(this.liveUFP, ufp, "ufp");
    this._write(this.liveSumFi, sumFi, "sumFi");
    this._write(this.liveVAF, vaf, "vaf");
    this._write(this.liveAFP, afp, "afp");

    // Summary card 
    if (this.sumUFP) { this.sumUFP.textContent = ufp; this._autoshrink(this.sumUFP, ufp, 30); }
    if (this.sumSumFi) { this.sumSumFi.textContent = sumFi; this._autoshrink(this.sumSumFi, sumFi, 30); }
    if (this.sumVAF) { this.sumVAF.textContent = vaf; this._autoshrink(this.sumVAF, vaf, 30); }
    if (this.sumAFP) { this.sumAFP.textContent = afp; this._autoshrink(this.sumAFP, afp, 42); }

    // shrink the livebar AFP if the value gets long, for mobile
    if (this.liveAFP) this._autoshrink(this.liveAFP, afp, 22);
  }

  clear() {
    ["0", "0", "0.65", "0.00"].forEach((v, i) => {
      const el = [this.liveUFP, this.liveSumFi, this.liveVAF, this.liveAFP][i];
      if (el) el.textContent = v;
    });
    if (this.sumUFP) this.sumUFP.textContent = "0";
    if (this.sumSumFi) this.sumSumFi.textContent = "0";
    if (this.sumVAF) this.sumVAF.textContent = "0.65";
    if (this.sumAFP) this.sumAFP.textContent = "0.00";
    this._prev = { ufp: null, sumFi: null, vaf: null, afp: null };
  }

  // Write text and flash the element if the value actually changed.
  _write(el, text, key) {
    if (!el) return;
    if (el.textContent !== text) {
      el.textContent = text;
      if (this._prev[key] !== null) {
        el.classList.remove("bump");
        // Force a reflow
        void el.offsetWidth;
        el.classList.add("bump");
        setTimeout(() => el.classList.remove("bump"), 260);
      }
    }
    this._prev[key] = text;
  }

  _fmtInt(n) { return String(Math.round(n)); }
  _fmtDec(n, p) { return Number(n).toFixed(p); }

  _autoshrink(el, text, baseSizePx) {
    if (!el) return;
    const len = String(text).length;
    let size = baseSizePx;
    // shrink once we exceed a comfortable char budget
    if (len > 6) size = baseSizePx * 0.90;
    if (len > 8) size = baseSizePx * 0.78;
    if (len > 10) size = baseSizePx * 0.66;
    if (len > 12) size = baseSizePx * 0.56;
    el.style.fontSize = size.toFixed(1) + "px";
  }
}
