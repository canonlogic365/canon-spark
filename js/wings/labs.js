/* Wing 2: Curiosity & Science Labs. Three steps per lab: Sharp Question, Live Sim with Test & Observe log, Myth vs. Fact. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;
  var STEPS = [{ id: "question", name: "1. Sharp Question" }, { id: "sim", name: "2. Run the Sim" }, { id: "myth", name: "3. Myth vs. Fact" }];

  function rec(id) { return S.state.labs[id] || {}; }

  function renderList(view) {
    view.innerHTML = UI.peekBanner() +
      '<div style="margin:10px 0 14px"><h1>\uD83E\uDDEA Curiosity & Science Labs</h1><p class="muted">Ask like a scientist, test with a live sim, and bust myths. Every sim is a simple model, so real scientists check with real tests too.</p></div>' +
      '<div class="grid grid-3">' + D.labs.map(function (l) {
        var r = rec(l.id), n = STEPS.filter(function (s) { return r[s.id]; }).length;
        return '<button class="card wing-card" data-lab="' + U.esc(l.id) + '"><span class="big-ico" style="background:' + (l.color || "#e9ecff") + '">' + (l.icon || "\uD83E\uDDEA") + '</span><h3>' + U.esc(l.title) + '</h3>' +
          '<p class="small muted">' + U.esc((l.introHook || "").slice(0, 110)) + ((l.introHook || "").length > 110 ? "..." : "") + '</p>' +
          '<div class="row"><span class="pill' + (n === 3 ? " done" : "") + '">' + (n === 3 ? "\u2705 Done" : n + "/3 steps") + '</span>' + (l.tier === "bonus" ? '<span class="pill gold">Bonus lab</span>' : '') + '</div></button>';
      }).join("") + '</div>';
    U.$$("[data-lab]", view).forEach(function (b) { b.onclick = function () { openLab(view, b.getAttribute("data-lab"), null); }; });
    UI.bindPeek(view);
  }

  var current = null;
  function cleanupSim() { if (current && current.sim) { current.sim.destroy(); } if (current && current.onResize) window.removeEventListener("resize", current.onResize); current = null; }

  function openLab(view, id, step) {
    cleanupSim();
    var lab = D.labs.filter(function (l) { return l.id === id; })[0];
    if (!lab) return renderList(view);
    var r = rec(id);
    step = step || (!r.question ? "question" : !r.sim ? "sim" : !r.myth ? "myth" : "question");
    view.innerHTML = '<button class="btn ghost sm" id="back">\u2190 All labs</button>' +
      '<section class="card" style="margin-top:12px;background:' + (lab.color || "#fff") + '"><div class="row"><span style="font-size:2.4rem">' + (lab.icon || "") + '</span><div style="flex:1;min-width:220px"><h2>' + U.esc(lab.title) + '</h2><p style="margin:0">' + U.esc(lab.introHook) + '</p></div></div></section>' +
      '<div class="steps" style="margin:14px 0">' + STEPS.map(function (s) { return '<button class="step-dot' + (s.id === step ? " on" : r[s.id] ? " done" : "") + '" data-step="' + s.id + '">' + (r[s.id] ? "\u2714 " : "") + s.name + '</button>'; }).join("") + '</div>' +
      '<div id="labBody"></div>';
    U.$("#back", view).onclick = function () { cleanupSim(); renderList(view); };
    U.$$("[data-step]", view).forEach(function (b) { b.onclick = function () { openLab(view, id, b.getAttribute("data-step")); }; });
    var body = U.$("#labBody", view);
    current = { lab: lab };
    if (step === "question") stepQuestion(view, body, lab);
    else if (step === "sim") stepSim(view, body, lab);
    else stepMyth(view, body, lab);
  }

  /* ----- Step 1: Sharp question ----- */
  function stepQuestion(view, body, lab) {
    var vars = lab.simulation.variables;
    var b = { v: null, dir: null, o: null, pred: null };
    body.innerHTML = '<section class="card stack"><h3>\uD83D\uDD0E Form a sharp question</h3>' +
      '<div class="banner warn" style="font-weight:600">Fuzzy: "' + U.esc(lab.vague || "Is science cool?") + '" A scientist cannot test that!</div>' +
      '<p>A sharp question names <b>one thing you change</b> and <b>one thing you watch</b>. Pick a scientist card or build your own.</p>' +
      '<h4>Scientist question cards</h4><div id="cards">' + (lab.sharpQuestions || []).map(function (q, i) {
        return '<button class="option" data-q="' + i + '"><b>' + U.esc(q.question) + '</b>' + (q.tryThis ? '<br><span class="small muted">Try this: ' + U.esc(q.tryThis) + '</span>' : '') + '</button>';
      }).join("") + '</div>' +
      '<h4>Or build your own</h4>' +
      '<div class="slot"><span class="lbl">What will you change?</span><div class="chips" id="bv">' + vars.map(function (v, i) { return '<button class="chip" data-bv="' + i + '">' + U.esc(v.label) + '</button>'; }).join("") + '</div></div>' +
      '<div class="slot"><span class="lbl">How?</span><div class="chips" id="bd"><button class="chip" data-bd="increase">increase</button><button class="chip" data-bd="decrease">decrease</button></div></div>' +
      '<div class="slot"><span class="lbl">What will you watch?</span><div class="chips" id="bo">' + (lab.outcomes || ["what I observe"]).map(function (o, i) { return '<button class="chip" data-bo="' + i + '">' + U.esc(o) + '</button>'; }).join("") + '</div></div>' +
      '<div class="slot"><span class="lbl">Your prediction</span><div class="chips" id="bp"><button class="chip" data-bp="it will go up or get bigger">Up / bigger</button><button class="chip" data-bp="it will go down or get smaller">Down / smaller</button><button class="chip" data-bp="it will stay the same">Stay the same</button><button class="chip" data-bp="I am not sure yet">Not sure yet</button></div></div>' +
      '<div class="prompt-preview" id="qPrev">What happens to ___ when I ___ the ___?</div>' +
      '<div class="row"><div class="meter-bar" style="flex:1;min-width:160px"><div class="meter-fill" id="qMeter"></div></div><span class="small" id="qScore">Sharpness 0/4</span></div>' +
      '<div class="row"><button class="btn teal" id="useQ" disabled>\u2714 Use my question</button></div><div id="qFb"></div></section>';
    function refresh() {
      var parts = [b.v != null, b.dir, b.o != null, b.pred].filter(Boolean).length;
      U.$("#qPrev", body).textContent = "What happens to " + (b.o != null ? lab.outcomes[b.o] : "___") + " when I " + (b.dir || "___") + " the " + (b.v != null ? vars[b.v].label.toLowerCase() : "___") + "?" + (b.pred ? " Prediction: " + b.pred + "." : "");
      U.$("#qMeter", body).style.width = (parts * 25) + "%";
      U.$("#qScore", body).textContent = "Sharpness " + parts + "/4";
      U.$("#useQ", body).disabled = parts < 4;
      [["bv", "v"], ["bd", "dir"], ["bo", "o"], ["bp", "pred"]].forEach(function (pair) {
        U.$$("[data-" + pair[0] + "]", body).forEach(function (x) { var val = x.getAttribute("data-" + pair[0]); x.setAttribute("aria-pressed", String(String(b[pair[1]]) === val)); });
      });
    }
    U.$$("[data-bv]", body).forEach(function (x) { x.onclick = function () { b.v = x.getAttribute("data-bv"); refresh(); }; });
    U.$$("[data-bd]", body).forEach(function (x) { x.onclick = function () { b.dir = x.getAttribute("data-bd"); refresh(); }; });
    U.$$("[data-bo]", body).forEach(function (x) { x.onclick = function () { b.o = x.getAttribute("data-bo"); refresh(); }; });
    U.$$("[data-bp]", body).forEach(function (x) { x.onclick = function () { b.pred = x.getAttribute("data-bp"); refresh(); }; });
    function accept(text) {
      var r = S.state.labs[lab.id] = S.state.labs[lab.id] || {};
      r.qText = text; S.save();
      S.labStep(lab.id, "question", 10);
      U.$("#qFb", body).innerHTML = '<div class="feedback good" style="margin-top:10px">\u2705 Sharp question saved: "' + U.esc(text) + '" Now test it in the sim!</div><div class="row" style="margin-top:10px"><button class="btn" id="goSim">Run the sim \u2192</button></div>';
      U.$("#goSim", body).onclick = function () { openLab(view, lab.id, "sim"); };
      UI.renderProfile();
    }
    U.$$("[data-q]", body).forEach(function (x) { x.onclick = function () { U.$$("[data-q]", body).forEach(function (y) { y.classList.remove("picked"); }); x.classList.add("picked"); accept(lab.sharpQuestions[+x.getAttribute("data-q")].question); }; });
    U.$("#useQ", body).onclick = function () { accept(U.$("#qPrev", body).textContent); };
    refresh();
  }

  /* ----- Step 2: Live sim ----- */
  function stepSim(view, body, lab) {
    var sim = lab.simulation, vals = {}, logs = [];
    sim.variables.forEach(function (v) { vals[v.id] = Number(v["default"] != null ? v["default"] : v.min); });
    var r = rec(lab.id);
    body.innerHTML = (r.qText ? '<div class="banner info" style="margin-bottom:12px">\uD83D\uDD0E Your question: <b>' + U.esc(r.qText) + '</b></div>' : '') +
      '<div class="sim-wrap"><div><canvas class="sim-canvas" id="simCanvas" role="img" aria-label="Live simulation for ' + U.esc(lab.title) + '"></canvas>' +
      '<div class="card" style="margin-top:10px"><b>What is happening:</b> <span id="obs"></span><div id="bonus" class="small muted"></div></div></div>' +
      '<div class="stack"><div class="card stack" id="controls"></div><div class="readouts" id="readouts"></div>' +
      (sim.challengeGoal ? '<div class="card" id="goal" style="border:2px dashed #ffb000"><b>\uD83C\uDFC6 Challenge:</b> ' + U.esc(sim.challengeGoal.text) + '<div id="goalMsg" class="small"></div></div>' : '') +
      '<button class="btn gold" id="observe">\uD83D\uDCDD Test & Observe</button><div><b>Observation log</b> <span class="small muted">(log 2 tests to finish this step)</span><ol class="obs-log" id="log"><li class="muted">No tests yet. Change a slider, then tap Test & Observe.</li></ol></div></div></div>' +
      '<div class="banner anchor" style="margin-top:14px">\u2693 ' + U.esc(sim.realityAnchorNote || "This is a simple model for learning. Real science uses real measurements.") + '</div>';
    var controls = U.$("#controls", body);
    controls.innerHTML = sim.variables.map(function (v) {
      if (v.min === 0 && v.max === 1 && v.step === 1) {
        return '<label class="row" style="font-weight:800"><input type="checkbox" data-var="' + v.id + '"' + (vals[v.id] ? " checked" : "") + ' style="width:26px;height:26px"> ' + U.esc(v.label.replace(/\s*\(.*\)$/, "")) + '</label>';
      }
      return '<div class="slider-row"><label for="v_' + v.id + '" class="lbl">' + U.esc(v.label) + '</label><span class="val" id="vv_' + v.id + '"></span>' +
        '<input type="range" id="v_' + v.id + '" data-var="' + v.id + '" min="' + v.min + '" max="' + v.max + '" step="' + v.step + '" value="' + vals[v.id] + '">' + (v.hint ? '<span class="small muted" style="grid-column:1/-1">' + U.esc(v.hint) + '</span>' : '') + '</div>';
    }).join("");
    var canvas = U.$("#simCanvas", body);
    var maker = Spark.sims[lab.id] || Spark.sims[{ volcano: "volcanoes", circuit: "circuits", ecosystem: "ecosystems", robot: "robotics", ocean: "oceans" }[lab.id]] || Spark.sims.generic;
    var engine = maker(canvas);
    current.sim = engine;
    current.onResize = function () { engine.fit(); };
    window.addEventListener("resize", current.onResize);
    var goalSeen = false, lastModel = null;
    function fmt(v) { var n = Number(v); return Math.abs(n) >= 100 ? String(Math.round(n)) : String(Math.round(n * 100) / 100); }
    function run() {
      var m = Spark.labModel.evaluate(lab, vals);
      m.vals = vals;
      lastModel = m;
      engine.update(m, lab);
      sim.variables.forEach(function (v) { var el = U.$("#vv_" + v.id, body); if (el) el.textContent = vals[v.id] + (v.unit ? " " + v.unit : ""); });
      U.$("#readouts", body).innerHTML = (sim.liveReadouts || []).map(function (rd) { return '<div class="readout"><b>' + fmt(m.scope[rd.id]) + '</b><span>' + U.esc(rd.label) + '</span></div>'; }).join("") +
        (m.rule.metrics ? Object.keys(m.rule.metrics).map(function (k) { var val = m.rule.metrics[k]; return '<div class="readout"><b>' + U.esc(typeof val === "boolean" ? (val ? "yes" : "no") : val) + '</b><span>' + U.esc(k.replace(/([A-Z])/g, " $1").toLowerCase()) + '</span></div>'; }).join("") : "");
      U.$("#obs", body).textContent = m.rule.observation || "";
      U.$("#bonus", body).textContent = m.bonus.map(function (bn) { return bn.observation; }).join(" ");
      var gm = U.$("#goalMsg", body);
      if (gm) {
        gm.textContent = m.goalMet ? "\u2705 " + (sim.challengeGoal.successMessage || "Challenge complete!") : "";
        if (m.goalMet && !goalSeen) { goalSeen = true; if (S.once("labgoal:" + lab.id, lab.xp || 80, "Lab challenge")) { UI.renderProfile(); } }
      }
    }
    U.$$("[data-var]", controls).forEach(function (el) {
      el.addEventListener("input", function () { vals[el.getAttribute("data-var")] = el.type === "checkbox" ? (el.checked ? 1 : 0) : Number(el.value); run(); });
      el.addEventListener("change", function () { vals[el.getAttribute("data-var")] = el.type === "checkbox" ? (el.checked ? 1 : 0) : Number(el.value); run(); });
    });
    U.$("#observe", body).onclick = function () {
      if (!lastModel) return;
      var summary = sim.variables.map(function (v) { return v.label.replace(/\s*\(.*\)$/, "") + " " + vals[v.id]; }).join(", ");
      logs.push(summary + ": " + lastModel.rule.observation);
      U.$("#log", body).innerHTML = logs.map(function (l) { return "<li>" + U.esc(l) + "</li>"; }).join("");
      if (logs.length >= 2 && !rec(lab.id).sim) {
        S.labStep(lab.id, "sim", 15);
        UI.renderProfile();
        U.$("#log", body).insertAdjacentHTML("afterend", '<div class="row" style="margin-top:8px"><button class="btn" id="goMyth">Myth vs. Fact \u2192</button></div>');
        U.$("#goMyth", body).onclick = function () { openLab(view, lab.id, "myth"); };
      }
    };
    requestAnimationFrame(function () { engine.fit(); run(); });
  }

  /* ----- Step 3: Myth vs Fact ----- */
  function stepMyth(view, body, lab) {
    var cards = lab.mythVsFact || [], answered = {};
    body.innerHTML = '<section class="card stack"><h3>\u2696\uFE0F Myth vs. Fact Reality Check</h3><p>Is each card a myth or a fact? Think first, then tap.</p><div class="grid grid-2" id="mcards">' +
      cards.map(function (c, i) {
        return '<div class="myth-card" id="mc' + i + '"><p><b>' + U.esc(c.statement) + '</b></p><div class="row"><button class="btn sm danger" data-mf="' + i + '" data-ans="myth">\uD83D\uDEAB Myth</button><button class="btn sm teal" data-mf="' + i + '" data-ans="fact">\u2705 Fact</button></div><div class="mres"></div></div>';
      }).join("") + '</div><div id="mDone"></div></section>';
    U.$$("[data-mf]", body).forEach(function (btn) {
      btn.onclick = function () {
        var i = +btn.getAttribute("data-mf"), c = cards[i], said = btn.getAttribute("data-ans") === "fact";
        if (answered[i]) return;
        answered[i] = true;
        var right = said === c.isFact, card = U.$("#mc" + i, body);
        card.classList.add(right ? "answered-good" : "answered-bad");
        U.$$("button", card).forEach(function (x) { x.disabled = true; });
        U.$(".mres", card).innerHTML = '<div class="feedback ' + (right ? "good" : "try") + '" style="margin-top:8px">' + (right ? "\u2705 You got it! " : "\uD83E\uDD14 Good thinking, but this one is a " + (c.isFact ? "fact" : "myth") + ". ") + U.esc(c.explanation) + '</div>' +
          (c.howToVerify ? '<p class="small" style="margin-top:6px"><b>Check it for real:</b> ' + U.esc(c.howToVerify) + '</p>' : '');
        if (right) { S.mythRight(); S.once("myth:" + lab.id + ":" + (c.id || i), 5, "Myth vs. Fact"); }
        if (Object.keys(answered).length === cards.length) {
          var first = S.labStep(lab.id, "myth", 10);
          UI.renderProfile();
          var done = S.labDone(lab.id);
          U.$("#mDone", body).innerHTML = '<div class="feedback good">' + (done ? "\uD83C\uDF89 Lab complete! You asked, tested, and checked like a real scientist." : "Cards done! Finish the other steps to complete this lab.") + '</div><div class="row" style="margin-top:10px"><button class="btn" id="allLabs">Back to all labs</button><button class="btn ghost" id="again">Try the cards again</button></div>';
          U.$("#allLabs", body).onclick = function () { cleanupSim(); renderList(view); };
          U.$("#again", body).onclick = function () { openLab(view, lab.id, "myth"); };
          void first;
        }
      };
    });
  }

  Spark.wings.labs = {
    render: function (view) { renderList(view); return cleanupSim; },
    open: openLab
  };
})();
