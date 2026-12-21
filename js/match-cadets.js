(function (root, factory) {
  const proficiency = typeof module === "object" && module.exports
    ? require("./proficiency.js")
    : root.OT;
  const api = factory(proficiency);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function (P) {
  function normalizeName(value) {
    return String(value || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function comparableName(value) {
    return normalizeName(value).replace(/\*\*\s*$/, "").toLowerCase();
  }

  function parsePastedNames(text) {
    const lines = String(text || "").split(/\r?\n/);
    const names = [];
    for (const line of lines) {
      if (!line.trim()) continue;
      const cells = line.split("\t").map((cell) => cell.trim()).filter(Boolean);
      if (!cells.length) continue;
      let candidate = cells[0];
      if (/^(cadet name|name|as-?lev\.?|as level|class)$/i.test(candidate) && cells[1]) {
        candidate = cells[1];
      }
      if (/^(cadet name|name|as-?lev\.?|as level|class|flight)$/i.test(candidate)) continue;
      names.push(normalizeName(candidate));
    }
    return names;
  }

  function indexCadets(cadets) {
    const exact = new Map();
    const insensitive = new Map();
    const byBase = new Map();

    for (const cadet of cadets) {
      const exactKey = normalizeName(cadet.name);
      exact.set(exactKey, cadet);

      const looseKey = exactKey.toLowerCase();
      if (!insensitive.has(looseKey)) insensitive.set(looseKey, []);
      insensitive.get(looseKey).push(cadet);

      const baseKey = comparableName(cadet.name);
      if (!byBase.has(baseKey)) byBase.set(baseKey, []);
      byBase.get(baseKey).push(cadet);
    }

    return { exact, insensitive, byBase };
  }

  function dualPairFor(pasted, index) {
    const exactKey = normalizeName(pasted);
    if (/\*\*\s*$/.test(exactKey)) return null;
    const baseMatches = index.byBase.get(comparableName(exactKey)) || [];
    const starred = baseMatches.filter((c) => c.dualListed);
    const plain = baseMatches.filter((c) => !c.dualListed);
    if (starred.length && plain.length) return baseMatches;
    return null;
  }

  function matchOneName(pasted, index) {
    const exactKey = normalizeName(pasted);
    const dual = dualPairFor(pasted, index);
    if (dual) {
      return { kind: "dual-listed", cadets: dual };
    }
    if (index.exact.has(exactKey)) {
      return { kind: "exact", cadets: [index.exact.get(exactKey)] };
    }

    const loose = index.insensitive.get(exactKey.toLowerCase()) || [];
    if (loose.length === 1) {
      return { kind: "case-insensitive", cadets: loose };
    }
    if (loose.length > 1) {
      return { kind: "ambiguous", cadets: loose };
    }

    const baseMatches = index.byBase.get(comparableName(exactKey)) || [];
    if (baseMatches.length === 1) {
      return { kind: "case-insensitive", cadets: baseMatches };
    }
    if (baseMatches.length > 1) {
      return { kind: "ambiguous", cadets: baseMatches };
    }
    return { kind: "unmatched", cadets: [] };
  }

  function matchPastedNames(pastedNames, cadets) {
    const index = indexCadets(cadets);
    const results = [];
    for (const name of pastedNames) {
      const match = matchOneName(name, index);
      results.push({
        pasted: name,
        kind: match.kind,
        cadets: match.cadets,
      });
    }
    return {
      results,
      matched: results.filter((r) => r.kind === "exact" || r.kind === "case-insensitive"),
      dualListed: results.filter((r) => r.kind === "dual-listed"),
      unmatched: results.filter((r) => r.kind === "unmatched"),
      ambiguous: results.filter((r) => r.kind === "ambiguous"),
    };
  }

  function combineDualCadets(plain, starred) {
    const scores = {};
    const ids = new Set([
      ...Object.keys(plain.scores || {}),
      ...Object.keys(starred.scores || {}),
    ]);
    for (const id of ids) {
      const a = plain.scores ? plain.scores[id] : "";
      const b = starred.scores ? starred.scores[id] : "";
      const rankA = P.rankOf(a);
      const rankB = P.rankOf(b);
      if (P.normalizeLevel(a) === "NA" && P.normalizeLevel(b) === "NA") scores[id] = "NA";
      else if (rankA || rankB) scores[id] = rankA >= rankB ? a : b;
      else scores[id] = a || b || "";
    }

    return {
      row: plain.row,
      flight: plain.flight || starred.flight,
      name: plain.baseName || plain.name,
      asLevel: starred.asLevel || plain.asLevel,
      className: "BCL/BC",
      scores,
      dualListed: true,
      combined: true,
      sourceRows: [plain, starred],
      baseName: plain.baseName || plain.name,
    };
  }

  function resolveSelections(matchReport, options) {
    const includeUnmatched = Boolean(options && options.includeUnmatched);
    const dualMode = (options && options.dualMode) || "ask";
    const selected = [];
    const pendingDual = [];

    for (const result of matchReport.results) {
      if (result.kind === "exact" || result.kind === "case-insensitive") {
        selected.push(result.cadets[0]);
      } else if (result.kind === "dual-listed") {
        const plain = result.cadets.find((c) => !c.dualListed) || result.cadets[0];
        const starred = result.cadets.find((c) => c.dualListed) || result.cadets[1];
        if (dualMode === "combine") {
          selected.push(combineDualCadets(plain, starred));
        } else if (dualMode === "both") {
          selected.push(plain, starred);
        } else {
          pendingDual.push({ pasted: result.pasted, plain, starred });
        }
      } else if (result.kind === "unmatched" && includeUnmatched) {
        selected.push({
          name: result.pasted,
          className: "",
          asLevel: "",
          flight: "",
          scores: {},
          unmatched: true,
          baseName: result.pasted,
        });
      }
    }

    return { selected, pendingDual };
  }

  function sortCadets(cadets, mode, pastedOrder) {
    const list = cadets.slice();
    if (mode === "alpha") {
      list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
      return list;
    }
    if (mode === "pasted") {
      const order = new Map((pastedOrder || []).map((name, idx) => [comparableName(name), idx]));
      list.sort((a, b) => {
        const ai = order.has(comparableName(a.name)) ? order.get(comparableName(a.name)) : 9999;
        const bi = order.has(comparableName(b.name)) ? order.get(comparableName(b.name)) : 9999;
        return ai - bi;
      });
      return list;
    }
    list.sort((a, b) => {
      const classDiff = P.classSortIndex(a.className) - P.classSortIndex(b.className);
      if (classDiff) return classDiff;
      return String(a.name).localeCompare(String(b.name));
    });
    return list;
  }

  return {
    normalizeName,
    comparableName,
    parsePastedNames,
    matchPastedNames,
    matchOneName,
    combineDualCadets,
    resolveSelections,
    sortCadets,
    indexCadets,
  };
});
