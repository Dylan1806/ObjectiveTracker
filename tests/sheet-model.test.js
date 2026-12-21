const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { buildDemoTracker } = require("../js/demo-data.js");
const { buildSheetModel, ALL_MET_MESSAGE } = require("../js/sheet-model.js");
const { renderSheetHtml } = require("../js/render-sheet.js");

function cadetByName(tracker, name) {
  return tracker.cadets.find((cadet) => cadet.name === name);
}

describe("unified objective list and print filtering", () => {
  const tracker = buildDemoTracker();

  it("keeps selected objectives in one list and one Cadet Grid", () => {
    const cadets = [
      cadetByName(tracker, "Cadet, Juliet J."),
      cadetByName(tracker, "Cadet, Lima L."),
    ];
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["3.2.2", "4.3", "3.1.1"],
    });
    assert.deepEqual(model.objectives.map((item) => item.id), ["3.2.2", "4.3", "3.1.1"]);
    assert.equal(model.grid.objectives.length, 3);
    assert.equal(model.infoRows.length, 3);
    assert.equal(model.makeupGrid, undefined);
    assert.equal(model.mainGrid, undefined);

    const html = renderSheetHtml(model);
    assert.equal((html.match(/<table class="cadet-grid/g) || []).length, 1);
    assert.match(html, /<table class="info-table compact"/);
    assert.doesNotMatch(html, /Make Up Objectives/);
    assert.doesNotMatch(html, /Make-Up Cadets/);
    assert.match(html, /<th>3\.2\.2<\/th>/);
    assert.match(html, /<th>4\.3<\/th>/);
    assert.match(html, /<th>3\.1\.1<\/th>/);
    const gridHeader = html.match(/<th>3\.2\.2<\/th>[\s\S]*<th>4\.3<\/th>[\s\S]*<th>3\.1\.1<\/th>/);
    assert.ok(gridHeader, "selected objectives should print in selection order");
  });

  it("auto-drops objectives that every selected cadet has already met or is N/A for", () => {
    const cadets = [
      cadetByName(tracker, "Cadet, India I."),
      cadetByName(tracker, "Cadet, Quebec Q."),
    ];
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3", "3.2.2"],
    });

    assert.deepEqual(model.hiddenObjectives.map((item) => item.id), ["4.3"]);
    assert.deepEqual(model.objectives.map((item) => item.id), ["3.2.2"]);
    assert.deepEqual(model.infoRows.map((row) => row.what.idLabel), ["3.2.2"]);
    assert.deepEqual(model.grid.objectives.map((item) => item.id), ["3.2.2"]);
    assert.equal(model.filterNotes[0], "1 objective hidden (already met / N/A for all selected cadets)");

    const html = renderSheetHtml(model);
    assert.match(html, /3\.2\.2 \(Group Discussion\)/);
    assert.doesNotMatch(html, /4\.3 \(Wargaming\)/);
    assert.doesNotMatch(html, /<th>4\.3<\/th>/);
    assert.doesNotMatch(html, /objective hidden/);
  });

  it("auto-omits cadets who already met every selected objective", () => {
    const cadets = [
      cadetByName(tracker, "Cadet, India I."),
      cadetByName(tracker, "Cadet, Juliet J."),
    ];
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3"],
    });

    assert.deepEqual(model.omittedCadets.map((cadet) => cadet.name), ["Cadet, India I."]);
    assert.deepEqual(model.cadets.map((cadet) => cadet.name), ["Cadet, Juliet J."]);
    assert.equal(model.filterNotes.includes("1 cadet hidden (needs 0 selected objectives)"), true);

    const html = renderSheetHtml(model);
    assert.match(html, /Cadet, Juliet J\./);
    assert.doesNotMatch(html, /Cadet, India I\./);
    assert.doesNotMatch(html, /cadet hidden/);
  });

  it("auto-omits all-N/A cadets and unused [Example] class rows", () => {
    const lima = cadetByName(tracker, "Cadet, Lima L.");
    const sclNa = {
      name: "Cadet, Echo E.",
      className: "SCL",
      scores: { "3.2.2": "NA", "4.3": "NA" },
    };
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets: [lima, sclNa],
      objectiveIds: ["3.2.2", "4.3"],
    });

    assert.deepEqual(model.omittedCadets.map((cadet) => cadet.name), ["Cadet, Echo E."]);
    assert.deepEqual(model.cadets.map((cadet) => cadet.name), ["Cadet, Lima L."]);
    assert.deepEqual(model.grid.examples.map((row) => row.className), ["BCL"]);
    assert.equal(model.grid.examples.some((row) => row.className === "SCL"), false);

    const html = renderSheetHtml(model);
    assert.match(html, /Cadet, Lima L\./);
    assert.doesNotMatch(html, /Cadet, Echo E\./);
    assert.match(html, /BCL<\/td>\s*<td class="name">\[Example\]/);
    assert.doesNotMatch(html, /SCL<\/td>\s*<td class="name">\[Example\]/);
  });

  it("shows the all-met empty state when nothing remains to track", () => {
    const cadets = [
      cadetByName(tracker, "Cadet, India I."),
      cadetByName(tracker, "Cadet, Uniform U."),
    ];
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3", "3.2.1"],
    });

    assert.equal(model.allMet, true);
    assert.equal(model.objectives.length, 0);
    assert.equal(model.cadets.length, 0);
    assert.equal(model.emptyMessage, ALL_MET_MESSAGE);
    assert.equal(model.filterNotes[0], "2 objectives hidden (already met / N/A for all selected cadets)");
    assert.equal(model.filterNotes[1], "2 cadets hidden (need 0 selected objectives)");

    const html = renderSheetHtml(model);
    assert.match(html, /All selected cadets have already met \(or are N\/A for\) every selected objective — nothing to track\./);
    assert.doesNotMatch(html, /<table class="cadet-grid/);
    assert.doesNotMatch(html, /<table class="info-table/);
  });

  it("orders [Example] rows to match cadet CLASS_ORDER", () => {
    const cadets = [
      cadetByName(tracker, "Cadet, Lima L."),
      cadetByName(tracker, "Cadet, Juliet J."),
    ];
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["3.2.2", "4.3"],
    });
    assert.deepEqual(model.grid.examples.map((row) => row.className), ["ICL", "BCL"]);
    assert.deepEqual(model.cadets.map((cadet) => cadet.className), ["ICL", "BCL"]);

    const html = renderSheetHtml(model);
    const exampleOrder = html.match(/ICL<\/td>\s*<td class="name">\[Example\][\s\S]*BCL<\/td>\s*<td class="name">\[Example\]/);
    assert.ok(exampleOrder, "ICL example row should print before BCL");
  });
});
