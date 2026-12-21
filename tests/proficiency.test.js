const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const P = require("../js/proficiency.js");

describe("proficiency rank and completion", () => {
  it("orders Ka < Kb < P1 < P2 < P3", () => {
    assert.ok(P.rankOf("Ka") < P.rankOf("Kb"));
    assert.ok(P.rankOf("Kb") < P.rankOf("P1"));
    assert.ok(P.rankOf("P1") < P.rankOf("P2"));
    assert.ok(P.rankOf("P2") < P.rankOf("P3"));
  });

  it("treats NA required or NA cell as not applicable", () => {
    assert.equal(P.evaluateCompletion("", "NA"), "na");
    assert.equal(P.evaluateCompletion("P1", "NA"), "na");
    assert.equal(P.evaluateCompletion("NA", "P1"), "na");
    assert.equal(P.evaluateCompletion("", ""), "na");
  });

  it("marks a blank required cell as needed, never complete", () => {
    assert.equal(P.evaluateCompletion("", "P1"), "needed");
    assert.equal(P.evaluateCompletion("   ", "Ka"), "needed");
  });

  it("marks rank >= required as met and rank < required as partial", () => {
    assert.equal(P.evaluateCompletion("P1", "P1"), "met");
    assert.equal(P.evaluateCompletion("P2", "P1"), "met");
    assert.equal(P.evaluateCompletion("Kb", "P1"), "partial");
    assert.equal(P.evaluateCompletion("Ka", "Kb"), "partial");
    assert.equal(P.evaluateCompletion("P3", "P3"), "met");
  });
});

describe("S27 objective ID display", () => {
  it("returns the exact Master Sheet ID without a PLO prefix", () => {
    assert.equal(P.displayId({ id: "1.1", ploAbbr: "LOC" }), "1.1");
    assert.equal(P.displayId({ id: "1.2", ploAbbr: "LOC" }), "1.2");
    assert.equal(P.displayId({ id: "1.3.1", ploAbbr: "LOC" }), "1.3.1");
    assert.equal(P.displayId({ id: "2.5.2", ploAbbr: "DP" }), "2.5.2");
    assert.equal(P.displayId({ id: "3.3.1", ploAbbr: "EC" }), "3.3.1");
    assert.equal(P.displayId({ id: "4.3", ploAbbr: "WF" }), "4.3");
    assert.equal(P.displayId({ id: "5.1", ploAbbr: "SMO" }), "5.1");
    assert.notEqual(P.displayId({ id: "1.1", ploAbbr: "LOC" }), "LOC 1.1");
    assert.notEqual(P.displayId({ id: "2.5.2", ploAbbr: "DP" }), "DP 2.5.2");
    assert.notEqual(P.displayId({ id: "3.3.1", ploAbbr: "EC" }), "EC 3.3.1");
    assert.notEqual(P.displayId({ id: "4.3", ploAbbr: "WF" }), "WF 4.3");
    assert.notEqual(P.displayId({ id: "5.1", ploAbbr: "SMO" }), "SMO 5.1");
  });
});
