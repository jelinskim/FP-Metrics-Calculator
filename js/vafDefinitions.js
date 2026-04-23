// js/vafDefinitions.js
// The 14 Value Adjustment Factors from the standard function point method


export const VAF_DEFINITIONS = Object.freeze([
  {
    id: 1, name: "Data communications",
    description: "How many communication facilities aid in the transfer of information?"
  },
  {
    id: 2, name: "Distributed data processing",
    description: "How are distributed data and processing functions handled?"
  },
  {
    id: 3, name: "Performance",
    description: "Did the user require response time or throughput targets?"
  },
  {
    id: 4, name: "Heavily used configuration",
    description: "How heavily used is the hardware platform where the application will run?"
  },
  {
    id: 5, name: "Transaction rate",
    description: "How frequently are transactions executed?"
  },
  {
    id: 6, name: "Online data entry",
    description: "What percentage of information is entered online?"
  },
  {
    id: 7, name: "End-user efficiency",
    description: "Was the application designed for end-user efficiency?"
  },
  {
    id: 8, name: "Online update",
    description: "How many internal logical files are updated online?"
  },
  {
    id: 9, name: "Complex processing",
    description: "Does the application have extensive logical or mathematical processing?"
  },
  {
    id: 10, name: "Reusability",
    description: "Was the application developed to meet one or many users' needs?"
  },
  {
    id: 11, name: "Installation ease",
    description: "How difficult is conversion and installation?"
  },
  {
    id: 12, name: "Operational ease",
    description: "How effective and/or automated are start-up, back-up, and recovery procedures?"
  },
  {
    id: 13, name: "Multiple sites",
    description: "Was the application specifically designed for installation at multiple sites?"
  },
  {
    id: 14, name: "Facilitate change",
    description: "Was the application designed to facilitate change and ease of use by the user?"
  },
]);

export class ValueAdjustmentFactor {
  constructor({ id, name, description, rating = null }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.rating = rating;
  }

  setRating(r) {
    if (!Number.isInteger(r) || r < 0 || r > 5) {
      throw new Error(`VAF rating must be an integer 0..5, got: ${r}`);
    }
    this.rating = r;
  }

  isValid() {
    return Number.isInteger(this.rating) && this.rating >= 0 && this.rating <= 5;
  }

  toJSON() {
    return { id: this.id, name: this.name, description: this.description, rating: this.rating };
  }
}

export function createStandardVAFList() {
  return VAF_DEFINITIONS.map(def => new ValueAdjustmentFactor(def));
}
