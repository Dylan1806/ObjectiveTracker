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
  const PLO_ABBR = {
    "LEADER OF CHARACTER": "LOC",
    LOC: "LOC",
    "DISCIPLINED PROFESSIONAL": "DP",
    DP: "DP",
    "EFFECTIVE COMMUNICATOR": "EC",
    EC: "EC",
    WARFIGHTER: "WF",
    WF: "WF",
    "STRATEGIC-MINDED OFFICER": "SMO",
    "STRATEGIC MINDED OFFICER": "SMO",
    SMO: "SMO",
  };

  function cellValue(sheet, row1, col1) {
    const addr = encodeCell(row1, col1);
    const cell = sheet[addr];
    if (!cell) return "";
    if (cell.v == null || cell.v === "") {
      return cell.w != null ? String(cell.w) : "";
    }
    return cell.v;
  }

  function encodeCell(row1, col1) {
    return columnName(col1) + String(row1);
  }

  function columnName(col1) {
    let n = col1;
    let name = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      name = String.fromCharCode(65 + rem) + name;
      n = Math.floor((n - 1) / 26);
    }
    return name;
  }

  function sheetRange(sheet) {
    if (!sheet || !sheet["!ref"]) return { maxRow: 0, maxCol: 0 };
    const range = decodeRange(sheet["!ref"]);
    return { maxRow: range.e.r + 1, maxCol: range.e.c + 1 };
  }

  function decodeRange(ref) {
    const parts = String(ref).split(":");
    return { s: decodeCell(parts[0]), e: decodeCell(parts[1] || parts[0]) };
  }

  function decodeCell(addr) {
    const match = String(addr).match(/^([A-Z]+)(\d+)$/i);
    if (!match) return { r: 0, c: 0 };
    let col = 0;
    const letters = match[1].toUpperCase();
    for (let i = 0; i < letters.length; i += 1) {
      col = col * 26 + (letters.charCodeAt(i) - 64);
    }
    return { r: Number(match[2]) - 1, c: col - 1 };
  }

  function asText(value) {
    if (value == null) return "";
    if (value instanceof Date) return value.toISOString();
    return String(value).replace(/\u00a0/g, " ").trim();
  }

  function isS27ObjectiveId(value) {
    return /^\d+(?:\.\d+)+$/.test(asText(value));
  }

  function asObjectiveId(value, formatted) {
    const formattedText = asText(formatted);
    const rawText = asText(value);
    if (isS27ObjectiveId(formattedText)) return formattedText;
    if (isS27ObjectiveId(rawText)) return rawText;
    return formattedText || rawText;
  }

  function cellObjectiveId(sheet, row1, col1) {
    const addr = encodeCell(row1, col1);
    const cell = sheet[addr];
    if (!cell) return "";
    if (cell.v == null || cell.v === "") {
      return asObjectiveId("", cell.w);
    }
    return asObjectiveId(cell.v, cell.w);
  }

  function findSheet(workbook, names, fallbackIndex) {
    const available = workbook.SheetNames || [];
    for (const name of names) {
      const found = available.find((item) => item.trim().toLowerCase() === name.toLowerCase());
      if (found) return workbook.Sheets[found];
    }
    if (fallbackIndex != null && available[fallbackIndex]) {
      return workbook.Sheets[available[fallbackIndex]];
    }
    return null;
  }

  function parsePloBanner(text) {
    const raw = asText(text);
    if (!raw) return null;
    const upper = raw.toUpperCase();
    let number = "";
    const numMatch = upper.match(/PLO\s*(\d+)/);
    if (numMatch) number = numMatch[1];
    let abbr = "";
    const paren = raw.match(/\(([^)]+)\)/);
    if (paren) {
      abbr = PLO_ABBR[paren[1].trim().toUpperCase()] || paren[1].trim().toUpperCase();
    }
    if (!abbr) {
      for (const [key, value] of Object.entries(PLO_ABBR)) {
        if (upper.includes(key)) {
          abbr = value;
          break;
        }
      }
    }
    return {
      raw,
      number,
      abbr: abbr || "",
      label: raw,
    };
  }

  function forwardFill(values) {
    const out = values.slice();
    let last = "";
    for (let i = 0; i < out.length; i += 1) {
      if (asText(out[i])) last = out[i];
      else if (last) out[i] = last;
    }
    return out;
  }

  function parseMasterSheet(sheet) {
    if (!sheet) {
      throw new Error("Master Sheet was not found in the workbook.");
    }

    const { maxRow, maxCol } = sheetRange(sheet);
    const lastCol = Math.max(maxCol, 96);

    const banners = [];
    const tiers = [];
    for (let col = 1; col <= lastCol; col += 1) {
      banners[col] = cellValue(sheet, 1, col);
      tiers[col] = asText(cellValue(sheet, 2, col));
    }
    const filledBanners = forwardFill(banners);

    const classByRow = {};
    for (const [cls, row] of Object.entries(P.CLASS_ROWS)) {
      classByRow[cls] = row;
    }

    const objectives = [];
    for (let col = 8; col <= lastCol; col += 1) {
      const id = cellObjectiveId(sheet, 8, col);
      if (!id) {
        if (col > 8 && objectives.length) break;
        continue;
      }
      const plo = parsePloBanner(filledBanners[col]) || { raw: "", number: "", abbr: "", label: "" };
      const required = {};
      for (const [cls, row] of Object.entries(classByRow)) {
        required[cls] = P.normalizeLevel(cellValue(sheet, row, col)) || "";
      }
      objectives.push({
        id,
        col,
        shortDescription: asText(cellValue(sheet, 7, col)),
        tier: asText(tiers[col]),
        ploRaw: plo.raw,
        ploNumber: plo.number,
        ploAbbr: plo.abbr,
        ploLabel: plo.label,
        required,
        isRollup: /Σ|sigma|sum/i.test(asText(tiers[col])) || /Σ/.test(id),
      });
    }

    const cadets = [];
    let blankStreak = 0;
    for (let row = 9; row <= Math.max(maxRow, 9); row += 1) {
      const name = asText(cellValue(sheet, row, 2));
      if (!name) {
        blankStreak += 1;
        if (blankStreak >= 20 && cadets.length) break;
        continue;
      }
      blankStreak = 0;
      if (/^cadet name$/i.test(name) || /^example$/i.test(name)) continue;

      const scores = {};
      for (const objective of objectives) {
        scores[objective.id] = cellValue(sheet, row, objective.col);
      }

      cadets.push({
        row,
        flight: cleanFlightLabel(cellValue(sheet, row, 1)),
        name,
        asLevel: asText(cellValue(sheet, row, 3)),
        className: asText(cellValue(sheet, row, 4)).toUpperCase(),
        objRequired: cellValue(sheet, row, 5),
        objMet: cellValue(sheet, row, 6),
        pctMet: cellValue(sheet, row, 7),
        scores,
        dualListed: /\*\*\s*$/.test(name),
        baseName: name.replace(/\*\*\s*$/, "").trim(),
      });
    }

    return { objectives, cadets };
  }

  function parseProficiencySheet(sheet) {
    if (!sheet) return [];
    const { maxRow, maxCol } = sheetRange(sheet);
    let headerRow = 1;
    for (let row = 1; row <= Math.min(5, maxRow); row += 1) {
      const a = asText(cellValue(sheet, row, 1)).toLowerCase();
      if (a.includes("objective")) {
        headerRow = row;
        break;
      }
    }

    const headers = [];
    for (let col = 1; col <= Math.max(maxCol, 9); col += 1) {
      headers[col] = asText(cellValue(sheet, headerRow, col)).toLowerCase();
    }

    const colOf = (aliases, fallback) => {
      for (let col = 1; col < headers.length; col += 1) {
        if (aliases.some((alias) => headers[col] === alias || headers[col].includes(alias))) {
          return col;
        }
      }
      return fallback;
    };

    const cols = {
      id: colOf(["objective number", "objective"], 1),
      description: colOf(["objective description", "description"], 2),
      ka: colOf(["ka"], 3),
      kb: colOf(["kb"], 4),
      p1: colOf(["p1"], 5),
      p2: colOf(["p2"], 6),
      p3: colOf(["p3"], 7),
      required: colOf(["required level", "required"], 8),
      achievement: colOf(["achievement"], 9),
    };

    const rows = [];
    for (let row = headerRow + 1; row <= maxRow; row += 1) {
      const id = cellObjectiveId(sheet, row, cols.id);
      if (!id) continue;
      rows.push({
        id,
        description: asText(cellValue(sheet, row, cols.description)),
        ka: asText(cellValue(sheet, row, cols.ka)),
        kb: asText(cellValue(sheet, row, cols.kb)),
        p1: asText(cellValue(sheet, row, cols.p1)),
        p2: asText(cellValue(sheet, row, cols.p2)),
        p3: asText(cellValue(sheet, row, cols.p3)),
        requiredLevel: asText(cellValue(sheet, row, cols.required)),
        achievement: asText(cellValue(sheet, row, cols.achievement)),
      });
    }
    return rows;
  }

  function mergeObjectives(masterObjectives, proficiencyRows) {
    const byId = new Map();
    for (const row of proficiencyRows) {
      byId.set(row.id, row);
    }

    return masterObjectives.map((objective) => {
      const info = byId.get(objective.id) || {};
      const requiredValues = Object.values(objective.required || {}).map(P.normalizeLevel);
      const knowledgeOnly = requiredValues.some(P.isKnowledgeLevel)
        && !requiredValues.some(P.isPerformanceLevel);
      const hasPText = Boolean(info.p1 || info.p2 || info.p3);
      const isKnowledge = knowledgeOnly || (!hasPText && (info.ka || info.kb || knowledgeOnly));

      return {
        ...objective,
        description: info.description || objective.shortDescription || "",
        ka: info.ka || "",
        kb: info.kb || "",
        p1: info.p1 || "",
        p2: info.p2 || "",
        p3: info.p3 || "",
        requiredLevel: info.requiredLevel || "",
        achievement: info.achievement || "",
        isKnowledge: Boolean(isKnowledge && !hasPText),
        isRollup: Boolean(objective.isRollup),
      };
    });
  }

  function parseWorkbook(workbook, meta) {
    if (!workbook || !workbook.SheetNames) {
      throw new Error("The selected file is not a readable Excel workbook.");
    }
    const master = findSheet(workbook, ["Master Sheet", "Master"], 0);
    const proficiencies = findSheet(workbook, ["Objective Proficiencies", "Proficiencies"], 2);
    const parsedMaster = parseMasterSheet(master);
    const proficiencyRows = parseProficiencySheet(proficiencies);
    const objectives = mergeObjectives(parsedMaster.objectives, proficiencyRows);

    if (!objectives.length) {
      throw new Error("No objective IDs were found on Master Sheet row 8 (H8 onward).");
    }
    if (!parsedMaster.cadets.length) {
      throw new Error("No cadet rows were found on Master Sheet starting at row 9.");
    }

    return {
      filename: (meta && meta.filename) || "workbook.xlsx",
      modifiedAt: (meta && meta.modifiedAt) || null,
      source: (meta && meta.source) || "file",
      objectives,
      cadets: parsedMaster.cadets,
      proficiencyRows,
      flights: listFlights(parsedMaster.cadets).map((flight) => flight.label),
      classes: unique(parsedMaster.cadets.map((c) => c.className).filter(Boolean)),
    };
  }

  function parseWorkbookArrayBuffer(buffer, meta, XLSXlib) {
    const lib = XLSXlib || (typeof XLSX !== "undefined" ? XLSX : null);
    if (!lib) throw new Error("SheetJS is not loaded.");
    const workbook = lib.read(buffer, {
      type: "array",
      cellDates: true,
      cellNF: false,
      cellStyles: false,
    });
    return parseWorkbook(workbook, meta);
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function cleanFlightLabel(value) {
    return asText(value).replace(/\s+/g, " ");
  }

  function flightKey(value) {
    return cleanFlightLabel(value).toLowerCase();
  }

  function listFlights(cadets) {
    const groups = new Map();
    for (const cadet of cadets || []) {
      const label = cleanFlightLabel(cadet && cadet.flight);
      if (!label) continue;
      const key = label.toLowerCase();
      if (!groups.has(key)) groups.set(key, { key, label, count: 0 });
      groups.get(key).count += 1;
    }
    return Array.from(groups.values()).sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
  }

  function cadetsInFlight(cadets, flight) {
    const key = flightKey(flight);
    if (!key) return [];
    const seen = new Set();
    const matched = [];
    for (const cadet of cadets || []) {
      if (flightKey(cadet.flight) !== key) continue;
      const id = String(cadet.name || "") + "\0" + String(cadet.className || "");
      if (seen.has(id)) continue;
      seen.add(id);
      matched.push(cadet);
    }
    return matched;
  }

  function cadetStatus(cadet, objective) {
    const required = (objective.required && objective.required[cadet.className]) || "";
    return P.evaluateCompletion(cadet.scores ? cadet.scores[objective.id] : "", required);
  }

  return {
    parseWorkbook,
    parseWorkbookArrayBuffer,
    parseMasterSheet,
    parseProficiencySheet,
    mergeObjectives,
    cadetStatus,
    columnName,
    cellValue,
    cellObjectiveId,
    isS27ObjectiveId,
    cleanFlightLabel,
    flightKey,
    listFlights,
    cadetsInFlight,
  };
});
