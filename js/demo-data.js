(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OT = Object.assign(root.OT || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const PLO = {
    1: { abbr: "LOC", label: "PLO 1 · LEADER OF CHARACTER (LOC)" },
    2: { abbr: "DP", label: "PLO 2 · DISCIPLINED PROFESSIONAL (DP)" },
    3: { abbr: "EC", label: "PLO 3 · EFFECTIVE COMMUNICATOR (EC)" },
    4: { abbr: "WF", label: "PLO 4 · WARFIGHTER (WF)" },
    5: { abbr: "SMO", label: "PLO 5 · STRATEGIC-MINDED OFFICER (SMO)" },
  };

  function obj(partial) {
    const plo = PLO[partial.plo];
    return {
      ka: "",
      kb: "",
      p1: "",
      p2: "",
      p3: "",
      requiredLevel: "",
      achievement: "",
      tier: partial.tier || "Objective",
      isRollup: Boolean(partial.isRollup || /Σ/.test(partial.tier || "")),
      ploNumber: String(partial.plo),
      ploAbbr: plo.abbr,
      ploLabel: plo.label,
      ploRaw: plo.label,
      ...partial,
      description: partial.description || partial.shortDescription,
    };
  }

  const OBJECTIVES = [
    obj({ plo: 1, id: "1.1", shortDescription: "Honor Code", description: "Recall the Cadet Honor Code and explain why it matters.", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "State the Honor Code from memory.", kb: "Explain how the Honor Code applies to cadet life." }),
    obj({ plo: 1, id: "1.2", shortDescription: "Core Values", description: "Identify Air Force Core Values and apply them in LLAB.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "Name the Core Values.", kb: "Give examples of each Core Value in action.", p1: "Applies Core Values during LLAB with few mistakes." }),
    obj({ plo: 1, id: "1.3", shortDescription: "Profession of Arms", description: "Summarize officership and the profession of arms.", tier: "Objective Σ", isRollup: true, required: { BC: "Kb", BCL: "Kb", ICL: "P1", SCL: "P2" } }),
    obj({ plo: 1, id: "1.3.1", shortDescription: "Oath of Office", description: "Recall the Oath of Office.", tier: "Subobj", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "Recite the Oath of Office.", kb: "Explain each clause of the oath." }),
    obj({ plo: 1, id: "1.3.2", shortDescription: "Commissioning Path", description: "Describe commissioning requirements.", tier: "Subobj", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List commissioning requirements.", kb: "Summarize the path from GMC to commissioning.", p1: "Briefs the commissioning path with few mistakes." }),
    obj({ plo: 1, id: "1.4", shortDescription: "Ethical Decisions", description: "Apply an ethical decision-making model.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Works through a scenario with some help.", p2: "Independently applies the model with few mistakes.", p3: "Coaches others through ethical scenarios." }),
    obj({ plo: 1, id: "1.5", shortDescription: "Wingman Concept", description: "Practice wingman responsibilities.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Looks out for fellow cadets with some prompting.", p2: "Independently intervenes and supports wingmen." }),
    obj({ plo: 1, id: "1.6", shortDescription: "Resilience", description: "Use resilience skills after setbacks.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Uses a resilience skill with some help.", p2: "Applies resilience skills independently.", p3: "Teaches resilience skills to other cadets." }),
    obj({ plo: 1, id: "1.7", shortDescription: "Inclusive Leadership", description: "Lead in a way that includes every teammate.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Invites input from others.", p2: "Builds inclusive teams with few mistakes.", p3: "Coaches others on inclusive leadership." }),
    obj({ plo: 1, id: "1.8", shortDescription: "Accountability", description: "Hold self and peers accountable to standards.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Meets standards and accepts correction.", p2: "Holds peers accountable respectfully.", p3: "Teaches accountability and corrects others." }),
    obj({ plo: 1, id: "1.9", shortDescription: "Followership", description: "Follow a designated leader during LLAB.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Follows instructions with few mistakes.", p2: "Anticipates the leader's intent.", p3: "Teaches effective followership." }),
    obj({ plo: 1, id: "1.10", shortDescription: "Airmanship Reflection", description: "Reflect on airmanship lessons from the week.", required: { BC: "Kb", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Writes a short reflection that draws a conclusion.", p1: "Leads a reflection with few mistakes.", p2: "Facilitates reflection and gives feedback." }),
    obj({ plo: 1, id: "1.11", shortDescription: "Character Scenario", description: "Respond to a character scenario in LLAB.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Participates in the scenario.", p2: "Leads the scenario discussion.", p3: "Designs and coaches a character scenario." }),
    obj({ plo: 1, id: "1.12", shortDescription: "Peer Feedback", description: "Give and receive peer feedback.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Gives basic feedback when asked.", p2: "Gives specific, respectful feedback independently.", p3: "Teaches a feedback model to others." }),
    obj({ plo: 1, id: "1.13", shortDescription: "Standards Check", description: "Inspect and correct uniform or drill standards.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Identifies obvious discrepancies.", p2: "Inspects thoroughly and corrects peers.", p3: "Trains others to inspect and correct." }),
    obj({ plo: 1, id: "1.14", shortDescription: "LOC Roll-up", description: "Roll-up of Leader of Character objectives.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 1, id: "1.15", shortDescription: "Service Before Self", description: "Put mission and team needs ahead of personal convenience.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Helps the team when asked.", p2: "Volunteers and follows through independently.", p3: "Sets the example and coaches others." }),
    obj({ plo: 1, id: "1.16", shortDescription: "Integrity Check", description: "Report status accurately even when the news is bad.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Gives an honest status with prompting.", p2: "Reports accurately without prompting.", p3: "Teaches accurate reporting." }),
    obj({ plo: 1, id: "1.17", shortDescription: "Respect Brief", description: "Treat every cadet with professional respect.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Uses respectful language with reminders.", p2: "Models respect independently.", p3: "Corrects disrespect and teaches the standard." }),

    obj({ plo: 2, id: "2.1", shortDescription: "Customs & Courtesies", description: "Recall DAF customs and courtesies.", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "Identify common customs and courtesies.", kb: "Explain why customs and courtesies matter." }),
    obj({ plo: 2, id: "2.2", shortDescription: "Dress & Appearance", description: "Wear the uniform to standards.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Wears the uniform with few discrepancies.", p2: "Meets standards and spots check others.", p3: "Inspects and instructs uniform standards." }),
    obj({ plo: 2, id: "2.3", shortDescription: "Chain of Command", description: "Recall the DAF and AFROTC chain of command.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List the chain of command.", kb: "Explain how the chain of command is used.", p1: "Briefs the chain of command with few mistakes." }),
    obj({ plo: 2, id: "2.4", shortDescription: "Military Protocol", description: "Apply protocol at official functions.", tier: "Objective Σ", isRollup: true, required: { BC: "Ka", BCL: "Kb", ICL: "P1", SCL: "P2" } }),
    obj({ plo: 2, id: "2.4.1", shortDescription: "Dining In/Out Protocol", description: "Describe Dining-In and Dining-Out procedures.", tier: "Subobj", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "Recall Dining-In/Out procedures.", kb: "Explain protocol roles at a Dining-In/Out." }),
    obj({ plo: 2, id: "2.4.2", shortDescription: "Dining In/Out Prep", description: "Take part in preparing for the Dining In/Out.", tier: "Subobj", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, achievement: "Participation in Dining In/Out Prep." }),
    obj({ plo: 2, id: "2.5", shortDescription: "Time Management", description: "Plan and manage competing cadet duties.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Keeps a basic schedule with some help.", p2: "Manages duties independently.", p3: "Coaches others on planning." }),
    obj({ plo: 2, id: "2.6", shortDescription: "Drill and Ceremonies", description: "Perform as a flight member in drill.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 2, id: "2.6.1", shortDescription: "Stationary Drill", description: "Perform stationary drill movements.", tier: "Subobj Σ", isRollup: true, required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 2, id: "2.6.1.1", shortDescription: "Column Movements", description: "Perform column movements in drill.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs column movements with few mistakes.", p2: "Performs column movements with no mistakes.", p3: "Fully understands column movements and can teach or correct other cadets." }),
    obj({ plo: 2, id: "2.6.1.2", shortDescription: "Flanking Movements", description: "Perform flanking movements in drill.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs flanking movements with few mistakes.", p2: "Performs flanking movements with no mistakes.", p3: "Fully understands flanking movements and can teach or correct other cadets." }),
    obj({ plo: 2, id: "2.6.1.3", shortDescription: "Right/Left Step", description: "Execute right and left step.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs right or left step with few mistakes.", p2: "Performs right or left step with no mistakes.", p3: "Executes and commands right or left step with no mistakes; can teach or make substantial corrections." }),
    obj({ plo: 2, id: "2.6.1.4", shortDescription: "To the Rear", description: "Perform to the rear.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs to the rear with few mistakes.", p2: "Performs to the rear with no mistakes.", p3: "Performs to the rear perfectly; can teach or correct." }),
    obj({ plo: 2, id: "2.6.1.5", shortDescription: "Double/Quick Time", description: "Perform double time and quick time.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs double time and quick time with few mistakes.", p2: "Performs double time and quick time with no mistakes.", p3: "Performs them perfectly; can teach or correct." }),
    obj({ plo: 2, id: "2.6.1.6", shortDescription: "Route Step", description: "Perform route step.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs route step with few mistakes.", p2: "Performs route step with no mistakes.", p3: "Performs route step perfectly; can teach or correct." }),
    obj({ plo: 2, id: "2.6.1.7", shortDescription: "Transfer of Cmd", description: "Transfer command of a flight.", tier: "Sub-subobj", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Transfers command with few mistakes.", p2: "Transfers command with no mistakes.", p3: "Can teach or correct the verbiage and procedure." }),
    obj({ plo: 2, id: "2.6.1.8", shortDescription: "Guidon Bearer", description: "Perform the duties of the guidon bearer.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs guidon duties with few mistakes.", p2: "Performs guidon duties with no mistakes.", p3: "No mistakes; can teach the duties or make substantial corrections." }),
    obj({ plo: 2, id: "2.6.1.9", shortDescription: "Detail Marching", description: "March and command as a detail.", tier: "Sub-subobj", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Marches as a detail with few mistakes.", p2: "Marches and commands with no mistakes.", p3: "No mistakes; can teach the procedures or make substantial corrections." }),
    obj({ plo: 2, id: "2.6.1.10", shortDescription: "Road Guard", description: "Perform road guard procedures.", tier: "Sub-subobj", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Performs road guard procedures with few mistakes.", p2: "Performs road guard procedures with no mistakes.", p3: "Performs them perfectly; can teach or correct." }),
    obj({ plo: 2, id: "2.7", shortDescription: "Physical Fitness", description: "Prepare for and complete PT standards.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Participates in PT with few mistakes.", p2: "Leads a PT session with a spot check." }),
    obj({ plo: 2, id: "2.8", shortDescription: "Security Awareness", description: "Recall operations security basics.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List OPSEC basics.", kb: "Explain an OPSEC risk.", p1: "Briefs OPSEC with few mistakes." }),
    obj({ plo: 2, id: "2.9", shortDescription: "Reporting Procedures", description: "Use the cadet reporting statement.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Reports with few mistakes.", p2: "Reports correctly with no prompting.", p3: "Teaches reporting procedures." }),
    obj({ plo: 2, id: "2.10", shortDescription: "Guidon Care", description: "Safeguard and present the guidon.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Handles the guidon with some help.", p2: "Handles the guidon independently." }),
    obj({ plo: 2, id: "2.11", shortDescription: "DP Roll-up", description: "Roll-up of Disciplined Professional objectives.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" } }),

    obj({ plo: 3, id: "3.1", shortDescription: "Briefing Skills", description: "Prepare and deliver a military briefing.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 3, id: "3.1.1", shortDescription: "Briefing a Plan", description: "Brief the flight on the plan, e.g. the flight commander explains the planned move or game strategy.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Briefs a plan with the info needed to accomplish the mission; may make some mistakes or need limited help.", p2: "Delivers a clear, concise plan; can teach briefing techniques or make substantial corrections to others' briefings." }),
    obj({ plo: 3, id: "3.1.2", shortDescription: "Information Brief", description: "Deliver a short information briefing.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Delivers the brief with some help.", p2: "Delivers a clear brief independently.", p3: "Teaches briefing structure and critiques others." }),
    obj({ plo: 3, id: "3.2", shortDescription: "Discussion Skills", description: "Contribute to and lead group discussion.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" } }),
    obj({ plo: 3, id: "3.2.1", shortDescription: "Contributing Ideas", description: "Offer your own ideas in a discussion, e.g. a suggestion the flight commander can use.", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Contributes own ideas clearly and respectfully; may need some help or correction.", p2: "Independently contributes ideas clearly and respectfully in a way that supports the discussion, with few to no mistakes.", p3: "Can teach others to clearly and respectfully share ideas, or give effective feedback." }),
    obj({ plo: 3, id: "3.2.2", shortDescription: "Group Discussion", description: "Take part in group discussion, e.g. hotwashes, group planning, asking a question if confused.", required: { BC: "P1", BCL: "P2", ICL: "P3", SCL: "P3" }, p1: "Listens, asks clarifying questions or gives input, and helps the group toward a shared goal; may need some help.", p2: "Independently facilitates discussion: includes others' views, manages disagreement, encourages participation; few to no mistakes.", p3: "Can teach others to facilitate discussions or give substantial feedback on listening, participation and conflict management." }),
    obj({ plo: 3, id: "3.3", shortDescription: "Active Listening", description: "Listen actively and confirm understanding.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Restates instructions with some help.", p2: "Confirms understanding independently.", p3: "Teaches active listening." }),
    obj({ plo: 3, id: "3.4", shortDescription: "Written Communication", description: "Write a clear bullet background paper or email.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Drafts a usable message with edits.", p2: "Writes clearly with few edits.", p3: "Edits and teaches official writing." }),
    obj({ plo: 3, id: "3.5", shortDescription: "Public Speaking", description: "Speak to a flight without notes.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Speaks with some notes or help.", p2: "Speaks clearly with a spot check.", p3: "Coaches other speakers." }),
    obj({ plo: 3, id: "3.6", shortDescription: "Feedback Delivery", description: "Deliver constructive feedback after LLAB.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Gives basic feedback.", p2: "Gives specific feedback independently.", p3: "Teaches a feedback model." }),
    obj({ plo: 3, id: "3.7", shortDescription: "Staff Communication", description: "Pass information through a cadet staff.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Passes information with some help.", p2: "Keeps the staff informed independently.", p3: "Runs staff communication and corrects others." }),
    obj({ plo: 3, id: "3.8", shortDescription: "EC Roll-up", description: "Roll-up of Effective Communicator objectives.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 3, id: "3.9", shortDescription: "Radio Procedure", description: "Pass a short radio message.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Sends a usable message with help.", p2: "Sends a clear message independently." }),
    obj({ plo: 3, id: "3.10", shortDescription: "Visual Aid", description: "Use a simple visual aid in a brief.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Uses a visual aid with some help.", p2: "Uses the aid effectively.", p3: "Teaches visual-aid technique." }),
    obj({ plo: 3, id: "3.11", shortDescription: "Questioning Technique", description: "Ask clarifying questions that move the group forward.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Asks a relevant question.", p2: "Asks questions that improve the plan.", p3: "Teaches questioning technique." }),

    obj({ plo: 4, id: "4.1", shortDescription: "Joint Fight", description: "Recall DAF contributions to the joint fight.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List DAF contributions.", kb: "Summarize how DAF assets support the joint fight.", p1: "Briefs joint contributions with few mistakes." }),
    obj({ plo: 4, id: "4.2", shortDescription: "Warfighting Assets", description: "Summarize DAF warfighting assets.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "Name major DAF assets.", kb: "Compare asset missions.", p1: "Briefs assets with few mistakes." }),
    obj({ plo: 4, id: "4.3", shortDescription: "Wargaming", description: "Play the wargame and apply planning, decision-making, adaptability and execution.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Participates in the wargame; may need help or make some mistakes.", p2: "Can teach others to apply wargaming principles or give feedback on their planning, decisions, adaptability and execution." }),
    obj({ plo: 4, id: "4.4", shortDescription: "Mission Planning", description: "Build a simple mission plan.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Contributes to a plan with help.", p2: "Builds a complete plan independently.", p3: "Teaches mission planning." }),
    obj({ plo: 4, id: "4.5", shortDescription: "Tactical Decision", description: "Make a time-constrained tactical decision.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Makes a workable decision with help.", p2: "Decides independently with few mistakes.", p3: "Coaches others through tactical decisions." }),
    obj({ plo: 4, id: "4.6", shortDescription: "Airpower Roles", description: "Match airpower roles to a scenario.", required: { BC: "Kb", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Explain airpower roles.", p1: "Applies roles in a scenario with few mistakes.", p2: "Leads the scenario application." }),
    obj({ plo: 4, id: "4.7", shortDescription: "Space and Cyber", description: "Recall Space Force and cyber contributions.", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "List Space and cyber contributions.", kb: "Explain how they support operations." }),
    obj({ plo: 4, id: "4.8", shortDescription: "After Action Review", description: "Lead or contribute to an AAR.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Contributes observations.", p2: "Leads a structured AAR.", p3: "Teaches AAR facilitation." }),
    obj({ plo: 4, id: "4.9", shortDescription: "Risk Management", description: "Apply ORM to an LLAB event.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Identifies obvious risks.", p2: "Completes ORM independently.", p3: "Teaches ORM and corrects others." }),
    obj({ plo: 4, id: "4.10", shortDescription: "Team Tactics", description: "Execute as a member of a small team.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Performs assigned team tasks.", p2: "Coordinates the team independently.", p3: "Coaches team tactics." }),
    obj({ plo: 4, id: "4.11", shortDescription: "Field Skills", description: "Demonstrate basic fieldcraft.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Performs field skills with some help.", p2: "Performs field skills independently." }),
    obj({ plo: 4, id: "4.12", shortDescription: "WF Roll-up", description: "Roll-up of Warfighter objectives.", tier: "Objective Σ", isRollup: true, required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 4, id: "4.13", shortDescription: "Threat Brief", description: "Give a short threat brief for a scenario.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Delivers a basic threat brief.", p2: "Delivers a clear threat brief.", p3: "Teaches threat briefing." }),
    obj({ plo: 4, id: "4.14", shortDescription: "Contingency Plan", description: "Identify a backup plan if the first plan fails.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Names a backup with help.", p2: "Builds a usable contingency independently.", p3: "Coaches contingency planning." }),
    obj({ plo: 4, id: "4.15", shortDescription: "Execution Discipline", description: "Execute the plan and adapt when conditions change.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Executes assigned tasks.", p2: "Adapts independently with few mistakes.", p3: "Leads execution and corrects others." }),

    obj({ plo: 5, id: "5.1", shortDescription: "National Security", description: "Summarize national security priorities.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List national security priorities.", kb: "Explain how priorities shape DAF missions.", p1: "Briefs priorities with few mistakes." }),
    obj({ plo: 5, id: "5.1.1", shortDescription: "Instruments of Power", description: "Identify instruments of national power.", tier: "Subobj", required: { BC: "Ka", BCL: "Ka", ICL: "Kb", SCL: "Kb" }, ka: "Name the instruments of power.", kb: "Give an example of each instrument." }),
    obj({ plo: 5, id: "5.1.2", shortDescription: "Alliances", description: "Describe the role of alliances.", tier: "Subobj", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "Name key alliances.", kb: "Explain why alliances matter.", p1: "Briefs an alliance example." }),
    obj({ plo: 5, id: "5.2", shortDescription: "Strategic Thinking", description: "Connect LLAB decisions to strategic outcomes.", required: { BC: "NA", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Explain a strategic implication.", p1: "Applies strategic thinking with few mistakes.", p2: "Leads a strategic discussion." }),
    obj({ plo: 5, id: "5.3", shortDescription: "Civil-Military Relations", description: "Recall civil-military roles.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "State civilian control of the military.", kb: "Explain civil-military responsibilities.", p1: "Briefs the topic with few mistakes." }),
    obj({ plo: 5, id: "5.4", shortDescription: "Joint Planning", description: "Outline a joint planning step.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Contributes to a planning step.", p2: "Completes the planning step independently.", p3: "Teaches joint planning." }),
    obj({ plo: 5, id: "5.5", shortDescription: "Culture and Region", description: "Summarize a regional consideration.", required: { BC: "Kb", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Summarize a regional factor.", p1: "Applies the factor in discussion.", p2: "Leads the regional discussion." }),
    obj({ plo: 5, id: "5.6", shortDescription: "Innovation", description: "Propose an improvement to a cadet process.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Suggests an improvement.", p2: "Implements a small improvement.", p3: "Coaches others through innovation." }),
    obj({ plo: 5, id: "5.7", shortDescription: "Resource Stewardship", description: "Use detachment resources responsibly.", required: { BC: "P1", BCL: "P2", ICL: "P2", SCL: "P3" }, p1: "Uses resources with reminders.", p2: "Stewards resources independently.", p3: "Teaches stewardship." }),
    obj({ plo: 5, id: "5.8", shortDescription: "Mentorship", description: "Mentor a junior cadet.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Provides basic mentorship.", p2: "Mentors independently.", p3: "Builds a mentorship plan and coaches others." }),
    obj({ plo: 5, id: "5.9", shortDescription: "SMO Roll-up", description: "Roll-up of Strategic-Minded Officer objectives.", tier: "Objective Σ", isRollup: true, required: { BC: "Kb", BCL: "P1", ICL: "P2", SCL: "P3" } }),
    obj({ plo: 5, id: "5.10", shortDescription: "Budget Basics", description: "Recall how a detachment uses funds and equipment.", required: { BC: "Ka", BCL: "Kb", ICL: "Kb", SCL: "P1" }, ka: "List basic resource categories.", kb: "Explain a resourcing tradeoff.", p1: "Briefs the tradeoff with few mistakes." }),
    obj({ plo: 5, id: "5.11", shortDescription: "Stakeholder Map", description: "Identify stakeholders for a cadet event.", required: { BC: "P1", BCL: "P1", ICL: "P2", SCL: "P2" }, p1: "Lists stakeholders with help.", p2: "Maps stakeholders independently." }),
    obj({ plo: 5, id: "5.12", shortDescription: "Long-Range Plan", description: "Sketch a multi-week training plan.", required: { BC: "NA", BCL: "P1", ICL: "P2", SCL: "P3" }, p1: "Contributes dates and events.", p2: "Builds a usable plan.", p3: "Teaches long-range planning." }),
    obj({ plo: 5, id: "5.13", shortDescription: "After Action Trends", description: "Spot a trend across several AARs.", required: { BC: "Kb", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Summarize a repeated lesson.", p1: "Applies the lesson in the next event.", p2: "Leads trend correction." }),
    obj({ plo: 5, id: "5.14", shortDescription: "Officer Perspective", description: "Explain how a cadet decision would look to a commander.", required: { BC: "NA", BCL: "Kb", ICL: "P1", SCL: "P2" }, kb: "Explain the commander's concern.", p1: "Adjusts a plan using that perspective.", p2: "Coaches others to think ahead." }),
  ];

  function scoresFor(map) {
    const scores = {};
    for (const objective of OBJECTIVES) scores[objective.id] = "";
    Object.assign(scores, map);
    return scores;
  }

  const CADETS = [
    { flight: "Alpha", name: "Cadet, India I.", asLevel: "AS300", className: "ICL", scores: scoresFor({ "4.3": "P2", "3.1.1": "P2", "3.2.1": "P3", "3.2.2": "P2", "2.4.2": "Kb", "2.6.1.1": "P3" }) },
    { flight: "Alpha", name: "Cadet, Juliet J.", asLevel: "AS300", className: "ICL", scores: scoresFor({ "4.3": "P1", "3.1.1": "P1", "3.2.1": "P2", "3.2.2": "", "2.4.2": "", "2.6.1.1": "P2" }) },
    { flight: "Alpha", name: "Cadet, Kilo K.", asLevel: "AS250", className: "BCL", scores: scoresFor({ "4.3": "P1", "3.1.1": "P1", "3.2.1": "P2", "3.2.2": "P2", "2.4.2": "Ka", "2.6.1.1": "P2", "2.6.1.2": "P1" }) },
    { flight: "Alpha", name: "Cadet, Lima L.", asLevel: "AS200", className: "BCL", scores: scoresFor({ "4.3": "", "3.1.1": "", "3.2.1": "P1", "3.2.2": "P1", "2.4.2": "", "2.6.1.1": "" }) },
    { flight: "Alpha", name: "Cadet, Mike M.", asLevel: "AS200", className: "BCL", scores: scoresFor({ "4.3": "P1", "3.1.1": "P1", "3.2.1": "", "3.2.2": "P2", "2.4.2": "Ka" }) },
    { flight: "Alpha", name: "Cadet, November N.", asLevel: "AS200", className: "BCL", scores: scoresFor({ "3.2.1": "P2", "3.2.2": "P1" }) },
    { flight: "Alpha", name: "Cadet, Oscar O.", asLevel: "AS200", className: "BCL", scores: scoresFor({ "4.3": "P1", "3.2.1": "P2" }) },
    { flight: "Alpha", name: "Cadet, Papa P.", asLevel: "AS250", className: "BC", scores: scoresFor({ "3.2.1": "P1", "3.2.2": "P1", "2.4.2": "" }) },
    { flight: "Alpha", name: "Cadet, Papa P.**", asLevel: "AS250", className: "BCL", dualListed: true, baseName: "Cadet, Papa P.", scores: scoresFor({ "4.3": "P1", "3.1.1": "P1", "3.2.1": "P1", "3.2.2": "P2", "2.4.2": "Ka" }) },
    { flight: "Alpha", name: "Cadet, Quebec Q.", asLevel: "AS100", className: "BC", scores: scoresFor({ "3.2.1": "", "3.2.2": "P1", "2.4.2": "", "2.6.1.1": "P1" }) },
    { flight: "Alpha", name: "Cadet, Romeo R.", asLevel: "AS100", className: "BC", scores: scoresFor({ "3.2.1": "P1", "3.2.2": "", "2.4.2": "Ka" }) },
    { flight: "Alpha", name: "Cadet, Sierra S.", asLevel: "AS100", className: "BC", scores: scoresFor({ "3.2.2": "P1", "2.6.1.1": "" }) },
    { flight: "Bravo", name: "Cadet, Tango T.", asLevel: "AS100", className: "BC", scores: scoresFor({ "3.2.1": "", "3.2.2": "" }) },
    { flight: "Bravo", name: "Cadet, Uniform U.", asLevel: "AS400", className: "SCL", scores: scoresFor({ "4.3": "P2", "3.1.1": "P2", "3.2.1": "P3", "3.2.2": "P3", "2.4.2": "Kb", "5.2": "P2" }) },
    { flight: "Delta", name: "Cadet, Victor V.", asLevel: "AS300", className: "ICL", scores: scoresFor({ "2.4.2": "Kb", "3.2.2": "P3", "2.6.1.1": "P3", "2.6.1.2": "P3" }) },
    { flight: "Delta", name: "Cadet, Whiskey W.", asLevel: "AS300", className: "ICL", scores: scoresFor({ "2.4.2": "", "3.2.2": "P2", "2.6.1.1": "P2" }) },
    { flight: "Delta", name: "Cadet, Xray X.", asLevel: "AS200", className: "BCL", scores: scoresFor({ "2.4.2": "Ka", "3.2.2": "P2", "2.6.1.1": "P1" }) },
    { flight: "Delta", name: "Cadet, Yankee Y.", asLevel: "AS250", className: "BC", scores: scoresFor({ "2.4.2": "", "3.2.2": "P1", "2.6.1.7": "NA" }) },
    { flight: "Delta", name: "Cadet, Yankee Y.**", asLevel: "AS250", className: "BCL", dualListed: true, baseName: "Cadet, Yankee Y.", scores: scoresFor({ "2.4.2": "Ka", "3.2.2": "P2", "2.6.1.7": "P1" }) },
    { flight: "Delta", name: "Cadet, Zulu Z.", asLevel: "AS100", className: "BC", scores: scoresFor({ "2.4.2": "", "3.2.2": "", "2.6.1.1": "" }) },
  ].map((cadet, index) => ({
    row: 9 + index,
    objRequired: "",
    objMet: "",
    pctMet: "",
    dualListed: Boolean(cadet.dualListed || /\*\*$/.test(cadet.name)),
    baseName: cadet.baseName || cadet.name.replace(/\*\*$/, ""),
    ...cadet,
  }));

  function knowledgeFlag(objective) {
    const requiredValues = Object.values(objective.required || {});
    const knowledgeOnly = requiredValues.some((v) => v === "Ka" || v === "Kb")
      && !requiredValues.some((v) => v === "P1" || v === "P2" || v === "P3");
    const hasPText = Boolean(objective.p1 || objective.p2 || objective.p3);
    return Boolean(knowledgeOnly && !hasPText);
  }

  function buildDemoTracker() {
    const objectives = OBJECTIVES.map((objective, index) => ({
      ...objective,
      col: 8 + index,
      isKnowledge: knowledgeFlag(objective),
    }));
    return {
      filename: "Demo S27 Objective Tracker (synthetic).xlsx",
      modifiedAt: new Date().toISOString(),
      source: "demo",
      objectives,
      cadets: CADETS.map((cadet) => ({ ...cadet, scores: { ...cadet.scores } })),
      proficiencyRows: objectives.map((objective) => ({
        id: objective.id,
        description: objective.description,
        ka: objective.ka,
        kb: objective.kb,
        p1: objective.p1,
        p2: objective.p2,
        p3: objective.p3,
        requiredLevel: objective.requiredLevel,
        achievement: objective.achievement,
      })),
      flights: ["Alpha", "Bravo", "Delta"],
      classes: ["BC", "BCL", "ICL", "SCL"],
    };
  }

  function demoPresets() {
    return {
      alpha: {
        title: "Alpha Group 2 Objective Tracker",
        room: "2105",
        teamLead: "C/Cadet, India I.",
        trackerPoc: "C/Cadet, Uniform U.",
        notes: "",
        layout: "compact",
        mainObjectiveIds: ["4.3"],
        makeupObjectiveIds: ["3.1.1", "3.2.1", "3.2.2"],
        cadetNames: [
          "Cadet, India I.",
          "Cadet, Kilo K.",
          "Cadet, Lima L.",
          "Cadet, Mike M.",
          "Cadet, November N.",
          "Cadet, Oscar O.",
          "Cadet, Papa P.",
          "Cadet, Quebec Q.",
          "Cadet, Romeo R.",
          "Cadet, Sierra S.",
        ],
      },
      delta: {
        title: "Delta Flight Objective Tracker",
        room: "",
        teamLead: "",
        trackerPoc: "C/Cadet, Uniform U.",
        notes: "",
        layout: "split",
        mainObjectiveIds: ["2.4.2", "3.2.2"],
        makeupObjectiveIds: ["2.6.1.1", "2.6.1.2", "2.6.1.3", "2.6.1.4", "2.6.1.5", "2.6.1.6", "2.6.1.7", "2.6.1.8", "2.6.1.9", "2.6.1.10"],
        cadetNames: [
          "Cadet, Victor V.",
          "Cadet, Whiskey W.",
          "Cadet, Xray X.",
          "Cadet, Yankee Y.",
          "Cadet, Zulu Z.",
        ],
        makeupCadetNames: ["Cadet, Yankee Y.**", "Cadet, Whiskey W."],
      },
    };
  }

  return {
    OBJECTIVES,
    CADETS,
    buildDemoTracker,
    demoPresets,
    knowledgeFlag,
  };
});
