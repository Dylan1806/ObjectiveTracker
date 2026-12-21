(function () {
  const OT = window.OT;
  const DEFAULT_SHAREPOINT = "https://iowastate.sharepoint.com/:x:/s/Detachment250-POCChat/cQrOxRQAlJHWQpQmiXSDfhs8EgUDfXAzHrX1E12SM2xGzrJs2Q?download=1";
  const SETTINGS_KEY = "det250-ot-settings";

  const state = {
    tracker: null,
    sheets: [blankSheet("POC Sheet 1")],
    activeSheetId: null,
    printAll: false,
    pendingDual: [],
    lastMatch: null,
    pastedOrder: [],
  };
  state.activeSheetId = state.sheets[0].id;

  const els = {
    statusPill: document.getElementById("statusPill"),
    sharePointDownload: document.getElementById("sharePointDownload"),
    pickFileBtn: document.getElementById("pickFileBtn"),
    linkCloudBtn: document.getElementById("linkCloudBtn"),
    refreshCloudBtn: document.getElementById("refreshCloudBtn"),
    demoBtn: document.getElementById("demoBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("fileInput"),
    fsHint: document.getElementById("fsHint"),
    sheetTabs: document.getElementById("sheetTabs"),
    addSheetBtn: document.getElementById("addSheetBtn"),
    dupSheetBtn: document.getElementById("dupSheetBtn"),
    removeSheetBtn: document.getElementById("removeSheetBtn"),
    printAllBtn: document.getElementById("printAllBtn"),
    printCurrentBtn: document.getElementById("printCurrentBtn"),
    pasteNames: document.getElementById("pasteNames"),
    applyPasteBtn: document.getElementById("applyPasteBtn"),
    includeUnmatched: document.getElementById("includeUnmatched"),
    matchDiagnostics: document.getElementById("matchDiagnostics"),
    dualPanel: document.getElementById("dualPanel"),
    cadetSearch: document.getElementById("cadetSearch"),
    classPills: document.getElementById("classPills"),
    flightPills: document.getElementById("flightPills"),
    cadetPicker: document.getElementById("cadetPicker"),
    selectedCadets: document.getElementById("selectedCadets"),
    sortMode: document.getElementById("sortMode"),
    onlyNeeding: document.getElementById("onlyNeeding"),
    objectiveSearch: document.getElementById("objectiveSearch"),
    objectivePicker: document.getElementById("objectivePicker"),
    selectedObjectives: document.getElementById("selectedObjectives"),
    sheetTitle: document.getElementById("sheetTitle"),
    sheetRoom: document.getElementById("sheetRoom"),
    sheetLead: document.getElementById("sheetLead"),
    sheetPoc: document.getElementById("sheetPoc"),
    sheetNotes: document.getElementById("sheetNotes"),
    layoutMode: document.getElementById("layoutMode"),
    showExamples: document.getElementById("showExamples"),
    makeupCadets: document.getElementById("makeupCadets"),
    previewStage: document.getElementById("previewStage"),
    printRoot: document.getElementById("printRoot"),
    settingsDialog: document.getElementById("settingsDialog"),
    sharePointUrl: document.getElementById("sharePointUrl"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  };

  function blankSheet(title) {
    return {
      id: "sheet-" + Math.random().toString(36).slice(2, 9),
      title: title || "Objective Tracker",
      room: "",
      teamLead: "",
      trackerPoc: "",
      notes: "",
      layout: "auto",
      showExamples: true,
      sortMode: "class",
      onlyNeeding: false,
      cadets: [],
      makeupCadets: [],
      mainObjectiveIds: [],
      makeupObjectiveIds: [],
      pastedOrder: [],
    };
  }

  function activeSheet() {
    return state.sheets.find((sheet) => sheet.id === state.activeSheetId) || state.sheets[0];
  }

  function loadSettings() {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    } catch (err) {
      return {};
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function applySharePointUrl() {
    const settings = loadSettings();
    const url = settings.sharePointUrl || DEFAULT_SHAREPOINT;
    els.sharePointDownload.href = url;
    els.sharePointUrl.value = url;
  }

  function setStatus(text, kind) {
    els.statusPill.textContent = text;
    els.statusPill.dataset.state = kind || "empty";
  }

  function formatWhen(iso) {
    if (!iso) return "unknown time";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "unknown time";
    return date.toLocaleString();
  }

  function updateStatusFromTracker() {
    if (!state.tracker) {
      setStatus("No workbook loaded", "empty");
      return;
    }
    const t = state.tracker;
    setStatus(
      t.filename + " · modified " + formatWhen(t.modifiedAt) + " · " + t.cadets.length + " cadets · " + t.objectives.length + " objectives",
      "ready"
    );
  }

  async function loadTrackerFromBuffer(buffer, meta) {
    const tracker = OT.parseWorkbookArrayBuffer(buffer, meta, window.XLSX);
    state.tracker = tracker;
    updateStatusFromTracker();
    renderAll();
  }

  async function loadFile(file) {
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) {
      setStatus("Please choose an .xlsx workbook.", "error");
      return;
    }
    try {
      const payload = await OT.readFile(file);
      await loadTrackerFromBuffer(payload.buffer, payload);
    } catch (err) {
      setStatus(err.message || "Could not read that workbook.", "error");
    }
  }

  function loadDemo() {
    state.tracker = OT.buildDemoTracker();
    updateStatusFromTracker();
    const presets = OT.demoPresets();
    state.sheets = [
      sheetFromPreset("Alpha Group 2", presets.alpha),
      sheetFromPreset("Delta Flight", presets.delta),
    ];
    state.activeSheetId = state.sheets[0].id;
    renderAll();
  }

  function sheetFromPreset(fallbackTitle, preset) {
    const sheet = blankSheet(preset.title || fallbackTitle);
    sheet.title = preset.title;
    sheet.room = preset.room || "";
    sheet.teamLead = preset.teamLead || "";
    sheet.trackerPoc = preset.trackerPoc || "";
    sheet.notes = preset.notes || "";
    sheet.layout = preset.layout || "auto";
    sheet.mainObjectiveIds = preset.mainObjectiveIds.slice();
    sheet.makeupObjectiveIds = preset.makeupObjectiveIds.slice();
    sheet.pastedOrder = preset.cadetNames.slice();
    const resolved = OT.resolveSelections(
      OT.matchPastedNames(preset.cadetNames, state.tracker.cadets),
      { dualMode: "combine", includeUnmatched: false }
    );
    sheet.cadets = resolved.selected;
    if (preset.makeupCadetNames) {
      sheet.makeupCadets = OT.resolveSelections(
        OT.matchPastedNames(preset.makeupCadetNames, state.tracker.cadets),
        { dualMode: "both", includeUnmatched: false }
      ).selected;
    }
    return sheet;
  }

  function syncFormFromSheet() {
    const sheet = activeSheet();
    els.sheetTitle.value = sheet.title;
    els.sheetRoom.value = sheet.room;
    els.sheetLead.value = sheet.teamLead;
    els.sheetPoc.value = sheet.trackerPoc;
    els.sheetNotes.value = sheet.notes;
    els.layoutMode.value = sheet.layout;
    els.showExamples.checked = sheet.showExamples !== false;
    els.sortMode.value = sheet.sortMode || "class";
    els.onlyNeeding.checked = Boolean(sheet.onlyNeeding);
    els.makeupCadets.value = (sheet.makeupCadetText || "");
  }

  function syncSheetFromForm() {
    const sheet = activeSheet();
    sheet.title = els.sheetTitle.value.trim() || "Objective Tracker";
    sheet.room = els.sheetRoom.value.trim();
    sheet.teamLead = els.sheetLead.value.trim();
    sheet.trackerPoc = els.sheetPoc.value.trim();
    sheet.notes = els.sheetNotes.value.trim();
    sheet.layout = els.layoutMode.value;
    sheet.showExamples = els.showExamples.checked;
    sheet.sortMode = els.sortMode.value;
    sheet.onlyNeeding = els.onlyNeeding.checked;
    sheet.makeupCadetText = els.makeupCadets.value;
    if (state.tracker && sheet.makeupCadetText.trim()) {
      const names = OT.parsePastedNames(sheet.makeupCadetText);
      sheet.makeupCadets = OT.resolveSelections(
        OT.matchPastedNames(names, state.tracker.cadets),
        { dualMode: "both", includeUnmatched: els.includeUnmatched.checked }
      ).selected;
    } else {
      sheet.makeupCadets = [];
    }
  }

  function renderTabs() {
    els.sheetTabs.innerHTML = state.sheets.map((sheet) => (
      `<button type="button" class="sheet-tab ${sheet.id === state.activeSheetId ? "active" : ""}" data-sheet="${sheet.id}">${OT.esc(sheet.title)}</button>`
    )).join("");
  }

  function renderCadetPicker() {
    if (!state.tracker) {
      els.cadetPicker.innerHTML = "<div>Load a workbook or try demo data.</div>";
      els.classPills.innerHTML = "";
      els.flightPills.innerHTML = "";
      return;
    }
    const query = els.cadetSearch.value.trim().toLowerCase();
    const selectedNames = new Set(activeSheet().cadets.map((c) => c.name));
    els.classPills.innerHTML = ["BC", "BCL", "ICL", "SCL"].map((cls) => (
      `<button type="button" class="pill" data-class="${cls}">Add all ${cls}</button>`
    )).join("");
    els.flightPills.innerHTML = (state.tracker.flights || []).map((flight) => (
      `<button type="button" class="pill" data-flight="${OT.esc(flight)}">Add ${OT.esc(flight)}</button>`
    )).join("");

    els.cadetPicker.innerHTML = state.tracker.cadets
      .filter((cadet) => !query || cadet.name.toLowerCase().includes(query) || cadet.className.toLowerCase().includes(query))
      .map((cadet) => `<div class="pick-item">
        <span>${OT.esc(cadet.name)} · ${OT.esc(cadet.className)}${cadet.flight ? " · " + OT.esc(cadet.flight) : ""}</span>
        <button type="button" class="btn small" data-add-cadet="${OT.esc(cadet.name)}" ${selectedNames.has(cadet.name) ? "disabled" : ""}>Add</button>
      </div>`).join("");
  }

  function renderSelectedCadets() {
    const sheet = activeSheet();
    if (!sheet.cadets.length) {
      els.selectedCadets.innerHTML = "No cadets selected yet.";
      return;
    }
    els.selectedCadets.innerHTML = sheet.cadets.map((cadet, idx) => (
      `<div class="selected-item">
        <span>${OT.esc(cadet.className || "?")} · ${OT.esc(cadet.name)}${cadet.unmatched ? " (unmatched)" : ""}${cadet.combined ? " (combined BCL/BC)" : ""}</span>
        <button type="button" class="btn small" data-remove-cadet="${idx}">Remove</button>
      </div>`
    )).join("");
  }

  function renderObjectivePicker() {
    if (!state.tracker) {
      els.objectivePicker.innerHTML = "<div>Load a workbook or try demo data.</div>";
      return;
    }
    const query = els.objectiveSearch.value.trim().toLowerCase();
    const filtered = state.tracker.objectives.filter((objective) => {
      const hay = [objective.id, objective.shortDescription, objective.description, objective.ploAbbr, objective.ploLabel].join(" ").toLowerCase();
      return !query || hay.includes(query);
    });
    if (!filtered.length) {
      els.objectivePicker.innerHTML = "<div>No matching objectives.</div>";
      return;
    }
    let lastPlo = null;
    const parts = [];
    for (const objective of filtered) {
      const ploKey = objective.ploLabel || objective.ploAbbr || "";
      if (ploKey && ploKey !== lastPlo) {
        parts.push(`<div class="plo-group">${OT.esc(objective.ploLabel || objective.ploAbbr)}</div>`);
        lastPlo = ploKey;
      }
      parts.push(`<div class="pick-item">
        <span>${OT.esc(OT.displayId(objective))} · ${OT.esc(objective.shortDescription || "")}${objective.isRollup ? '<span class="badge">Σ</span>' : ""}</span>
        <span>
          <button type="button" class="btn small" data-add-main="${OT.esc(objective.id)}">Main</button>
          <button type="button" class="btn small" data-add-makeup="${OT.esc(objective.id)}">Make-Up</button>
        </span>
      </div>`);
    }
    els.objectivePicker.innerHTML = parts.join("");
  }

  function renderSelectedObjectives() {
    const sheet = activeSheet();
    const rows = [];
    for (const id of sheet.mainObjectiveIds) rows.push({ id, kind: "Main" });
    for (const id of sheet.makeupObjectiveIds) rows.push({ id, kind: "Make-Up" });
    if (!rows.length) {
      els.selectedObjectives.innerHTML = "No objectives selected yet.";
      return;
    }
    els.selectedObjectives.innerHTML = rows.map((row) => {
      const objective = state.tracker ? OT.objectiveById(state.tracker, row.id) : { id: row.id };
      return `<div class="selected-item">
        <span>${row.kind}: ${OT.esc(objective ? OT.displayId(objective) : row.id)} ${objective && objective.shortDescription ? "· " + OT.esc(objective.shortDescription) : ""}</span>
        <button type="button" class="btn small" data-remove-objective="${OT.esc(row.id)}" data-kind="${row.kind}">Remove</button>
      </div>`;
    }).join("");
  }

  function renderPreview() {
    if (!state.tracker) {
      els.previewStage.innerHTML = "<p>Load the workbook or try demo data to see the print preview.</p>";
      return;
    }
    syncSheetFromForm();
    const models = state.sheets.map((sheet) => OT.buildSheetModel(state.tracker, sheet));
    const current = OT.buildSheetModel(state.tracker, activeSheet());
    els.previewStage.innerHTML = OT.renderSheetHtml(current);
    els.printRoot.innerHTML = OT.renderSheetsHtml(state.printAll ? models : [current]);
  }

  function renderAll() {
    renderTabs();
    syncFormFromSheet();
    renderCadetPicker();
    renderSelectedCadets();
    renderObjectivePicker();
    renderSelectedObjectives();
    renderPreview();
  }

  function addCadets(cadets) {
    const sheet = activeSheet();
    for (const cadet of cadets) {
      if (!sheet.cadets.some((item) => item.name === cadet.name && item.className === cadet.className)) {
        sheet.cadets.push(cadet);
      }
    }
    renderAll();
  }

  function applyPaste() {
    if (!state.tracker) {
      els.matchDiagnostics.textContent = "Load a workbook first.";
      return;
    }
    const names = OT.parsePastedNames(els.pasteNames.value);
    state.pastedOrder = names;
    activeSheet().pastedOrder = names;
    const report = OT.matchPastedNames(names, state.tracker.cadets);
    state.lastMatch = report;
    const resolved = OT.resolveSelections(report, {
      dualMode: "ask",
      includeUnmatched: els.includeUnmatched.checked,
    });
    activeSheet().cadets = [];
    addCadets(resolved.selected);
    state.pendingDual = resolved.pendingDual;
    const bits = [
      "Exact/case matches: " + report.matched.length,
      "Dual-listed **: " + report.dualListed.length,
      "Unmatched: " + report.unmatched.length,
    ];
    if (report.unmatched.length) {
      bits.push("Unmatched names: " + report.unmatched.map((item) => item.pasted).join("; "));
    }
    els.matchDiagnostics.textContent = bits.join(" · ");
    renderDualPanel();
  }

  function renderDualPanel() {
    if (!state.pendingDual.length) {
      els.dualPanel.classList.add("hidden");
      els.dualPanel.innerHTML = "";
      return;
    }
    els.dualPanel.classList.remove("hidden");
    els.dualPanel.innerHTML = "<strong>Dual-listed ** cadets found.</strong> Keep both rows or combine into one BCL/BC row."
      + state.pendingDual.map((item, idx) => (
        `<div class="selected-item">
          <span>${OT.esc(item.pasted)} → ${OT.esc(item.plain.name)} (${OT.esc(item.plain.className)}) and ${OT.esc(item.starred.name)} (${OT.esc(item.starred.className)})</span>
          <span>
            <button type="button" class="btn small" data-dual-both="${idx}">Keep both</button>
            <button type="button" class="btn small" data-dual-combine="${idx}">Combine BCL/BC</button>
          </span>
        </div>`
      )).join("");
  }

  function resolveDual(index, mode) {
    const item = state.pendingDual[index];
    if (!item) return;
    if (mode === "combine") addCadets([OT.combineDualCadets(item.plain, item.starred)]);
    else addCadets([item.plain, item.starred]);
    state.pendingDual.splice(index, 1);
    renderDualPanel();
    renderAll();
  }

  async function linkCloudFile() {
    try {
      const handle = await OT.pickWorkbookHandle();
      const payload = await OT.readHandle(handle);
      await loadTrackerFromBuffer(payload.buffer, payload);
      els.refreshCloudBtn.disabled = false;
    } catch (err) {
      if (err && err.name === "AbortError") return;
      setStatus(err.message || "Could not link that file.", "error");
    }
  }

  async function refreshCloudFile() {
    try {
      const handle = await OT.loadHandle();
      if (!handle) {
        setStatus("No linked OneDrive file yet. Click Link OneDrive-Synced File first.", "error");
        return;
      }
      const payload = await OT.readHandle(handle);
      await loadTrackerFromBuffer(payload.buffer, payload);
    } catch (err) {
      setStatus(err.message || "Could not refresh the linked file.", "error");
    }
  }

  function printSheets(all) {
    state.printAll = Boolean(all);
    renderPreview();
    els.printRoot.hidden = false;
    window.print();
  }

  function bind() {
    els.pickFileBtn.addEventListener("click", () => els.fileInput.click());
    els.fileInput.addEventListener("change", () => loadFile(els.fileInput.files[0]));
    els.demoBtn.addEventListener("click", loadDemo);
    els.linkCloudBtn.addEventListener("click", linkCloudFile);
    els.refreshCloudBtn.addEventListener("click", refreshCloudFile);
    els.applyPasteBtn.addEventListener("click", applyPaste);
    els.printCurrentBtn.addEventListener("click", () => printSheets(false));
    els.printAllBtn.addEventListener("click", () => printSheets(true));
    els.settingsBtn.addEventListener("click", () => els.settingsDialog.showModal());
    els.saveSettingsBtn.addEventListener("click", (event) => {
      event.preventDefault();
      saveSettings({ sharePointUrl: els.sharePointUrl.value.trim() || DEFAULT_SHAREPOINT });
      applySharePointUrl();
      els.settingsDialog.close();
    });

    ["dragenter", "dragover"].forEach((name) => {
      els.dropzone.addEventListener(name, (event) => {
        event.preventDefault();
        els.dropzone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((name) => {
      els.dropzone.addEventListener(name, (event) => {
        event.preventDefault();
        els.dropzone.classList.remove("dragover");
      });
    });
    els.dropzone.addEventListener("drop", (event) => {
      const file = event.dataTransfer.files && event.dataTransfer.files[0];
      loadFile(file);
    });
    els.dropzone.addEventListener("click", () => els.fileInput.click());

    els.cadetSearch.addEventListener("input", renderCadetPicker);
    els.objectiveSearch.addEventListener("input", renderObjectivePicker);
    ["sheetTitle", "sheetRoom", "sheetLead", "sheetPoc", "sheetNotes", "layoutMode", "showExamples", "sortMode", "onlyNeeding", "makeupCadets"].forEach((id) => {
      els[id].addEventListener("input", renderPreview);
      els[id].addEventListener("change", renderPreview);
    });

    els.sheetTabs.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-sheet]");
      if (!btn) return;
      syncSheetFromForm();
      state.activeSheetId = btn.dataset.sheet;
      renderAll();
    });

    els.addSheetBtn.addEventListener("click", () => {
      syncSheetFromForm();
      const sheet = blankSheet("POC Sheet " + (state.sheets.length + 1));
      state.sheets.push(sheet);
      state.activeSheetId = sheet.id;
      renderAll();
    });
    els.dupSheetBtn.addEventListener("click", () => {
      syncSheetFromForm();
      const copy = JSON.parse(JSON.stringify(activeSheet()));
      copy.id = "sheet-" + Math.random().toString(36).slice(2, 9);
      copy.title = copy.title + " Copy";
      state.sheets.push(copy);
      state.activeSheetId = copy.id;
      renderAll();
    });
    els.removeSheetBtn.addEventListener("click", () => {
      if (state.sheets.length === 1) return;
      state.sheets = state.sheets.filter((sheet) => sheet.id !== state.activeSheetId);
      state.activeSheetId = state.sheets[0].id;
      renderAll();
    });

    els.cadetPicker.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-add-cadet]");
      if (!btn || !state.tracker) return;
      const cadet = state.tracker.cadets.find((item) => item.name === btn.dataset.addCadet);
      if (cadet) addCadets([cadet]);
    });
    els.classPills.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-class]");
      if (!btn || !state.tracker) return;
      addCadets(state.tracker.cadets.filter((cadet) => cadet.className === btn.dataset.class));
    });
    els.flightPills.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-flight]");
      if (!btn || !state.tracker) return;
      addCadets(state.tracker.cadets.filter((cadet) => cadet.flight === btn.dataset.flight));
    });
    els.selectedCadets.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-cadet]");
      if (!btn) return;
      activeSheet().cadets.splice(Number(btn.dataset.removeCadet), 1);
      renderAll();
    });
    els.objectivePicker.addEventListener("click", (event) => {
      const main = event.target.closest("[data-add-main]");
      const makeup = event.target.closest("[data-add-makeup]");
      const sheet = activeSheet();
      if (main && !sheet.mainObjectiveIds.includes(main.dataset.addMain)) {
        sheet.makeupObjectiveIds = sheet.makeupObjectiveIds.filter((id) => id !== main.dataset.addMain);
        sheet.mainObjectiveIds.push(main.dataset.addMain);
        renderAll();
      }
      if (makeup && !sheet.makeupObjectiveIds.includes(makeup.dataset.addMakeup)) {
        sheet.mainObjectiveIds = sheet.mainObjectiveIds.filter((id) => id !== makeup.dataset.addMakeup);
        sheet.makeupObjectiveIds.push(makeup.dataset.addMakeup);
        renderAll();
      }
    });
    els.selectedObjectives.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-objective]");
      if (!btn) return;
      const sheet = activeSheet();
      sheet.mainObjectiveIds = sheet.mainObjectiveIds.filter((id) => id !== btn.dataset.removeObjective);
      sheet.makeupObjectiveIds = sheet.makeupObjectiveIds.filter((id) => id !== btn.dataset.removeObjective);
      renderAll();
    });
    els.dualPanel.addEventListener("click", (event) => {
      const both = event.target.closest("[data-dual-both]");
      const combine = event.target.closest("[data-dual-combine]");
      if (both) resolveDual(Number(both.dataset.dualBoth), "both");
      if (combine) resolveDual(Number(combine.dataset.dualCombine), "combine");
    });

    window.addEventListener("afterprint", () => {
      state.printAll = false;
    });
  }

  async function initFileAccessUi() {
    if (OT.supportsFileSystemAccess()) {
      els.fsHint.textContent = "Chrome and Edge can link a OneDrive-synced copy of the SharePoint workbook for 1-click refresh. The file handle stays in this browser only.";
      try {
        const handle = await OT.loadHandle();
        els.refreshCloudBtn.disabled = !handle;
      } catch (err) {
        els.refreshCloudBtn.disabled = true;
      }
    } else {
      els.linkCloudBtn.hidden = true;
      els.refreshCloudBtn.hidden = true;
      els.fsHint.textContent = "This browser does not support the File System Access API. Download the latest workbook from SharePoint, then drop or choose the .xlsx file. Safari and Firefox can still use the file picker and drag-and-drop.";
    }
  }

  applySharePointUrl();
  bind();
  initFileAccessUi();
  renderAll();
})();
