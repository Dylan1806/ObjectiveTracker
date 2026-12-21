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
