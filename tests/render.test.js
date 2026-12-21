const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { buildDemoTracker } = require("../js/demo-data.js");
const { infoRowModel, buildSheetModel } = require("../js/sheet-model.js");
const { renderSheetHtml, infoTableHtml } = require("../js/render-sheet.js");

describe("objective info-table rendering", () => {
  const tracker = buildDemoTracker();

  it("merges P1-P3 for knowledge objectives", () => {
    const objective = tracker.objectives.find((item) => item.id === "2.4.2");
    const row = infoRowModel(objective);
    assert.equal(row.kind, "knowledge");
    assert.match(row.merged, /Knowledge objective \(not P-rated\)/);
    assert.match(row.merged, /Ka for BC and BCL/);
    assert.match(row.merged, /Kb for ICL/);
    const html = infoTableHtml({
      infoRows: [row],
    }, false);
    assert.match(html, /colspan="3"/);
    assert.match(html, /Knowledge objective \(not P-rated\)/);
    assert.equal(row.what.idLabel, "2.4.2");
    assert.match(html, /2\.4\.2 \(Dining In\/Out Prep\)/);
    assert.doesNotMatch(html, /DP 2\.4\.2/);
  });

  it("shows -- in unused P columns when P3 is absent", () => {
    const objective = tracker.objectives.find((item) => item.id === "4.3");
    const row = infoRowModel(objective);
    assert.equal(row.kind, "performance");
    assert.equal(row.what.idLabel, "4.3");
    assert.notEqual(row.what.idLabel, "WF 4.3");
    assert.ok(row.p1 && row.p1 !== "--");
    assert.ok(row.p2 && row.p2 !== "--");
    assert.equal(row.p3, "--");
  });

  it("notes that a Σ parent rolls up sub-objectives when it has no P text", () => {
    const objective = tracker.objectives.find((item) => item.id === "1.3");
    const row = infoRowModel(objective);
    assert.equal(row.kind, "rollup");
    assert.match(row.merged, /Roll-up objective/);
  });

  it("renders a compact sheet with gray achieved boxes and blank needed boxes", () => {
    const cadets = tracker.cadets.filter((cadet) => ["Cadet, Juliet J.", "Cadet, Lima L."].includes(cadet.name));
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3", "3.2.2"],
    });
    const html = renderSheetHtml(model);
    assert.match(html, /Alpha Group 2 Objective Tracker/);
    assert.match(html, /Spring 2027 Objective Tracker/);
    assert.match(html, /Group Discussion/);
    assert.equal((html.match(/<table class="cadet-grid/g) || []).length, 1);
    assert.doesNotMatch(html, /Make Up Objectives/);
    assert.doesNotMatch(html, /Make-Up Cadets/);
    assert.doesNotMatch(html, /Main objectives first, then make-up cadets/);
    assert.match(html, /box gray/);
    assert.match(html, /box open/);
    assert.match(html, /\[Example\]/);
    assert.match(html, /4\.3 \(Wargaming\)/);
    assert.match(html, /3\.2\.2 \(Group Discussion\)/);
    assert.match(html, /<th>4\.3<\/th>/);
    assert.match(html, /<th>3\.2\.2<\/th>/);
    assert.doesNotMatch(html, /WF 4\.3/);
    assert.doesNotMatch(html, /EC 3\.2\.2/);
    assert.doesNotMatch(html, /LOC 1\.1/);
  });

  it("prints exact S27 IDs on a 2-page split sheet", () => {
    const cadets = tracker.cadets.filter((cadet) => cadet.name === "Cadet, Juliet J.");
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "split",
      showExamples: true,
      cadets,
      objectiveIds: ["1.1", "4.3", "5.1"],
    });
    const html = renderSheetHtml(model);
    assert.match(html, /1\.1 \(Honor Code\)/);
    assert.match(html, /4\.3 \(Wargaming\)/);
    assert.match(html, /5\.1 \(National Security\)/);
    assert.match(html, /<th>1\.1<\/th>/);
    assert.match(html, /<th>4\.3<\/th>/);
    assert.match(html, /<th>5\.1<\/th>/);
    assert.equal((html.match(/<table class="cadet-grid/g) || []).length, 1);
    assert.doesNotMatch(html, /Make-Up Cadets/);
    assert.doesNotMatch(html, /Main objectives first, then make-up cadets/);
    assert.match(html, /Spring 2027 Objective Tracker/);
    assert.doesNotMatch(html, /LOC 1\.1/);
    assert.doesNotMatch(html, /WF 4\.3/);
    assert.doesNotMatch(html, /SMO 5\.1/);
  });
});
