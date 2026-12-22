// Exports and publishes the sheets built in this Objective Tracker page as one
// "digital week packet" (.json) for the digital trainer page. Reads the built grid only;
// never touches the workbook.
(function () {
  "use strict";
  const OT = window.OT;
  const FORMAT = "det250-digital-week-packet";
  const PACKET_VERSION = 2;
  const ADMIN_CODE_KEY = "det250-a5-admin-code";
  const DEFAULT_ENDPOINT = "https://script.google.com/macros/s/AKfycbysA8KmTYwYmaL7Z62519mvGc7e7L-kvTsyMH7GCU34tLazSEQFoz_Z_s1MH0-ys0tN0g/exec";

  function getEndpoint() {
    try {
      return new URLSearchParams(location.search).get("endpoint") || DEFAULT_ENDPOINT;
    } catch (e) {
      return DEFAULT_ENDPOINT;
    }
  }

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

  function normalizeTarget(level) {
    const norm = OT.normalizeLevel ? OT.normalizeLevel(level) : String(level || "").trim();
    return norm && norm !== "NA" ? norm : "";
  }

  // Required level for a cadet on an objective, matching sheet-model.js logic
  // (including combined classes like BCL/BC where the higher required level applies).
  function requiredLevelForCell(objective, cadet) {
    if (!objective || !cadet) return "";
    let raw = OT.requiredForCadet ? OT.requiredForCadet(objective, cadet) : "";
    if (!raw && cadet.className && String(cadet.className).includes("/")) {
      const parts = String(cadet.className).split("/").map((p) => p.trim()).filter(Boolean);
      raw = parts.reduce((best, cls) => {
        const lvl = (objective.required && objective.required[cls]) || "";
        return OT.higherRequired ? OT.higherRequired(best, lvl) : (best || lvl);
      }, "");
    }
    return normalizeTarget(raw);
  }

  // Exact text of one "Objective Proficiencies" tab row, copied verbatim (no trimming,
  // no fallbacks to the short label or general meanings). Empty cells stay "".
  function exactCell(v) { return typeof v === "string" ? v : (v == null ? "" : String(v)); }
  function proficiencyTabRow(tracker, o) {
    const rows = (tracker && tracker.proficiencyRows) || [];
    const row = rows.find((r) => String(r.id) === String(o.id));
    if (!row) return null;
    return {
      number: exactCell(row.id),
      description: exactCell(row.description),
      ka: exactCell(row.ka),
      kb: exactCell(row.kb),
      p1: exactCell(row.p1),
      p2: exactCell(row.p2),
      p3: exactCell(row.p3),
      requiredLevel: exactCell(row.requiredLevel),
      achievement: exactCell(row.achievement),
    };
  }

  // One exported sheet = exactly the grid the builder prints (hidden objectives and
  // omitted cadets already removed by buildSheetModel).
  function exportSheet(tracker, sheet, trainer) {
    const model = OT.buildSheetModel(tracker, sheet);
    const objectives = model.objectives.map((o) => ({
      id: String(o.id),
      label: o.shortDescription || o.description || String(o.id),
      description: o.description || o.shortDescription || "",
      isKnowledge: Boolean(o.isKnowledge),
      isRollup: Boolean(o.isRollup),
      required: {
        BC: normalizeTarget(o.required && o.required.BC),
        BCL: normalizeTarget(o.required && o.required.BCL),
        ICL: normalizeTarget(o.required && o.required.ICL),
        SCL: normalizeTarget(o.required && o.required.SCL),
      },
      levels: {
        Ka: o.ka || "",
        Kb: o.kb || "",
        P1: o.p1 || "",
        P2: o.p2 || "",
        P3: o.p3 || "",
      },
      achievement: o.achievement || "",
      // Verbatim "Objective Proficiencies" row for the trainer page's objective header detail.
      proficiencyTab: proficiencyTabRow(tracker, o),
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
          requiredLevel: cell.status === "needed" || cell.status === "partial"
            ? requiredLevelForCell(model.objectives[j], cadet)
            : "",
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
      version: PACKET_VERSION,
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

  function loadSavedCode() {
    try { return localStorage.getItem(ADMIN_CODE_KEY) || ""; } catch (e) { return ""; }
  }
  function saveCode(code) {
    try {
      if (code) localStorage.setItem(ADMIN_CODE_KEY, code);
      else localStorage.removeItem(ADMIN_CODE_KEY);
    } catch (e) { /* private mode */ }
  }

  async function publishPacketToDrive(packet, adminCode) {
    const res = await fetch(getEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "publishPacket",
        adminCode: adminCode,
        packet: packet,
      }),
    });
    if (!res.ok) throw new Error("Server answered " + res.status);
    const receipt = await res.json().catch(() => ({}));
    if (!receipt || receipt.ok === false) {
      throw new Error((receipt && receipt.error) || "Publish was rejected by the server.");
    }
    return receipt;
  }

  let dialog;
  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.id = "digitalPacketDialog";
    dialog.style.cssText = "max-width:700px;width:92vw;border:1px solid #c9d1dc;border-radius:10px;padding:18px 20px;font:inherit";
    dialog.innerHTML = `
      <h2 style="margin-top:0">Publish / Export Digital Week Packet</h2>
      <p style="margin:.2em 0 .8em">Publish once so every trainer iPad opening the <b>Digital Objective Sheet</b> loads this week's sheets automatically. You can also download a backup <b>.json</b> file.</p>
      <label style="display:block;margin-bottom:.6em">Week label <input id="dpWeek" type="text" placeholder="e.g. Week 3 · Tue LLAB" style="width:60%"></label>
      <table id="dpTable" style="width:100%;border-collapse:collapse;font-size:.95em"></table>
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e3e7ee;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <label style="font-size:.92em">A5 Admin Code <input id="dpCode" type="password" placeholder="Entered once, saved in this browser" style="width:230px"></label>
        <button type="button" class="btn" id="dpForgetCode" style="font-size:.82em;padding:4px 8px">Forget code</button>
      </div>
      <p style="font-size:.82em;color:#4b5870;margin:.35em 0 .5em">The code stays only in your browser's local storage. Publishing writes <code>Current_Week_Packet.json</code> to Drive so trainer iPads load it automatically.</p>
      <p id="dpMsg" style="color:#a33;min-height:1.3em;margin:.4em 0"></p>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px">
        <button type="button" class="btn" id="dpCancel">Cancel</button>
        <button type="button" class="btn" id="dpSave">Download backup (.json)</button>
        <button type="button" class="btn primary" id="dpPublish">Publish to Trainer Page</button>
      </div>`;
    document.body.appendChild(dialog);
    dialog.querySelector("#dpCancel").onclick = () => dialog.close();
    dialog.querySelector("#dpSave").onclick = save;
    dialog.querySelector("#dpPublish").onclick = publish;
    dialog.querySelector("#dpForgetCode").onclick = () => {
      saveCode("");
      dialog.querySelector("#dpCode").value = "";
      setMsg("Saved code cleared from this browser.", false);
    };
    return dialog;
  }

  function setMsg(text, isError) {
    const msg = dialog.querySelector("#dpMsg");
    msg.style.color = isError ? "#a33" : "#1f7a3a";
    msg.textContent = text;
  }

  function collectInputs() {
    const app = window.OTApp;
    const trainers = [...dialog.querySelectorAll("[data-trainer]")].map((el) => el.value.trim());
    if (trainers.some((t) => !t)) { setMsg("Give every sheet a trainer name.", true); return null; }
    const lower = trainers.map((t) => t.toLowerCase());
    if (new Set(lower).size !== lower.length) { setMsg("Two sheets have the same trainer name. Make them different so each trainer gets one sheet.", true); return null; }
    const week = dialog.querySelector("#dpWeek").value.trim();
    const packet = buildPacket(app.state.tracker, app.state.sheets, trainers, week);
    return { week, packet };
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
    d.querySelector("#dpCode").value = loadSavedCode();
    setMsg("", false);
    d.showModal();
  }

  function save() {
    const data = collectInputs();
    if (!data) return;
    download(`Digital_Week_Packet_${safeFile(data.week)}.json`, JSON.stringify(data.packet, null, 2));
    dialog.close();
  }

  async function publish() {
    const data = collectInputs();
    if (!data) return;
    const code = dialog.querySelector("#dpCode").value.trim();
    if (!code) { setMsg("Enter your A5 Admin Code to publish.", true); return; }
    const btn = dialog.querySelector("#dpPublish");
    btn.disabled = true;
    setMsg("Publishing week packet…", false);
    try {
      const receipt = await publishPacketToDrive(data.packet, code);
      saveCode(code);
      setMsg(`✓ Published "${data.week || "Current week"}" (${receipt.sheets || data.packet.sheets.length} trainer sheet(s)). Trainer iPads will load it automatically.`, false);
    } catch (err) {
      setMsg("Could not publish: " + (err.message || err), true);
    } finally {
      btn.disabled = false;
    }
  }

  document.getElementById("digitalPacketBtn").addEventListener("click", open);
  document.getElementById("digitalPacketBtn2").addEventListener("click", open);
  window.OTDigitalExport = { buildPacket, exportSheet, publishPacketToDrive, requiredLevelForCell, FORMAT, PACKET_VERSION };
})();
