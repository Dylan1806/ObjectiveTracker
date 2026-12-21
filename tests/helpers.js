const XLSX = require("xlsx");
const { OBJECTIVES } = require("../js/demo-data.js");

function colLetter(col1) {
  let n = col1;
  let name = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function buildSyntheticWorkbook(options) {
  const opts = options || {};
  const objectives = opts.objectives || OBJECTIVES;
  const cadets = opts.cadets || defaultCadets(objectives);
  const wb = XLSX.utils.book_new();

  const master = [];
  const bannerRow = new Array(7 + objectives.length).fill("");
  const tierRow = new Array(7 + objectives.length).fill("");
  const shortRow = new Array(7 + objectives.length).fill("");
  const headerRow = ["Flight", "Cadet Name", "AS Level", "Class", "Obj Req'd", "Obj Met", "% Met"];
  const classRows = {
    BC: ["", "", "", "BC", "", "", ""],
    BCL: ["", "", "", "BCL", "", "", ""],
    ICL: ["", "", "", "ICL", "", "", ""],
    SCL: ["", "", "", "SCL", "", "", ""],
  };

  objectives.forEach((objective, index) => {
    bannerRow[7 + index] = index === 0 || objectives[index - 1].ploLabel !== objective.ploLabel
      ? objective.ploLabel
      : "";
    tierRow[7 + index] = objective.tier || "Objective";
    shortRow[7 + index] = objective.shortDescription;
    headerRow.push(objective.id);
    classRows.BC.push(objective.required.BC);
    classRows.BCL.push(objective.required.BCL);
    classRows.ICL.push(objective.required.ICL);
    classRows.SCL.push(objective.required.SCL);
  });

  master.push(bannerRow);
  master.push(tierRow);
  master.push(classRows.BC);
  master.push(classRows.BCL);
  master.push(classRows.ICL);
  master.push(classRows.SCL);
  master.push(shortRow);
  master.push(headerRow);

  cadets.forEach((cadet) => {
    const row = [cadet.flight || "", cadet.name, cadet.asLevel || "", cadet.className || "", "", "", ""];
    objectives.forEach((objective) => {
      row.push(cadet.scores && cadet.scores[objective.id] != null ? cadet.scores[objective.id] : "");
    });
    master.push(row);
  });

  // Pre-formatted blank formula rows like 96-108
  for (let i = 0; i < 4; i += 1) {
    master.push(["", "", "", "", "", "", ""]);
  }

  const masterSheet = XLSX.utils.aoa_to_sheet(master);

  if (opts.formulaRollup) {
    const rollup = objectives.find((item) => item.isRollup) || objectives[0];
    const col = 8 + objectives.indexOf(rollup);
    const addr = colLetter(col) + "9";
    masterSheet[addr] = { t: "s", v: "P2", f: "MIN(H9:I9)" };
  }

  XLSX.utils.book_append_sheet(wb, masterSheet, "Master Sheet");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Notes"], ["Synthetic fixture only"]]), "Instructions");

  const prof = [["Objective Number", "Objective Description", "Ka", "Kb", "P1", "P2", "P3", "Required Level", "Achievement"]];
  objectives.forEach((objective) => {
    prof.push([
      objective.id,
      objective.description || objective.shortDescription,
      objective.ka || "",
      objective.kb || "",
      objective.p1 || "",
      objective.p2 || "",
      objective.p3 || "",
      objective.requiredLevel || "",
      objective.achievement || "",
    ]);
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(prof), "Objective Proficiencies");
  return wb;
}

function defaultCadets(objectives) {
  const blank = {};
  objectives.forEach((objective) => { blank[objective.id] = ""; });
  return [
    { flight: "Alpha", name: "Cadet, Alpha A.", asLevel: "AS100", className: "BC", scores: { ...blank, "1.1": "Ka", "3.2.2": "", "4.3": "NA" } },
    { flight: "Alpha", name: "Cadet, Bravo B.", asLevel: "AS200", className: "BCL", scores: { ...blank, "1.1": "Kb", "3.2.2": "P1", "4.3": "P1" } },
    { flight: "Alpha", name: "Cadet, Charlie C.", asLevel: "AS300", className: "ICL", scores: { ...blank, "1.1": "Kb", "3.2.2": "P3", "4.3": "P2" } },
    { flight: "Delta", name: "Cadet, Delta D.", asLevel: "AS250", className: "BC", scores: { ...blank, "3.2.2": "P1", "4.3": "" } },
    { flight: "Delta", name: "Cadet, Delta D.**", asLevel: "AS250", className: "BCL", scores: { ...blank, "3.2.2": "P2", "4.3": "P1" } },
    { flight: "Delta", name: "Cadet, Echo E.", asLevel: "AS400", className: "SCL", scores: { ...blank, "1.1": "Kb", "3.2.2": "P3", "4.3": "P2", "5.2": "P2" } },
  ];
}

function workbookToBuffer(wb) {
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

module.exports = {
  XLSX,
  buildSyntheticWorkbook,
  defaultCadets,
  workbookToBuffer,
  colLetter,
};
