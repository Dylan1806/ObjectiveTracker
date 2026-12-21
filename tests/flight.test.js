const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { parseWorkbook, listFlights, cadetsInFlight } = require("../js/parse-workbook.js");
const { buildSyntheticWorkbook } = require("./helpers.js");
const { buildDemoTracker } = require("../js/demo-data.js");

describe("Master Sheet flight quick-select", () => {
  it("extracts unique sorted flights from column A and ignores blanks", () => {
    const flights = listFlights([
      { flight: " Delta ", name: "Cadet, Delta D." },
      { flight: "alpha", name: "Cadet, Alpha A." },
      { flight: "Alpha", name: "Cadet, Bravo B." },
      { flight: "", name: "Cadet, Blank B." },
      { flight: "  ", name: "Cadet, Space S." },
      { flight: "Charlie", name: "Cadet, Charlie C." },
      { flight: "Bravo", name: "Cadet, Bravo Flight." },
    ]);
    assert.deepEqual(flights.map((flight) => flight.label), ["alpha", "Bravo", "Charlie", "Delta"]);
    assert.equal(flights.find((flight) => flight.label === "alpha").count, 2);
    assert.deepEqual(listFlights([
      { flight: "", name: "Cadet, Blank B." },
      { flight: "   ", name: "Cadet, Space S." },
    ]), []);
  });

  it("reads unique flights from a parsed Master Sheet and returns none when column A is blank", () => {
    const populated = parseWorkbook(buildSyntheticWorkbook(), { filename: "flights.xlsx" });
    assert.deepEqual(listFlights(populated.cadets).map((flight) => flight.label), ["Alpha", "Delta"]);
    assert.deepEqual(populated.flights, ["Alpha", "Delta"]);

    const blankCadets = populated.cadets.map((cadet) => ({ ...cadet, flight: "" }));
    const blankWorkbook = buildSyntheticWorkbook({ cadets: blankCadets });
    const blank = parseWorkbook(blankWorkbook, { filename: "blank-flights.xlsx" });
    assert.ok(blank.cadets.every((cadet) => cadet.flight === ""));
    assert.deepEqual(listFlights(blank.cadets), []);
    assert.deepEqual(blank.flights, []);
  });

  it("compiles every cadet in a chosen flight with a case-insensitive trimmed match and no duplicates", () => {
    const tracker = buildDemoTracker();
    assert.deepEqual(listFlights(tracker.cadets).map((flight) => flight.label), ["Alpha", "Bravo", "Charlie", "Delta"]);

    const alpha = cadetsInFlight(tracker.cadets, "  ALPHA ");
    assert.ok(alpha.length > 1);
    assert.ok(alpha.every((cadet) => cadet.flight === "Alpha"));
    assert.equal(new Set(alpha.map((cadet) => cadet.name + "|" + cadet.className)).size, alpha.length);
    assert.ok(alpha.some((cadet) => cadet.name === "Cadet, Papa P."));
    assert.ok(alpha.some((cadet) => cadet.name === "Cadet, Papa P.**"));

    const again = cadetsInFlight(alpha.concat(alpha), "Alpha");
    assert.equal(again.length, alpha.length);

    const charlie = cadetsInFlight(tracker.cadets, "charlie");
    assert.deepEqual(charlie.map((cadet) => cadet.name).sort(), ["Cadet, November N.", "Cadet, Oscar O."]);
  });
});
