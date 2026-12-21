const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { parseWorkbook, parseWorkbookArrayBuffer, cadetStatus, mergeObjectives } = require("../js/parse-workbook.js");
const { evaluateCompletion, displayId } = require("../js/proficiency.js");
const { buildSyntheticWorkbook, workbookToBuffer, XLSX } = require("./helpers.js");
const { OBJECTIVES, buildDemoTracker } = require("../js/demo-data.js");

describe("S27 workbook parsing", () => {
  it("parses Master Sheet and Objective Proficiencies from a synthetic 89-objective workbook", () => {
    const wb = buildSyntheticWorkbook();
    const tracker = parseWorkbook(wb, { filename: "synthetic.xlsx" });
    assert.equal(tracker.objectives.length, 89);
    assert.equal(tracker.objectives[0].id, "1.1");
    assert.equal(tracker.objectives[tracker.objectives.length - 1].id, "5.14");
    assert.equal(tracker.cadets.length, 6);
    assert.equal(tracker.cadets[0].name, "Cadet, Alpha A.");
    assert.ok(tracker.objectives.find((item) => item.id === "2.4.2").isKnowledge);
    assert.ok(tracker.objectives.find((item) => item.id === "4.3").p1);
    assert.equal(tracker.objectives.find((item) => item.id === "4.3").ploAbbr, "WF");
    assert.equal(tracker.proficiencyRows.length, 89);
    for (const id of ["1.1", "1.2", "1.3.1", "2.4.2", "2.6.1.1", "3.2.2", "4.3", "5.1"]) {
      const objective = tracker.objectives.find((item) => item.id === id);
      assert.ok(objective, "missing S27 objective " + id);
      assert.equal(objective.id, id);
      assert.equal(displayId(objective), id);
      assert.doesNotMatch(displayId(objective), /^(LOC|DP|EC|WF|SMO)\s/);
    }
    assert.ok(tracker.objectives.every((item) => /^\d+(?:\.\d+)+$/.test(item.id)));
    assert.ok(tracker.proficiencyRows.every((row) => /^\d+(?:\.\d+)+$/.test(row.id)));
  });

  it("keeps demo-data objective IDs as exact S27 numbers", () => {
    const tracker = buildDemoTracker();
    assert.equal(OBJECTIVES[0].id, "1.1");
    assert.ok(OBJECTIVES.every((item) => /^\d+(?:\.\d+)+$/.test(item.id)));
    assert.ok(tracker.objectives.every((item) => displayId(item) === item.id));
    assert.equal(displayId(tracker.objectives.find((item) => item.id === "1.1")), "1.1");
    assert.equal(displayId(tracker.objectives.find((item) => item.id === "4.3")), "4.3");
    assert.equal(displayId(tracker.objectives.find((item) => item.id === "5.1")), "5.1");
  });

  it("matches Objective Proficiencies to Master Sheet by exact S27 objective number", () => {
    const master = [
      { id: "1.1", shortDescription: "Honor Code", required: { BC: "Ka" }, ploAbbr: "LOC" },
      { id: "2.5.2", shortDescription: "Planning", required: { BC: "P1" }, ploAbbr: "DP" },
      { id: "3.3.1", shortDescription: "Listening", required: { BC: "P1" }, ploAbbr: "EC" },
      { id: "4.3", shortDescription: "Wargaming", required: { BC: "NA" }, ploAbbr: "WF" },
      { id: "5.1", shortDescription: "National Security", required: { BC: "Ka" }, ploAbbr: "SMO" },
    ];
    const merged = mergeObjectives(master, [
      { id: "1.1", description: "Recall the Cadet Honor Code.", ka: "State the Honor Code." },
      { id: "LOC 1.1", description: "Should not match the S27 1.1 row." },
      { id: "2.5.2", description: "Plan competing duties.", p1: "Plans with help." },
      { id: "DP 2.5.2", description: "Should not match the S27 2.5.2 row." },
      { id: "3.3.1", description: "Listen actively.", p1: "Restates with help." },
      { id: "4.3", description: "Play the wargame.", p1: "Participates in the wargame." },
      { id: "WF 4.3", description: "Should not match the S27 4.3 row." },
      { id: "5.1", description: "Summarize national security priorities.", ka: "List priorities." },
    ]);
    assert.equal(merged.find((item) => item.id === "1.1").description, "Recall the Cadet Honor Code.");
    assert.equal(merged.find((item) => item.id === "2.5.2").description, "Plan competing duties.");
    assert.equal(merged.find((item) => item.id === "3.3.1").description, "Listen actively.");
    assert.equal(merged.find((item) => item.id === "4.3").description, "Play the wargame.");
    assert.equal(merged.find((item) => item.id === "5.1").description, "Summarize national security priorities.");
    assert.equal(merged.find((item) => item.id === "4.3").p1, "Participates in the wargame.");
  });

  it("reads exact S27 IDs from Master Sheet row 8 and Objective Proficiencies", () => {
    const wb = XLSX.utils.book_new();
    const master = [
      ["", "", "", "", "", "", "", "PLO 1 · LEADER OF CHARACTER (LOC)", "PLO 2 · DISCIPLINED PROFESSIONAL (DP)", "PLO 4 · WARFIGHTER (WF)", "PLO 5 · STRATEGIC-MINDED OFFICER (SMO)"],
      ["", "", "", "", "", "", "", "Objective", "Subobj", "Objective", "Objective"],
      ["", "", "", "BC", "", "", "", "Ka", "P1", "NA", "Ka"],
      ["", "", "", "BCL", "", "", "", "Ka", "P1", "P1", "Kb"],
      ["", "", "", "ICL", "", "", "", "Kb", "P2", "P2", "Kb"],
      ["", "", "", "SCL", "", "", "", "Kb", "P3", "P2", "P1"],
      ["", "", "", "", "", "", "", "Honor Code", "Planning", "Wargaming", "National Security"],
      ["Flight", "Cadet Name", "AS Level", "Class", "Obj Req'd", "Obj Met", "% Met", "1.1", "2.5.2", "4.3", "5.1"],
      ["Alpha", "Cadet, Alpha A.", "AS100", "BC", "", "", "", "Ka", "P1", "NA", ""],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(master), "Master Sheet");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Notes"]]), "Instructions");
    const prof = [
      ["Objective Number", "Objective Description", "Ka", "Kb", "P1", "P2", "P3", "Required Level", "Achievement"],
      ["1.1", "Recall the Cadet Honor Code.", "State the Honor Code.", "", "", "", "", "", ""],
      ["2.5.2", "Plan competing duties.", "", "", "Plans with help.", "", "", "", ""],
      ["3.3.1", "Listen actively.", "", "", "Restates with help.", "", "", "", ""],
      ["4.3", "Play the wargame.", "", "", "Participates in the wargame.", "Can teach wargaming.", "", "", ""],
      ["5.1", "Summarize national security priorities.", "List priorities.", "", "", "", "", "", ""],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(prof), "Objective Proficiencies");

    const tracker = parseWorkbook(wb, { filename: "s27-ids.xlsx" });
    assert.deepEqual(tracker.objectives.map((item) => item.id), ["1.1", "2.5.2", "4.3", "5.1"]);
    assert.deepEqual(tracker.proficiencyRows.map((row) => row.id), ["1.1", "2.5.2", "3.3.1", "4.3", "5.1"]);
    assert.equal(tracker.objectives.find((item) => item.id === "1.1").description, "Recall the Cadet Honor Code.");
    assert.equal(tracker.objectives.find((item) => item.id === "2.5.2").p1, "Plans with help.");
    assert.equal(tracker.objectives.find((item) => item.id === "4.3").p1, "Participates in the wargame.");
    assert.equal(tracker.objectives.find((item) => item.id === "5.1").ka, "List priorities.");
    assert.equal(tracker.cadets[0].scores["1.1"], "Ka");
    assert.equal(tracker.cadets[0].scores["4.3"], "NA");
    assert.equal(tracker.objectives.find((item) => item.id === "1.1").ploAbbr, "LOC");
    assert.equal(tracker.objectives.find((item) => item.id === "2.5.2").ploAbbr, "DP");
    assert.equal(tracker.objectives.find((item) => item.id === "4.3").ploAbbr, "WF");
    assert.equal(tracker.objectives.find((item) => item.id === "5.1").ploAbbr, "SMO");
    for (const objective of tracker.objectives) {
      assert.equal(displayId(objective), objective.id);
    }
  });

  it("preserves dotted S27 IDs such as 1.10 when Excel stores them as numbers", () => {
    const wb = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([
      ["", "", "", "", "", "", "", "PLO 1 · LEADER OF CHARACTER (LOC)"],
      ["", "", "", "", "", "", "", "Objective"],
      ["", "", "", "BC", "", "", "", "Ka"],
      ["", "", "", "BCL", "", "", "", "Ka"],
      ["", "", "", "ICL", "", "", "", "Kb"],
      ["", "", "", "SCL", "", "", "", "Kb"],
      ["", "", "", "", "", "", "", "Airmanship Reflection"],
      ["Flight", "Cadet Name", "AS Level", "Class", "Obj Req'd", "Obj Met", "% Met", 1.1],
      ["Alpha", "Cadet, Alpha A.", "AS100", "BC", "", "", "", "Ka"],
    ]);
    sheet.H8 = { t: "n", v: 1.1, w: "1.10", z: "0.00" };
    XLSX.utils.book_append_sheet(wb, sheet, "Master Sheet");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Notes"]]), "Instructions");
    const prof = XLSX.utils.aoa_to_sheet([
      ["Objective Number", "Objective Description", "Ka", "Kb", "P1", "P2", "P3", "Required Level", "Achievement"],
      [1.1, "Reflect on airmanship lessons.", "", "Writes a short reflection.", "", "", "", "", ""],
    ]);
    prof.A2 = { t: "n", v: 1.1, w: "1.10", z: "0.00" };
    XLSX.utils.book_append_sheet(wb, prof, "Objective Proficiencies");

    const tracker = parseWorkbook(wb, { filename: "numeric-id.xlsx" });
    assert.equal(tracker.objectives[0].id, "1.10");
    assert.equal(tracker.proficiencyRows[0].id, "1.10");
    assert.equal(tracker.objectives[0].description, "Reflect on airmanship lessons.");
    assert.equal(displayId(tracker.objectives[0]), "1.10");
  });

  it("skips blank cadet rows and reads cached formula values", () => {
    const wb = buildSyntheticWorkbook({ formulaRollup: true });
    const tracker = parseWorkbook(wb, { filename: "synthetic.xlsx" });
    assert.equal(tracker.cadets.length, 6);
    const rollup = tracker.objectives.find((item) => item.isRollup);
    assert.equal(tracker.cadets[0].scores[rollup.id], "P2");
  });

  it("evaluates completion from values versus required level, not fill color", () => {
    const wb = buildSyntheticWorkbook();
    const buffer = workbookToBuffer(wb);
    const tracker = parseWorkbookArrayBuffer(buffer, { filename: "synthetic.xlsx" }, XLSX);
    const alpha = tracker.cadets.find((cadet) => cadet.name === "Cadet, Alpha A.");
    const discussion = tracker.objectives.find((item) => item.id === "3.2.2");
    const wargaming = tracker.objectives.find((item) => item.id === "4.3");

    assert.equal(alpha.scores["3.2.2"], "");
    assert.equal(cadetStatus(alpha, discussion), "needed");
    assert.equal(evaluateCompletion(alpha.scores["3.2.2"], discussion.required.BC), "needed");
    assert.equal(cadetStatus(alpha, wargaming), "na");

    const bravo = tracker.cadets.find((cadet) => cadet.name === "Cadet, Bravo B.");
    assert.equal(cadetStatus(bravo, discussion), "partial");
    const charlie = tracker.cadets.find((cadet) => cadet.name === "Cadet, Charlie C.");
    assert.equal(cadetStatus(charlie, discussion), "met");
  });

  it("does not treat a blank cell as complete even when the fixture paints it green", async () => {
    const { spawnSync } = require("node:child_process");
    const fs = require("node:fs");
    const os = require("node:os");
    const path = require("node:path");
    const tmp = path.join(os.tmpdir(), "s27-green-fill-fixture.xlsx");
    const result = spawnSync("python3", ["tests/make_green_fill_fixture.py", tmp], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const buffer = fs.readFileSync(tmp);
    const tracker = parseWorkbookArrayBuffer(buffer, { filename: "green.xlsx" }, XLSX);
    const cadet = tracker.cadets[0];
    const objective = tracker.objectives[0];
    assert.equal(cadet.scores[objective.id], "");
    assert.equal(cadetStatus(cadet, objective), "needed");
    fs.unlinkSync(tmp);
  });
});
