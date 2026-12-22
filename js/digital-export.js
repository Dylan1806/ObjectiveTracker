// Exports the sheets built in this Objective Tracker page as one
// "digital week packet" (.json) for the digital trainer page. Reads the built grid only;
// never touches the workbook.
(function () {
  "use strict";
  const OT = window.OT;
  const FORMAT = "det250-digital-week-packet";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function priorValue(objective, cadet) {
    if (!cadet) return "";
    if (cadet.combined && cadet.sourceRows) {
      return cadet.sourceRows.map((r) => (r.scores && r.scores[objective.id]) || "").filter(Boolean).join(" / ");
    }
    return (cadet.scores && cadet.scores[objective.id]) || "";
  }

  // One exported sheet = exactly the grid the builder prints (hidden objectives and
  // omitted cadets already removed by buildSheetModel).
  function exportSheet(tracker, sheet, trainer) {
    const model = OT.buildSheetModel(tracker, sheet);
    const objectives = model.objectives.map((o) => ({
      id: String(o.id),
      label: o.shortDescription || o.description || String(o.id),
      isKnowledge: Boolean(o.isKnowledge),
    }));
    const cadets = model.grid.rows.map((row, i) => {
      const cadet = model.cadets[i];
      return {
        name: row.name,
        className: row.className || "",
        masterRow: cadet && cadet.row ? cadet.row : null,
        cells: row.cells.map((cell, j) => ({
          status: cell.status, // met (gray) | na (gray "--") | needed | partial (both open)
          prior: cell.status === "partial" ? priorValue(model.objectives[j], cadet) : "",
        })),
      };
    });
    return {
      id: sheet.id,
      trainer: (trainer || "").trim(),
      title: model.title,
      room: sheet.room || "",
      teamLead: sheet.teamLead || "",
      trackerPoc: sheet.trackerPoc || "",
      notes: model.notes || "",
      objectives,
      cadets,
      examples: model.grid.examples.map((ex) => ({ className: ex.className, targets: ex.cells.map((c) => c.text) })),
    };
  }

  function buildPacket(tracker, sheets, trainers, weekLabel) {
    return {
      format: FORMAT,
      version: 1,
      weekLabel: weekLabel || "",
      createdAt: new Date().toISOString(),
      sourceWorkbook: tracker ? tracker.filename : "",
      sourceModifiedAt: tracker ? tracker.modifiedAt || "" : "",
      sheets: sheets.map((s, i) => exportSheet(tracker, s, trainers[i])),
    };
  }

  function download(name, text) {
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function safeFile(s) { return String(s || "week").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "") || "week"; }

  let dialog;
  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.id = "digitalPacketDialog";
    dialog.style.cssText = "max-width:680px;width:92vw;border:1px solid #c9d1dc;border-radius:10px;padding:18px 20px;font:inherit";
    dialog.innerHTML = `
      <h2 style="margin-top:0">Export Digital Week Packet</h2>
      <p style="margin:.2em 0 .8em">Saves every sheet tab as one <b>.json</b> packet for the iPad trainer page. Each trainer picks their name there and gets the sheet you built for them. Nothing is uploaded.</p>
      <label style="display:block;margin-bottom:.6em">Week label <input id="dpWeek" type="text" placeholder="e.g. Week 3 · Tue LLAB" style="width:60%"></label>
      <table id="dpTable" style="width:100%;border-collapse:collapse;font-size:.95em"></table>
      <p id="dpMsg" style="color:#a33"></p>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
        <button type="button" class="btn" id="dpCancel">Cancel</button>
        <button type="button" class="btn primary" id="dpSave">Download packet (.json)</button>
      </div>`;
    document.body.appendChild(dialog);
    dialog.querySelector("#dpCancel").onclick = () => dialog.close();
    dialog.querySelector("#dpSave").onclick = save;
    return dialog;
  }

  function open() {
    const app = window.OTApp;
    if (!app || !app.state.tracker) { alert("Load the workbook (or demo data) and build your sheets first."); return; }
    app.syncSheetFromForm();
    const d = ensureDialog();
    const rows = app.state.sheets.map((s, i) => {
      const m = OT.buildSheetModel(app.state.tracker, s);
      const guess = s.trackerPoc || s.teamLead || "";
      return `<tr>
        <td style="padding:4px 6px;border-bottom:1px solid #e3e7ee">${esc(s.title)}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #e3e7ee">${m.cadets.length} cadets · ${m.objectives.length} obj.</td>
        <td style="padding:4px 6px;border-bottom:1px solid #e3e7ee"><input type="text" data-trainer="${i}" value="${esc(guess)}" placeholder="Trainer name" style="width:100%"></td>
      </tr>`;
    }).join("");
    d.querySelector("#dpTable").innerHTML = `<tr><th style="text-align:left;padding:4px 6px">Sheet tab</th><th style="text-align:left;padding:4px 6px">Printed grid</th><th style="text-align:left;padding:4px 6px">Trainer who gets this sheet</th></tr>` + rows;
    d.querySelector("#dpMsg").textContent = "";
    d.showModal();
  }

  function save() {
    const app = window.OTApp;
    const trainers = [...dialog.querySelectorAll("[data-trainer]")].map((el) => el.value.trim());
    const msg = dialog.querySelector("#dpMsg");
    if (trainers.some((t) => !t)) { msg.textContent = "Give every sheet a trainer name."; return; }
    const lower = trainers.map((t) => t.toLowerCase());
    if (new Set(lower).size !== lower.length) { msg.textContent = "Two sheets have the same trainer name. Make them different so each trainer gets one sheet."; return; }
    const week = dialog.querySelector("#dpWeek").value.trim();
    const packet = buildPacket(app.state.tracker, app.state.sheets, trainers, week);
    download(`Digital_Week_Packet_${safeFile(week)}.json`, JSON.stringify(packet, null, 2));
    dialog.close();
  }

  document.getElementById("digitalPacketBtn").addEventListener("click", open);
  document.getElementById("digitalPacketBtn2").addEventListener("click", open);
  window.OTDigitalExport = { buildPacket, exportSheet, FORMAT };
})();
