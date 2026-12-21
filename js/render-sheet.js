(function (root, factory) {
  const proficiency = typeof module === "object" && module.exports
    ? require("./proficiency.js")
    : root.OT;
  const api = factory(proficiency);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function (P) {
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function subtitleHtml(model) {
    const parts = [model.subtitle || "Spring 2027 Objective Tracker"].concat(model.subtitleParts || []);
    return `<div class="sheet-subtitle">${esc(parts.filter(Boolean).join("  |  "))}</div>`;
  }

  function whatCell(row) {
    return `<div class="obj-id">${esc(row.what.idLabel)} (${esc(row.what.title)})</div>
      <div class="obj-desc">${esc(row.what.description)}</div>`;
  }

  function infoRowHtml(row) {
    if (row.kind === "knowledge" || row.kind === "rollup") {
      return `<tr>
        <td class="what">${whatCell(row)}</td>
        <td class="merged" colspan="3">${esc(row.merged)}</td>
      </tr>`;
    }
    return `<tr>
      <td class="what">${whatCell(row)}</td>
      <td>${esc(row.p1)}</td>
      <td>${esc(row.p2)}</td>
      <td>${esc(row.p3)}</td>
    </tr>`;
  }

  function infoTableHtml(model, compact) {
    const rowCount = (model.infoRows || []).length;
    const dense = rowCount >= 7;
    const denser = rowCount >= 10;
    const classes = ["info-table", compact ? "compact" : "", dense ? "dense" : "", denser ? "denser" : ""].filter(Boolean).join(" ");
    return `<table class="${classes}">
      <thead>
        <tr>
          <th>Objective (what it is)</th>
          <th>P1</th>
          <th>P2</th>
          <th>P3</th>
        </tr>
      </thead>
      <tbody>
        ${(model.infoRows || []).map(infoRowHtml).join("")}
      </tbody>
    </table>`;
  }

  function objectivesNeedKnowledge(objectives) {
    return (objectives || []).some((objective) => {
      const required = objective.required || {};
      return ["BC", "BCL", "ICL", "SCL"].some((cls) => {
        const level = P.normalizeLevel(required[cls] || "");
        return level === "Ka" || level === "Kb";
      });
    });
  }

  function proficiencyBarHtml(model) {
    const performance = "P1: Partially Proficient (do/participate) · P2: Competent (command, direct) · P3: Highly Proficient (coach/mentor, supervise, instruct)";
    const knowledge = objectivesNeedKnowledge(model.objectives);
    const text = knowledge
      ? "Ka: Remember · Kb: Understand · " + performance
      : performance;
    return `<p class="proficiency-bar${knowledge ? " knowledge" : ""}">${esc(text)}</p>`;
  }

  function cellClass(cell) {
    if (cell.status === "met" || cell.status === "na" || cell.status === "example") return "box gray";
    return "box open";
  }

  function gridHtml(grid, title, headerTone) {
    if (!grid || !grid.objectives.length) return "";
    const titleRow = grid.objectives.map((objective) => `<th>${esc(objective.shortDescription || objective.id)}</th>`).join("");
    const idRow = grid.objectives.map((objective) => `<th>${esc(P.displayId(objective))}</th>`).join("");
    const exampleRows = grid.examples.map((row) => `<tr class="example-row">
      <td>${esc(row.className)}</td>
      <td class="name">${esc(row.name)}</td>
      ${row.cells.map((cell) => `<td class="${cellClass(cell)}">${esc(cell.text)}</td>`).join("")}
    </tr>`).join("");
    const cadetRows = grid.rows.map((row, idx) => {
      const prev = grid.rows[idx - 1];
      const next = grid.rows[idx + 1];
      const classes = [];
      if (row.unmatched) classes.push("unmatched-row");
      if (prev && prev.className !== row.className) classes.push("class-group-start");
      if (next && next.className !== row.className) classes.push("class-group-end");
      return `<tr class="${classes.join(" ")}">
      <td>${esc(row.className)}</td>
      <td class="name">${esc(row.name)}${row.unmatched ? " †" : ""}</td>
      ${row.cells.map((cell) => `<td class="${cellClass(cell)}">${esc(cell.text)}</td>`).join("")}
    </tr>`;
    }).join("");

    return `<table class="cadet-grid ${headerTone || ""}">
      <thead>
        <tr>
          <th class="meta" colspan="2">${esc(title)}</th>
          ${titleRow}
        </tr>
        <tr>
          <th>AS-Lev.</th>
          <th>Name</th>
          ${idRow}
        </tr>
      </thead>
      <tbody>
        ${exampleRows}
        ${cadetRows}
      </tbody>
    </table>`;
  }

  function legendHtml(model) {
    const bits = [
      "Gray = already achieved.",
      "Blank = still needs to be completed/marked.",
      "-- = not applicable.",
    ];
    if (model.showExamples) bits.push("Example rows show the target level by AS level.");
    if (model.unmatchedFootnote) bits.push("† Name was not found on the loaded tracker and is shown as a blank flagged row.");
    const notes = String(model.notes || "").trim();
    const legendCore = bits.join(" ");
    if (notes && notes !== legendCore && !legendCore.includes(notes)) bits.push(notes);
    return `<p class="legend">${esc(bits.join(" "))}</p>`;
  }

  function compactPage(model) {
    return `<section class="print-page compact-page">
      <h1 class="sheet-title">${esc(model.title)}</h1>
      ${subtitleHtml(model)}
      ${proficiencyBarHtml(model)}
      ${infoTableHtml(model, true)}
      ${gridHtml(model.grid, "Objectives", "tone-gray")}
      ${legendHtml(model)}
    </section>`;
  }

  function splitPages(model) {
    const page1 = `<section class="print-page split-page">
      <h1 class="sheet-title">${esc(model.title)}: Objective Info</h1>
      ${subtitleHtml(model)}
      <h2 class="section-title">Objective Notes</h2>
      ${infoTableHtml(model, false)}
    </section>`;
    const page2 = `<section class="print-page split-page grid-page">
      <h1 class="sheet-title">${esc(model.title.replace(/: Objective Info$/, ""))}</h1>
      ${subtitleHtml(model)}
      ${proficiencyBarHtml(model)}
      ${gridHtml(model.grid, model.title.replace(/ Objective Tracker$/, "") + ": Objectives", "tone-blue")}
      ${legendHtml(model)}
    </section>`;
    return page1 + page2;
  }

  function renderSheetHtml(model) {
    if (model.allMet) {
      return `<section class="print-page empty-page"><p>${esc(model.emptyMessage)}</p></section>`;
    }
    if (!(model.selectedObjectives || model.objectives || []).length) {
      return `<section class="print-page empty-page"><p>Select at least one objective to preview this sheet.</p></section>`;
    }
    if (!(model.selectedCadets || []).length) {
      return `<section class="print-page empty-page"><p>Add at least one cadet to preview this sheet.</p></section>`;
    }
    if (!model.objectives.length || !model.cadets.length) {
      return `<section class="print-page empty-page"><p>${esc(model.emptyMessage || "All selected cadets have already met (or are N/A for) every selected objective — nothing to track.")}</p></section>`;
    }
    return model.layout === "compact" ? compactPage(model) : splitPages(model);
  }

  function renderSheetsHtml(models) {
    return models.map(renderSheetHtml).join("");
  }

  return {
    esc,
    infoRowHtml,
    infoTableHtml,
    proficiencyBarHtml,
    objectivesNeedKnowledge,
    renderSheetHtml,
    renderSheetsHtml,
    knowledgeMergedText: function (row) { return row.merged || ""; },
  };
});
