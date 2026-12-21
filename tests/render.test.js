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
    assert.match(html, /class="proficiency-bar"/);
    assert.match(html, /P1: Partially Proficient \(do\/participate\) · P2: Competent \(command, direct\) · P3: Highly Proficient \(coach\/mentor, supervise, instruct\)/);
    assert.doesNotMatch(html, /Ka: Remember · Kb: Understand/);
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
    assert.doesNotMatch(html, /Objective Proficiency Code Key/);
    assert.doesNotMatch(html, /Bloom's Remember/);
    assert.match(html, /Objective Notes/);
    const pages = html.split(/<section class="print-page split-page/);
    assert.equal(pages.length, 3);
    assert.doesNotMatch(pages[1], /proficiency-bar/);
    assert.match(pages[2], /class="proficiency-bar/);
    assert.match(pages[2], /P1: Partially Proficient \(do\/participate\)/);
    assert.doesNotMatch(html, /LOC 1\.1/);
    assert.doesNotMatch(html, /WF 4\.3/);
    assert.doesNotMatch(html, /SMO 5\.1/);
  });

  it("renders the bold proficiency bar on the compact page and the 2-page Cadet Grid page", () => {
    const cadets = tracker.cadets.filter((cadet) => cadet.name === "Cadet, Juliet J.");
    const compact = renderSheetHtml(buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3", "3.2.2"],
    }));
    const split = renderSheetHtml(buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "split",
      showExamples: true,
      cadets,
      objectiveIds: ["4.3", "3.2.2"],
    }));
    assert.match(compact, /class="print-page compact-page"[\s\S]*class="proficiency-bar"/);
    assert.equal((split.match(/class="proficiency-bar"/g) || []).length, 1);
    assert.match(split, /class="print-page split-page grid-page"[\s\S]*class="proficiency-bar"[\s\S]*class="cadet-grid/);
    assert.doesNotMatch(split.split('grid-page')[0], /proficiency-bar/);
  });

  it("prepends Ka/Kb on the compact proficiency bar when an active objective needs them", () => {
    const cadets = tracker.cadets.filter((cadet) => cadet.name === "Cadet, Whiskey W.");
    const model = buildSheetModel(tracker, {
      title: "Delta Flight Objective Tracker",
      layout: "compact",
      showExamples: true,
      cadets,
      objectiveIds: ["2.4.2", "3.2.2"],
    });
    const html = renderSheetHtml(model);
    assert.match(html, /Ka: Remember · Kb: Understand · P1: Partially Proficient \(do\/participate\)/);
  });

  it("marks the last cadet of each AS class with class-group-end before the next class", () => {
    const names = ["Cadet, Juliet J.", "Cadet, Lima L.", "Cadet, November N.", "Cadet, Romeo R.", "Cadet, Tango T."];
    const cadets = names.map((name) => tracker.cadets.find((cadet) => cadet.name === name));
    const model = buildSheetModel(tracker, {
      title: "Alpha Group 2 Objective Tracker",
      layout: "compact",
      showExamples: false,
      cadets,
      objectiveIds: ["3.2.2", "4.3"],
      sortMode: "class",
    });
    assert.deepEqual(model.cadets.map((cadet) => cadet.className), ["ICL", "BCL", "BCL", "BC", "BC"]);
    const html = renderSheetHtml(model);
    const cadetRowTags = [...html.matchAll(/<tr class="([^"]*)">\s*<td>(ICL|BCL|BC)<\/td>\s*<td class="name">(Cadet,[^<]+)<\/td>/g)]
      .map((match) => ({ classes: match[1], className: match[2], name: match[3] }));
    assert.equal(cadetRowTags.length, 5);
    assert.equal(cadetRowTags[0].classes.includes("class-group-end"), true);
    assert.equal(cadetRowTags[1].classes.includes("class-group-end"), false);
    assert.equal(cadetRowTags[2].classes.includes("class-group-end"), true);
    assert.equal(cadetRowTags[3].classes.includes("class-group-end"), false);
    assert.equal(cadetRowTags[4].classes.includes("class-group-end"), false);
    assert.equal((html.match(/class-group-end/g) || []).length, 2);
  });

  it("uses dense Objective Info styling for 7 or more active objectives", () => {
    const cadets = tracker.cadets.filter((cadet) => ["Cadet, Whiskey W.", "Cadet, Zulu Z."].includes(cadet.name));
    const objectiveIds = ["2.4.2", "3.2.2", "2.6.1.1", "2.6.1.2", "2.6.1.3", "2.6.1.4", "2.6.1.5", "2.6.1.6", "2.6.1.7", "2.6.1.8", "2.6.1.9"];
    const model = buildSheetModel(tracker, {
      title: "Delta Flight Objective Tracker",
      layout: "split",
      showExamples: true,
      cadets,
      objectiveIds,
    });
    assert.equal(model.objectives.length, 11);
    const html = renderSheetHtml(model);
    assert.match(html, /class="info-table dense denser"/);
    assert.equal((html.match(/class="print-page split-page/g) || []).length, 2);
    assert.doesNotMatch(html, /Objective Proficiency Code Key/);
    assert.equal((html.match(/<tr>/g) || []).filter((row) => row).length > 0, true);
    assert.equal(model.infoRows.length, 11);
  });
});
