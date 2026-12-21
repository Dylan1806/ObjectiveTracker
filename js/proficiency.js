(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const RANK = Object.freeze({ Ka: 1, Kb: 2, P1: 3, P2: 4, P3: 5 });
  const CLASS_ORDER = Object.freeze(["ICL", "BCL", "BCL/BC", "BC/BCL", "BC", "SCL"]);
  const CLASS_ROWS = Object.freeze({ BC: 3, BCL: 4, ICL: 5, SCL: 6 });

  function normalizeLevel(value) {
    if (value == null) return "";
    const raw = String(value).replace(/\u00a0/g, " ").trim();
    if (!raw) return "";
    const compact = raw.replace(/\s+/g, "").toUpperCase();
    if (compact === "NA" || compact === "N/A" || compact === "--" || compact === "—" || compact === "-") {
      return "NA";
    }
    if (compact === "KA") return "Ka";
    if (compact === "KB") return "Kb";
    if (compact === "P1") return "P1";
    if (compact === "P2") return "P2";
    if (compact === "P3") return "P3";
    return raw;
  }

  function rankOf(value) {
    const level = normalizeLevel(value);
    return RANK[level] || 0;
  }

  function isKnowledgeLevel(value) {
    const level = normalizeLevel(value);
    return level === "Ka" || level === "Kb";
  }

  function isPerformanceLevel(value) {
    const level = normalizeLevel(value);
    return level === "P1" || level === "P2" || level === "P3";
  }

  /**
   * Value-based completion. Fill color is ignored on purpose:
   * blank BC cells in the source workbook often have a static green fill.
   *
   * Returns: "na" | "met" | "partial" | "needed"
   */
  function evaluateCompletion(cellValue, requiredLevel) {
    const required = normalizeLevel(requiredLevel);
    const cell = normalizeLevel(cellValue);

    if (!required || required === "NA" || cell === "NA") {
      return "na";
    }

    if (!cell) {
      return "needed";
    }

    const cellRank = rankOf(cell);
    const requiredRank = rankOf(required);

    if (!requiredRank) {
      return cellRank ? "met" : "partial";
    }
    if (!cellRank) {
      return "partial";
    }
    if (cellRank >= requiredRank) {
      return "met";
    }
    return "partial";
  }

  function isStillNeeded(status) {
    return status === "needed" || status === "partial";
  }

  function higherRequired(a, b) {
    const left = normalizeLevel(a);
    const right = normalizeLevel(b);
    if (!left || left === "NA") return right || "NA";
    if (!right || right === "NA") return left;
    return rankOf(left) >= rankOf(right) ? left : right;
  }

  function combineDualStatus(statusA, statusB) {
    if (statusA === "na" && statusB === "na") return "na";
    if (isStillNeeded(statusA) || isStillNeeded(statusB)) {
      if (statusA === "partial" || statusB === "partial") return "partial";
      return "needed";
    }
    if (statusA === "met" || statusB === "met") return "met";
    return "na";
  }

  function classSortIndex(cls) {
    const idx = CLASS_ORDER.indexOf(String(cls || "").trim());
    return idx === -1 ? CLASS_ORDER.length : idx;
  }

  function displayId(objective) {
    const id = String(objective.id || "").trim();
    const abbr = String(objective.ploAbbr || "").trim();
    if (!id) return abbr;
    if (!abbr) return id;
    const upper = id.toUpperCase();
    if (upper.startsWith(abbr.toUpperCase() + " ") || upper.startsWith(abbr.toUpperCase())) {
      return id;
    }
    if (/^[A-Z]{2,3}\s/.test(id)) return id;
    return abbr + " " + id;
  }

  return {
    RANK,
    CLASS_ORDER,
    CLASS_ROWS,
    normalizeLevel,
    rankOf,
    isKnowledgeLevel,
    isPerformanceLevel,
    evaluateCompletion,
    isStillNeeded,
    higherRequired,
    combineDualStatus,
    classSortIndex,
    displayId,
  };
});
