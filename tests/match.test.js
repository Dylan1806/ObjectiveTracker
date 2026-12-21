const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const M = require("../js/match-cadets.js");
const { buildDemoTracker } = require("../js/demo-data.js");

describe("pasted cadet name matching", () => {
  const tracker = buildDemoTracker();

  it("matches exact names", () => {
    const report = M.matchPastedNames(["Cadet, Alpha A."], [
      { name: "Cadet, Alpha A.", className: "BC" },
    ]);
    assert.equal(report.matched.length, 1);
    assert.equal(report.matched[0].kind, "exact");
  });

  it("matches trimmed case-insensitive names", () => {
    const report = M.matchPastedNames(["  cadet, india i.  "], tracker.cadets);
    assert.equal(report.results[0].kind, "case-insensitive");
    assert.equal(report.results[0].cadets[0].name, "Cadet, India I.");
  });

  it("detects dual-listed ** cadets when the pasted name has no stars", () => {
    const report = M.matchPastedNames(["Cadet, Yankee Y."], tracker.cadets);
    assert.equal(report.dualListed.length, 1);
    assert.equal(report.dualListed[0].cadets.length, 2);
    const resolvedAsk = M.resolveSelections(report, { dualMode: "ask" });
    assert.equal(resolvedAsk.pendingDual.length, 1);
    assert.equal(resolvedAsk.selected.length, 0);

    const both = M.resolveSelections(report, { dualMode: "both" });
    assert.equal(both.selected.length, 2);

    const combined = M.resolveSelections(report, { dualMode: "combine" });
    assert.equal(combined.selected.length, 1);
    assert.equal(combined.selected[0].className, "BCL/BC");
    assert.equal(combined.selected[0].name, "Cadet, Yankee Y.");

    const starredOnly = M.matchPastedNames(["Cadet, Yankee Y.**"], tracker.cadets);
    assert.equal(starredOnly.results[0].kind, "exact");
    assert.equal(starredOnly.results[0].cadets[0].name, "Cadet, Yankee Y.**");
  });

  it("keeps unmatched names available for flagged blank rows", () => {
    const names = M.parsePastedNames("Cadet, India I.\nCadet, Missing M.\n");
    const report = M.matchPastedNames(names, tracker.cadets);
    assert.equal(report.unmatched.length, 1);
    const resolved = M.resolveSelections(report, { includeUnmatched: true, dualMode: "both" });
    assert.equal(resolved.selected.some((cadet) => cadet.unmatched && cadet.name === "Cadet, Missing M."), true);
  });

  it("parses tab-separated Excel paste rows", () => {
    const names = M.parsePastedNames("Cadet, India I.\tAS300\nCadet, Kilo K.\tAS250");
    assert.deepEqual(names, ["Cadet, India I.", "Cadet, Kilo K."]);
  });
});
