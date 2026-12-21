const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { parseWorkbook, parseWorkbookArrayBuffer, cadetStatus } = require("../js/parse-workbook.js");
const { evaluateCompletion } = require("../js/proficiency.js");
const { buildSyntheticWorkbook, workbookToBuffer, XLSX } = require("./helpers.js");
const { OBJECTIVES } = require("../js/demo-data.js");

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
