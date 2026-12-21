(function (root, factory) {
  const proficiency = typeof module === "object" && module.exports
    ? require("./proficiency.js")
    : root.OT;
  const matcher = typeof module === "object" && module.exports
    ? require("./match-cadets.js")
    : root.OT;
  const api = factory(proficiency, matcher);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function (P, M) {
  function objectiveById(tracker, id) {
    return (tracker.objectives || []).find((item) => item.id === id) || null;
  }

  function requiredForCadet(objective, cadet) {
    if (!objective) return "";
    if (cadet.combined && cadet.sourceRows) {
      const levels = cadet.sourceRows.map((row) => (objective.required && objective.required[row.className]) || "");
      return levels.reduce((best, level) => P.higherRequired(best, level), "");
    }
    if (cadet.unmatched) return "";
    return (objective.required && objective.required[cadet.className]) || "";
  }

  function statusForCadet(objective, cadet) {
    if (!objective) return "needed";
    if (cadet.unmatched) return "needed";
    if (cadet.combined && cadet.sourceRows) {
      const statuses = cadet.sourceRows.map((row) => {
        const required = (objective.required && objective.required[row.className]) || "";
        return P.evaluateCompletion(row.scores ? row.scores[objective.id] : "", required);
      });
      return P.combineDualStatus(statuses[0], statuses[1]);
    }
    const required = requiredForCadet(objective, cadet);
    return P.evaluateCompletion(cadet.scores ? cadet.scores[objective.id] : "", required);
  }

  function exampleTarget(objective, className) {
    const required = P.normalizeLevel((objective.required && objective.required[className]) || "");
    if (!required || required === "NA") return "--";
    return required;
  }

  function knowledgeTargetText(objective) {
    const parts = [];
    const byLevel = { Ka: [], Kb: [] };
    for (const cls of ["BC", "BCL", "ICL", "SCL"]) {
      const level = P.normalizeLevel((objective.required && objective.required[cls]) || "");
      if (level === "Ka" || level === "Kb") byLevel[level].push(cls);
    }
    if (byLevel.Ka.length) parts.push("Ka for " + joinClasses(byLevel.Ka));
    if (byLevel.Kb.length) parts.push("Kb for " + joinClasses(byLevel.Kb));
    const target = parts.length ? parts.join(", ") : (objective.requiredLevel || "see tracker");
    let text = "Knowledge objective (not P-rated). Target: " + target + ".";
    if (objective.achievement) {
      text += " The tracker gives no criteria beyond \"" + objective.achievement + ".\"";
    }
    return text;
  }

  function joinClasses(list) {
    if (list.length === 1) return list[0];
    if (list.length === 2) return list[0] + " and " + list[1];
    return list.slice(0, -1).join(", ") + ", and " + list[list.length - 1];
  }

  function infoRowModel(objective) {
    const idLabel = P.displayId(objective);
    const title = objective.shortDescription || objective.description || objective.id;
    const what = {
      idLabel,
      title,
      description: objective.description || objective.shortDescription || "",
    };

    if (objective.isKnowledge) {
      return {
        kind: "knowledge",
        what,
        merged: knowledgeTargetText(objective),
      };
    }

    if (objective.isRollup && !objective.p1 && !objective.p2 && !objective.p3) {
      const requiredBits = ["BC", "BCL", "ICL", "SCL"]
        .map((cls) => cls + " " + (exampleTarget(objective, cls)))
        .join(" · ");
      return {
        kind: "rollup",
        what,
        merged: "Roll-up objective (Σ). Required level: " + requiredBits + ". Completion is based on the rolled-up sub-objective values in the tracker.",
      };
    }

    return {
      kind: "performance",
      what,
      p1: objective.p1 || "--",
      p2: objective.p2 || "--",
      p3: objective.p3 || "--",
    };
  }

  function classesPresent(cadets) {
    const present = [];
    for (const cls of ["BC", "BCL", "ICL", "SCL"]) {
      if (cadets.some((cadet) => cadet.className === cls || cadet.className === "BCL/BC" || cadet.className === "BC/BCL")) {
        if (cadetClassMatches(cadets, cls)) present.push(cls);
      }
    }
    return present;
  }

  function cadetClassMatches(cadets, cls) {
    return cadets.some((cadet) => {
      if (cadet.className === cls) return true;
      if ((cadet.className === "BCL/BC" || cadet.className === "BC/BCL") && (cls === "BC" || cls === "BCL")) return true;
      return false;
    });
  }

  function stillNeedsAny(cadet, objectives) {
    return objectives.some((objective) => P.isStillNeeded(statusForCadet(objective, cadet)));
  }

  function selectedObjectiveIds(sheet) {
    if (Array.isArray(sheet.objectiveIds)) return sheet.objectiveIds.slice();
    return [].concat(sheet.mainObjectiveIds || [], sheet.makeupObjectiveIds || []);
  }

  function objectiveNeededByAny(cadets, objective) {
    return cadets.some((cadet) => P.isStillNeeded(statusForCadet(objective, cadet)));
  }

  function hiddenObjectiveNote(count) {
    if (!count) return "";
    const noun = count === 1 ? "objective" : "objectives";
    return count + " " + noun + " hidden (already met / N/A for all selected cadets)";
  }

  function omittedCadetNote(count) {
    if (!count) return "";
    const noun = count === 1 ? "cadet" : "cadets";
    const verb = count === 1 ? "needs" : "need";
    return count + " " + noun + " hidden (" + verb + " 0 selected objectives)";
  }

  const ALL_MET_MESSAGE = "All selected cadets have already met (or are N/A for) every selected objective — nothing to track.";

  function resolveCadetList(tracker, names, dualMode) {
    const report = M.matchPastedNames(names, tracker.cadets);
    const resolved = M.resolveSelections(report, { dualMode: dualMode || "both", includeUnmatched: false });
    return resolved.selected;
  }

  function buildGrid(cadets, objectives, showExamples) {
    const examples = [];
    if (showExamples) {
      const order = P.CLASS_ORDER.filter((cls) => cls === "ICL" || cls === "BCL" || cls === "BC" || cls === "SCL");
      for (const cls of order) {
        if (!cadetClassMatches(cadets, cls)) continue;
        examples.push({
          className: cls,
          name: "[Example]",
          cells: objectives.map((objective) => ({
            status: "example",
            text: exampleTarget(objective, cls),
          })),
        });
      }
    }

    const rows = cadets.map((cadet) => ({
      className: cadet.className || "",
      name: cadet.name,
      unmatched: Boolean(cadet.unmatched),
      cells: objectives.map((objective) => {
        const status = statusForCadet(objective, cadet);
        return {
          status,
          text: status === "na" ? "--" : "",
        };
      }),
    }));

    return { examples, rows, objectives };
  }

  function chooseLayout(sheet, cadetCount, objectiveCount) {
    if (sheet.layout === "compact" || sheet.layout === "split") return sheet.layout;
    if (objectiveCount <= 5 && cadetCount <= 16) {
      return "compact";
    }
    return "split";
  }

  function buildSheetModel(tracker, sheet) {
    const selectedObjectives = selectedObjectiveIds(sheet).map((id) => objectiveById(tracker, id)).filter(Boolean);
    const selectedCadets = M.sortCadets((sheet.cadets || []).slice(), sheet.sortMode || "class", sheet.pastedOrder || []);

    let hiddenObjectives = [];
    let objectives = selectedObjectives;
    if (selectedCadets.length) {
      hiddenObjectives = selectedObjectives.filter((objective) => !objectiveNeededByAny(selectedCadets, objective));
      objectives = selectedObjectives.filter((objective) => objectiveNeededByAny(selectedCadets, objective));
    }

    let omittedCadets = [];
    let cadets = selectedCadets;
    if (selectedObjectives.length) {
      omittedCadets = selectedCadets.filter((cadet) => !stillNeedsAny(cadet, objectives));
      cadets = selectedCadets.filter((cadet) => stillNeedsAny(cadet, objectives));
    }

    const layout = chooseLayout(sheet, cadets.length, objectives.length);
    const showExamples = sheet.showExamples !== false;
    const allMet = Boolean(
      selectedCadets.length
      && selectedObjectives.length
      && !objectives.length
    );
    const filterNotes = [
      hiddenObjectiveNote(hiddenObjectives.length),
      omittedCadetNote(omittedCadets.length),
    ].filter(Boolean);

    return {
      title: sheet.title || "Objective Tracker",
      subtitle: "Spring 2027 Objective Tracker",
      subtitleParts: [
        sheet.room ? "Room " + sheet.room : "",
        sheet.teamLead ? "Team Lead: " + sheet.teamLead : "",
        sheet.trackerPoc ? "Tracker: " + sheet.trackerPoc : "",
      ].filter(Boolean),
      notes: sheet.notes || "",
      layout,
      showExamples,
      selectedObjectives,
      selectedCadets,
      hiddenObjectives,
      omittedCadets,
      objectives,
      cadets,
      allMet,
      emptyMessage: allMet ? ALL_MET_MESSAGE : "",
      filterNotes,
      unmatchedFootnote: cadets.some((c) => c.unmatched),
      infoRows: objectives.map(infoRowModel),
      grid: buildGrid(cadets, objectives, showExamples),
    };
  }

  return {
    objectiveById,
    requiredForCadet,
    statusForCadet,
    exampleTarget,
    knowledgeTargetText,
    infoRowModel,
    classesPresent,
    stillNeedsAny,
    selectedObjectiveIds,
    objectiveNeededByAny,
    hiddenObjectiveNote,
    omittedCadetNote,
    ALL_MET_MESSAGE,
    resolveCadetList,
    buildGrid,
    chooseLayout,
    buildSheetModel,
  };
});
