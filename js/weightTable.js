// js/weightTable.js
// Standard function point weight table from texbook

export const FP_TYPES = Object.freeze({
  EI: "EI",   // External Input
  EO: "EO",   // External Output
  EQ: "EQ",   // External Inquiry
  ILF: "ILF",  // Internal Logical File
  EIF: "EIF",  // External Interface File
});

export const FP_TYPE_LABELS = Object.freeze({
  EI: "External Inputs (EI)",
  EO: "External Outputs (EO)",
  EQ: "External Inquiries (EQ)",
  ILF: "Internal Logical Files (ILF)",
  EIF: "External Interface Files (EIF)",
});

export const COMPLEXITY = Object.freeze({
  SIMPLE: "simple",
  AVERAGE: "average",
  COMPLEX: "complex",
});

// Standard weights 
export const STANDARD_WEIGHTS = Object.freeze({
  EI: { simple: 3, average: 4, complex: 6 },
  EO: { simple: 4, average: 5, complex: 7 },
  EQ: { simple: 3, average: 4, complex: 6 },
  ILF: { simple: 7, average: 10, complex: 15 },
  EIF: { simple: 5, average: 7, complex: 10 },
});

export class ComplexityWeightTable {
  constructor(weights = STANDARD_WEIGHTS) {
    this.weights = weights;
  }

  getWeight(type, complexity) {
    if (!this.weights[type]) {
      throw new Error(`Unknown function point type: ${type}`);
    }
    const w = this.weights[type][complexity];
    if (w === undefined) {
      throw new Error(`Unknown complexity level: ${complexity}`);
    }
    return w;
  }
}
