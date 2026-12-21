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
      makeupInfoRows: [],
    }, false);
    assert.match(html, /colspan="3"/);
    assert.match(html, /Knowledge objective \(not P-rated\)/);
  });

  it("shows -- in unused P columns when P3 is absent", () => {
    const objective = tracker.objectives.find((item) => item.id === "4.3");
    const row = infoRowModel(objective);
    assert.equal(row.kind, "performance");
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
    const cadets = tracker.cadets.filter((cadet) => ["Cadet, India I.", "Cadet, Quebec Q."].includes(cadet.name));
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      mainObjectiveIds: ["4.3"],
      makeupObjectiveIds: ["3.2.2"],
    });
    const html = renderSheetHtml(model);
    assert.match(html, /Alpha Group 2 Objective Tracker/);
    assert.match(html, /Make Up Objectives/);
    assert.match(html, /Group Discussion/);
    assert.equal((html.match(/<table class="cadet-grid/g) || []).length, 1);
    assert.match(html, /box gray/);
    assert.match(html, /box open/);
    assert.match(html, /\[Example\]/);
  });
});
