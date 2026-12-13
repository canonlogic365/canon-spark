/* Curriculum loader and adapter.
   1) Normalizes the built-in defaults into one shape the wings use.
   2) Reads data/curriculum-manifest.json and loads every listed curriculum JSON file
      (ai-gym-missions.json, curiosity-labs.json, stage1-content.json, ask-chat files, and so on).
   3) Adapts each file and merges it in. Curriculum content wins by id; built-in content stays as extra practice and as a fallback.
   If anything fails to load, the app quietly keeps the built-in content, so it is always playable. */
(function () {
  "use strict";
  var Spark = window.Spark, D = Spark.data, U = Spark.util;

  var MUSCLE_ALIAS = {
    prompt_craft: "prompt-craft", promptcraft: "prompt-craft",
    truth_detector: "truth-detector", spot_the_glitch: "truth-detector", truthdetector: "truth-detector",
    iteration_loop: "iteration-loop", iterationloop: "iteration-loop",
    break_it_down: "break-it-down", breakitdown: "break-it-down",
    co_builder_cards: "co-builder", co_builder: "co-builder", cobuilder: "co-builder", "co-builder-cards": "co-builder"
  };
  var LAB_ALIAS = { volcano: "volcanoes", circuit: "circuits", ecosystem: "ecosystems", robot: "robotics", ocean: "oceans", orbit: "space" };

  function muscleId(raw) {
    var k = String(raw || "").toLowerCase().trim();
    if (MUSCLE_ALIAS[k]) return MUSCLE_ALIAS[k];
    var dash = k.replace(/_/g, "-");
    if (MUSCLE_ALIAS[dash.replace(/-/g, "_")]) return MUSCLE_ALIAS[dash.replace(/-/g, "_")];
    return dash;
  }
  function labId(raw) { var k = String(raw || "").toLowerCase(); return LAB_ALIAS[k] || k; }
  function txt(o) { if (o == null) return ""; if (typeof o === "string") return o; return o.text || o.label || o.prompt || o.question || o.title || ""; }

  /* ---------- Built-in mission normalizer ---------- */
  function normalizeBuiltIn(m) {
    var n = Object.assign({ source: "built-in" }, m);
    if (m.kind === "glitch") {
      n.sentences = m.sentences.map(function (t, i) { return { text: t, glitch: i === m.glitch, fb: i === m.glitch ? m.explain : "This one checks out." }; });
      n.multi = false;
    }
    if (m.kind === "cobuild") n.kind = "build";
    return n;
  }

  /* ---------- Curriculum mission adapter (ai-gym-missions.json shape) ---------- */
  function adaptMission(m) {
    var ch = m.challenge || {}, fb = (m.feedback && m.feedback.byId) || {}, ans = m.correctAnswer;
    var base = {
      id: "cur:" + m.id, muscle: muscleId(m.muscle), grades: U.gradeList(m.grades || m.grade || m.gradeBands),
      title: m.title || "Mission", intro: m.storyHook || m.intro || "", context: ch.context || "",
      xp: m.xp, anchor: m.realityAnchorTip || "", ideal: m.idealSolution || "",
      onCorrect: (m.feedback && m.feedback.onCorrect) || "", onTryAgain: (m.feedback && m.feedback.onTryAgain) || "",
      difficulty: m.difficulty || "", minutes: m.estimatedMinutes || 0, source: "curriculum"
    };
    var type = m.interactionType || m.type;
    if (type === "choice") {
      return Object.assign(base, {
        kind: "choose", question: ch.question || "Pick the best answer.",
        options: (ch.options || []).map(function (o) { return { text: txt(o), correct: o.id === ans || (Array.isArray(ans) && ans.indexOf(o.id) >= 0), fb: fb[o.id] || "" }; })
      });
    }
    if (type === "spot_glitch") {
      var gl = (ans && ans.glitchIds) || [];
      return Object.assign(base, {
        kind: "glitch", multi: true, label: ch.aiAnswerLabel || "What the AI said", instruction: ch.spotInstruction || "Tap the glitch.",
        sentences: (ch.sentences || []).map(function (s) { return { text: txt(s), glitch: gl.indexOf(s.id) >= 0, fb: fb[s.id] || "" }; }),
        verify: ch.verifyQuestion ? {
          question: ch.verifyQuestion,
          options: (ch.verifyOptions || []).map(function (o) { return { text: txt(o), correct: ans && o.id === ans.verifyOptionId, fb: fb[o.id] || "" }; })
        } : null
      });
    }
    if (type === "step_order") {
      var byId = {};
      (ch.steps || []).forEach(function (s) { byId[s.id] = s; });
      var order = Array.isArray(ans) ? ans : (ch.steps || []).map(function (s) { return s.id; });
      return Object.assign(base, {
        kind: "order", instruction: ch.instruction || "Put the steps in order.",
        steps: order.map(function (id) { return txt(byId[id]); }),
        stepFb: order.map(function (id) { return fb[id] || ""; })
      });
    }
    if (type === "prompt_upgrade" || type === "card_builder") {
      return Object.assign(base, {
        kind: "build", builder: type, starter: ch.startingPoint || "", template: ch.assembleTemplate || "",
        slots: (ch.slots || []).map(function (s) {
          return {
            id: s.id, label: s.label || s.id, helper: s.helper || "",
            options: (s.options || []).map(function (o) { return { id: o.id, text: txt(o), score: ans && ans[s.id] === o.id ? 2 : 0, fb: fb[o.id] || "" }; })
          };
        })
      });
    }
    return null;
  }

  /* ---------- Curriculum lab adapter (curiosity-labs.json shape) ---------- */
  function adaptLab(l, defaultsById) {
    var id = labId(l.id || l.topic);
    var def = defaultsById[id] || {};
    var sim = l.simulation || {};
    if (!sim.variables || !sim.variables.length) sim = def.simulation;
    var myths = (l.mythVsFact || l.mythsVsFacts || l.myths || []).map(function (c) {
      return {
        id: c.id, statement: c.statement || c.text || c.myth || "",
        isFact: c.isFact != null ? !!c.isFact : (String(c.answer || c.verdict || "").toLowerCase() === "fact"),
        explanation: c.explanation || c.why || "", howToVerify: c.howToVerify || c.check || ""
      };
    }).filter(function (c) { return c.statement; });
    return Object.assign({}, def, {
      id: id, title: l.title || def.title, tier: l.tier || def.tier, order: l.order,
      gradeBands: l.gradeBands || def.gradeBands, xp: l.xp || def.xp || 80,
      introHook: l.introHook || l.intro || def.introHook,
      sharpQuestions: (l.sharpQuestions && l.sharpQuestions.length) ? l.sharpQuestions : def.sharpQuestions,
      simulation: sim,
      mythVsFact: myths.length ? myths : def.mythVsFact,
      icon: def.icon || "\uD83E\uDDEA", color: def.color || "#e9ecff",
      vague: def.vague || "Is science cool?", outcomes: def.outcomes || ["what I observe"],
      source: "curriculum"
    });
  }

  /* ---------- Chat adapter (ask-chat-knowledge.json shape, tolerant of older shapes) ---------- */
  /* Guards: UNION of built-in and curriculum. Patterns are only ever added, never removed or narrowed.
     The curriculum supplies wording (redirect text, parent note) and the check order; trusted_adult always runs first.
     The old built-in id "health" is treated as "medical". */
  var GUARD_ALIAS = { health: "medical" };
  function mergeGuards(base, sg) {
    var byId = {}, ids = [];
    function add(g, fromCurriculum) {
      var id = GUARD_ALIAS[g.id] || g.id;
      var cur = byId[id];
      if (!cur) { cur = byId[id] = { id: id, label: g.label || id, patterns: [], redirect: g.redirect || {}, parentNote: g.parentNote || "" }; ids.push(id); }
      var seen = {};
      cur.patterns.forEach(function (p) { seen[p.type + "|" + p.value] = 1; });
      (g.patterns || []).forEach(function (p) {
        if (p && p.value && !seen[p.type + "|" + p.value]) { seen[p.type + "|" + p.value] = 1; cur.patterns.push({ type: p.type === "regex" ? "regex" : "phrase", value: String(p.value) }); }
      });
      if (fromCurriculum) {
        if (g.redirect && g.redirect.message) cur.redirect = g.redirect;
        if (g.parentNote) cur.parentNote = g.parentNote;
        if (g.label) cur.label = g.label;
      }
    }
    ((base && base.guards) || []).forEach(function (g) { add(g, false); });
    sg.guards.forEach(function (g) { add(g, true); });
    var want = ((sg.matching && sg.matching.checkOrder) || []).map(function (i) { return GUARD_ALIAS[i] || i; });
    var order = [];
    ["trusted_adult"].concat(want, ((base && base.order) || []).map(function (i) { return GUARD_ALIAS[i] || i; }), ids).forEach(function (i) { if (byId[i] && order.indexOf(i) < 0) order.push(i); });
    return { order: order, guards: ids.map(function (i) { return byId[i]; }), source: "merged" };
  }

  function adaptChat(c) {
    if (!c || typeof c !== "object") return;
    var ppm = c.promptPowerMeter || c.rubric;
    if (ppm && Array.isArray(ppm.dimensions) && ppm.dimensions.length) {
      D.chatRubric = {
        dimensions: ppm.dimensions, tiers: ppm.tiers || D.chatRubric.tiers, emptyTip: ppm.emptyTip || D.chatRubric.emptyTip,
        liveTips: ppm.liveTips || {}, tieOrder: ["verifyMindset", "goal", "details", "clarity"],
        chips: (ppm.promptStarterChips || []).map(function (ch) { return { label: ch.label, insert: ch.insert }; }),
        examples: ppm.upgradeExamples || [], source: "curriculum"
      };
      var order = String(ppm.nextBestMove || "").match(/order:\s*([a-zA-Z, ]+)/);
      if (order) D.chatRubric.tieOrder = order[1].split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    }
    var sg = c.safetyGuards;
    if (sg && Array.isArray(sg.guards) && sg.guards.length) {
      D.chatGuards = mergeGuards(D.chatGuards, sg);
    }
    if (Array.isArray(c.qaEntries) && c.qaEntries.length) {
      D.chatQA = c.qaEntries.filter(function (q) { return q && Array.isArray(q.keywords) && q.answer; });
      var cats = {}, starters = [];
      D.chatQA.forEach(function (q) { if (!cats[q.category] && q.sampleQuestion) { cats[q.category] = 1; starters.push(q.sampleQuestion); } });
      if (starters.length >= 4) D.chatStarters = starters.concat(D.chatStarters.slice(0, 3));
    }
    if (c.fallbackResponse && c.fallbackResponse.message) D.chatFallback = c.fallbackResponse;
  }

  /* ---------- Creator Workshop adapter ---------- */
  function adaptWorkshop(w) {
    if (!w || !Array.isArray(w.games)) return 0;
    var n = 0;
    w.games.forEach(function (g) {
      if (!g || !g.id || !Array.isArray(g.settings)) return;
      var i = D.workshopGames.findIndex(function (x) { return x.id === g.id; });
      var merged = Object.assign({}, i >= 0 ? D.workshopGames[i] : {}, g, { source: "curriculum" });
      if (i >= 0) D.workshopGames[i] = merged; else D.workshopGames.push(merged);
      n++;
    });
    if (w.coBuilderExportTemplate) D.coBuilderExport = Object.assign({}, D.coBuilderExport, w.coBuilderExportTemplate);
    return n;
  }

  /* ---------- Safe formula evaluator for lab models (no eval) ---------- */
  function evaluateFormula(src, scope) {
    var toks = String(src).match(/\d+\.?\d*|[A-Za-z_][A-Za-z0-9_]*|[-+*/(),]/g) || [];
    var i = 0;
    function peek() { return toks[i]; }
    function next() { return toks[i++]; }
    function primary() {
      var t = next();
      if (t === "(") { var v = expr(); next(); return v; }
      if (t === "-") return -primary();
      if (t === "+") return primary();
      if (/^\d/.test(t)) return parseFloat(t);
      if (/^[A-Za-z_]/.test(t)) {
        if (peek() === "(") {
          next(); var args = [];
          if (peek() !== ")") { args.push(expr()); while (peek() === ",") { next(); args.push(expr()); } }
          next();
          var fns = { max: Math.max, min: Math.min, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil };
          return fns[t] ? fns[t].apply(null, args) : 0;
        }
        return Number(scope[t]) || 0;
      }
      return 0;
    }
    function term() { var v = primary(); while (peek() === "*" || peek() === "/") { var op = next(); var r = primary(); v = op === "*" ? v * r : (r === 0 ? 0 : v / r); } return v; }
    function expr() { var v = term(); while (peek() === "+" || peek() === "-") { var op = next(); var r = term(); v = op === "+" ? v + r : v - r; } return v; }
    var out = expr();
    return isFinite(out) ? out : 0;
  }
  function test(cond, scope) {
    var a = Number(scope[cond["var"]]), v = cond.value;
    switch (cond.op) {
      case "<": return a < v; case "<=": return a <= v; case ">": return a > v; case ">=": return a >= v;
      case "==": return a === Number(v); case "!=": return a !== Number(v);
      case "between": return Array.isArray(v) && a >= v[0] && a <= v[1];
      default: return false;
    }
  }
  function allTrue(when, scope) { var list = (when && when.all) || []; return list.every(function (c) { return test(c, scope); }); }

  Spark.labModel = {
    evaluate: function (lab, vals) {
      var sim = lab.simulation || {}, scope = Object.assign({}, vals);
      (sim.derivedValues || []).forEach(function (d) { scope[d.id] = Math.round(evaluateFormula(d.formula, scope) * 100) / 100; });
      var rule = (sim.outcomeRules || []).filter(function (r) { return allTrue(r.when, scope); })[0] || { id: "none", observation: "", visualState: {} };
      var bonus = (sim.bonusRules || []).filter(function (r) { return allTrue(r.when, scope); });
      var goal = sim.challengeGoal && sim.challengeGoal.when ? allTrue(sim.challengeGoal.when, scope) : false;
      return { scope: scope, rule: rule, visual: rule.visualState || {}, bonus: bonus, goalMet: goal };
    },
    formula: evaluateFormula
  };

  /* ---------- Build the active content ---------- */
  var builtIn = { missions: D.missions.slice(), labs: D.labs.slice() };
  D.missions = builtIn.missions.map(normalizeBuiltIn);

  var status = { files: [], errors: [], gymCurriculum: 0, labsCurriculum: 0, chatCurriculum: false, workshopCurriculum: 0, qaEntries: 0 };

  function find(obj, names, depth) {
    if (!obj || typeof obj !== "object" || depth > 3) return null;
    for (var i = 0; i < names.length; i++) if (obj[names[i]] != null) return obj[names[i]];
    var keys = Object.keys(obj);
    for (var k = 0; k < keys.length; k++) {
      var v = obj[keys[k]];
      if (v && typeof v === "object" && !Array.isArray(v)) { var f = find(v, names, depth + 1); if (f) return f; }
    }
    return null;
  }

  function applyFile(name, json) {
    /* AI Gym */
    var missions = find(json, ["missions", "gymMissions"], 0);
    if (Array.isArray(missions) && missions.length && missions[0] && (missions[0].muscle || missions[0].interactionType)) {
      var adapted = missions.map(adaptMission).filter(Boolean);
      var ids = {};
      adapted.forEach(function (m) { ids[m.id] = 1; });
      D.missions = adapted.concat(D.missions.filter(function (m) { return !ids[m.id]; }));
      status.gymCurriculum += adapted.length;
      if (adapted.length < missions.length) status.errors.push(name + ": skipped " + (missions.length - adapted.length) + " mission(s) with an unknown type");
      var muscles = find(json, ["muscles"], 0);
      if (Array.isArray(muscles)) {
        muscles.forEach(function (mu) {
          var id = muscleId(mu.id), target = D.muscles.filter(function (x) { return x.id === id; })[0];
          if (target) { if (mu.tagline) target.tagline = mu.tagline; if (mu.blurb) target.blurb = mu.blurb; if (mu.habit || mu.realityAnchorHabit) target.habit = mu.habit || mu.realityAnchorHabit; }
        });
      }
    }
    /* Labs */
    var labs = find(json, ["labs", "scienceLabs", "curiosityLabs"], 0);
    if (labs && !Array.isArray(labs) && typeof labs === "object") labs = labs.labs || labs.items || null;
    if (Array.isArray(labs) && labs.length && labs[0] && (labs[0].simulation || labs[0].mythVsFact || labs[0].myths)) {
      var defaultsById = {};
      D.labs.forEach(function (l) { defaultsById[l.id] = l; });
      var got = {};
      labs.forEach(function (l) {
        var a = adaptLab(l, defaultsById);
        if (a && a.simulation && a.simulation.variables) { defaultsById[a.id] = a; got[a.id] = 1; status.labsCurriculum += 1; }
      });
      var order = D.labs.map(function (l) { return l.id; });
      Object.keys(got).forEach(function (id) { if (order.indexOf(id) < 0) order.push(id); });
      D.labs = order.map(function (id) { return defaultsById[id]; }).filter(Boolean);
    }
    /* Chat */
    var chat = find(json, ["askChat", "kidSafeAskChat", "chat", "ask_chat"], 0);
    if (!chat && (json.qaEntries || json.promptPowerMeter || json.safetyGuards)) chat = json;
    if (chat) { adaptChat(chat); status.chatCurriculum = true; status.qaEntries = (D.chatQA || []).length; }
    /* Creator Workshop */
    var ws = find(json, ["creatorWorkshop"], 0);
    if (!ws && Array.isArray(json.games)) ws = json;
    if (ws) status.workshopCurriculum += adaptWorkshop(ws);
  }

  function fetchJSON(path) {
    return fetch(path, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(path + " (" + r.status + ")"); return r.json(); });
  }

  /* The app-side supplement is merged last, as a union, so it is present no matter which curriculum files loaded. */
  function addSupplement() {
    var sup = D.guardSupplement;
    if (!sup || !Array.isArray(sup.guards)) return;
    var merged = mergeGuards(D.chatGuards, { guards: sup.guards, matching: { checkOrder: [] } });
    /* keep the existing wording: supplement adds patterns only */
    (D.chatGuards.guards || []).forEach(function (g) {
      var m = merged.guards.filter(function (x) { return x.id === g.id; })[0];
      if (m && g.redirect && g.redirect.message) m.redirect = g.redirect;
    });
    merged.order = (D.chatGuards.order || []).slice();
    merged.guards.forEach(function (g) { if (merged.order.indexOf(g.id) < 0) merged.order.push(g.id); });
    merged.order = ["trusted_adult"].concat(merged.order.filter(function (i) { return i !== "trusted_adult"; })).filter(function (i) { return merged.guards.some(function (g) { return g.id === i; }); });
    merged.source = (D.chatGuards.source || "built-in") + "+supplement";
    D.chatGuards = merged;
    status.supplementPatterns = sup.guards.reduce(function (n, g) { return n + g.patterns.length; }, 0);
  }

  Spark.curriculum = {
    status: status,
    adaptMission: adaptMission,
    adaptLab: adaptLab,
    adaptChat: adaptChat,
    adaptWorkshop: adaptWorkshop,
    applyFile: applyFile,
    load: function () {
      if (location.protocol === "file:") { status.errors.push("Opened as a file, so curriculum JSON was skipped. Built-in content is active."); addSupplement(); return Promise.resolve(status); }
      return fetchJSON("data/curriculum-manifest.json").then(function (man) {
        var files = (man && man.files) || [];
        return Promise.all(files.map(function (f) {
          return fetchJSON("data/" + f).then(function (j) { return { f: f, j: j }; }, function (e) { status.errors.push(String(e.message || e)); return null; });
        })).then(function (res) {
          /* stage1-content.json (the combined bundle) loads FIRST. Any modular file listed after it wins by id,
             because the curriculum README names the modular files as the source of truth. */
          res.filter(Boolean).sort(function (a, b) { return (b.f.indexOf("stage1") >= 0) - (a.f.indexOf("stage1") >= 0); }).forEach(function (r) {
            try { applyFile(r.f, r.j); status.files.push(r.f); } catch (e) { status.errors.push(r.f + ": " + e.message); }
          });
          addSupplement();
          return status;
        });
      }, function () { status.errors.push("No curriculum manifest found. Built-in content is active."); addSupplement(); return status; });
    }
  };
})();
