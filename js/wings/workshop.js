/* Wing 4: Creator Workshop. Pick a template, steer it with Builder Prompt chips and sliders, play it live,
   save builds locally, and export a JSON blueprint, a standalone HTML game, a Co-Builder card, and a Codex / Claude Code starter prompt. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;

  var EXTRAS = {
    space_arena: [
      { id: "starGoal", label: "Stars to win early", unit: "stars (0 = survive only)", min: 0, max: 30, step: 1, "default": 10, explain: "Collect this many energy stars to win before the timer ends." },
      { id: "shields", label: "Shield pickups", unit: "0 off, 1 on", min: 0, max: 1, step: 1, "default": 1, explain: "Shields block one asteroid hit." }
    ],
    maze_runner: [{ id: "gems", label: "Gems to collect", unit: "gems", min: 0, max: 12, step: 1, "default": 5, explain: "Bonus gems for your score." }],
    boss_quiz: []
  };
  function clampSet(b, key, val) {
    var spec = allSettings(b.game).filter(function (x) { return x.id === key; })[0];
    if (!spec) return;
    var v = Math.max(spec.min, Math.min(spec.max, val));
    if (EXTRAS[b.game].some(function (x) { return x.id === key; })) b.extra[key] = v; else b.settings[key] = v;
  }
  function getVal(b, key) { return b.settings[key] != null ? b.settings[key] : b.extra[key]; }
  var CHIPS = {
    space_arena: [
      { label: "Make gravity lighter", fn: function (b) { clampSet(b, "gravityPull", getVal(b, "gravityPull") - 2); } },
      { label: "Make gravity stronger", fn: function (b) { clampSet(b, "gravityPull", getVal(b, "gravityPull") + 2); } },
      { label: "Add fast meteors", fn: function (b) { clampSet(b, "asteroidSpeed", getVal(b, "asteroidSpeed") + 2); clampSet(b, "asteroidCount", getVal(b, "asteroidCount") + 3); } },
      { label: "Turbo speed mode", fn: function (b) { clampSet(b, "shipSpeed", 10); } },
      { label: "Calm space", fn: function (b) { clampSet(b, "asteroidSpeed", 2); clampSet(b, "asteroidCount", 4); } },
      { label: "Extra life", fn: function (b) { clampSet(b, "lives", getVal(b, "lives") + 1); } },
      { label: "Longer round", fn: function (b) { clampSet(b, "roundSeconds", getVal(b, "roundSeconds") + 15); } },
      { label: "Shields on", fn: function (b) { clampSet(b, "shields", 1); } }
    ],
    maze_runner: [
      { label: "Bigger maze", fn: function (b) { clampSet(b, "mazeSize", getVal(b, "mazeSize") + 2); } },
      { label: "Smaller maze", fn: function (b) { clampSet(b, "mazeSize", getVal(b, "mazeSize") - 2); } },
      { label: "Add a patrol bot", fn: function (b) { clampSet(b, "enemyCount", getVal(b, "enemyCount") + 1); } },
      { label: "Slow the bots", fn: function (b) { clampSet(b, "enemySpeed", getVal(b, "enemySpeed") - 2); } },
      { label: "Speedy explorer", fn: function (b) { clampSet(b, "playerSpeed", getVal(b, "playerSpeed") + 2); } },
      { label: "Lights out (fog)", fn: function (b) { clampSet(b, "fogOfWar", getVal(b, "fogOfWar") ? 0 : 1); } },
      { label: "More keys", fn: function (b) { clampSet(b, "keysNeeded", getVal(b, "keysNeeded") + 1); } },
      { label: "More time", fn: function (b) { clampSet(b, "timeLimit", getVal(b, "timeLimit") + 20); } }
    ],
    boss_quiz: [
      { label: "Tougher boss", fn: function (b) { clampSet(b, "bossPower", getVal(b, "bossPower") + 3); } },
      { label: "Power hits", fn: function (b) { clampSet(b, "damagePerRight", getVal(b, "damagePerRight") + 1); } },
      { label: "More time to think", fn: function (b) { clampSet(b, "timePerQuestion", getVal(b, "timePerQuestion") + 5); } },
      { label: "Extra hint", fn: function (b) { clampSet(b, "hintsAllowed", getVal(b, "hintsAllowed") + 1); } },
      { label: "No time penalty", fn: function (b) { clampSet(b, "wrongPenaltySeconds", 0); } },
      { label: "Speed round", fn: function (b) { clampSet(b, "timePerQuestion", 8); } }
    ]
  };
  var THEMES = {
    space_arena: { bg: "#0b0f2e", player: "#5ee6c8", accent: "#ffc83d" },
    maze_runner: { bg: "#12163a", player: "#5ee6c8", accent: "#7fd6ff" },
    boss_quiz: { bg: "#1b1f4b", player: "#ffc83d", accent: "#ff5a5f" }
  };
  var BOSSES = ["\uD83D\uDC7E", "\uD83D\uDC09", "\uD83E\uDD16", "\uD83D\uDC7D", "\uD83E\uDD91", "\uD83E\uDDDF", "\uD83C\uDF2A\uFE0F", "\uD83E\uDD96"];

  function gameDef(id) { return D.workshopGames.filter(function (g) { return g.id === id; })[0] || D.workshopGames[0]; }
  function allSettings(id) { return (gameDef(id).settings || []).concat(EXTRAS[id] || []); }

  function newBuild(gameId, presetId) {
    var g = gameDef(gameId), b = { id: U.uid("build"), game: g.id, title: "My " + g.title, settings: {}, extra: {}, theme: Object.assign({}, THEMES[g.id] || THEMES.space_arena), twist: "", preset: presetId || "custom" };
    (g.settings || []).forEach(function (s) { b.settings[s.id] = s["default"]; });
    (EXTRAS[g.id] || []).forEach(function (s) { b.extra[s.id] = s["default"]; });
    if (g.id === "boss_quiz") {
      b.bossName = "Professor Glitch"; b.bossEmoji = BOSSES[0]; b.victoryMessage = "You out-smarted Professor Glitch! Knowledge wins!";
      b.questions = (g.starterQuestions || []).map(function (q) { return { question: q.question, options: q.options.slice(), answerIndex: q.answerIndex, explanation: q.explanation || "", verifyHow: q.verifyHow || "" }; });
    }
    if (presetId) applyPreset(b, presetId);
    return b;
  }
  function applyPreset(b, presetId) {
    var p = (gameDef(b.game).presets || []).filter(function (x) { return x.id === presetId; })[0];
    if (!p) return;
    Object.keys(p.settings || {}).forEach(function (k) { b.settings[k] = p.settings[k]; });
    if (p.twist) b.twist = p.twist;
    b.preset = p.id;
  }
  function builderPrompt(b) {
    var g = gameDef(b.game), tpl = g.builderPromptTemplate || "Build a " + g.title + " game. My twist: {twist}";
    return tpl.replace(/\{(\w+)\}/g, function (all, k) { if (k === "twist") return b.twist || "No twist yet."; var v = getVal(b, k); return v != null ? String(v) : all; });
  }
  function piiCheck(text) { return Spark.safety ? Spark.safety.screen(text).blocked : false; }

  var ws = { build: null, game: null, unbindPad: null, timer: 0, mode: "modder" };

  function startGame(view) {
    if (ws.game) { ws.game.destroy(); ws.game = null; }
    var b = ws.build, stage = U.$("#gameHost", view), status = U.$("#gameStatus", view);
    var cfg = cfgFor(b);
    var hooks = {
      onStatus: function (t) { status.textContent = t; },
      onEnd: function (win, msg) { status.textContent = (win ? "\uD83C\uDFC6 " : "\uD83D\uDCAA ") + msg; }
    };
    stage.innerHTML = b.game === "boss_quiz" ? '<div id="quizHost"></div>' : '<canvas id="gameCanvas" role="img" aria-label="' + U.esc(b.title) + ' game. Use arrow keys, WASD, or the on-screen pad."></canvas>';
    U.$("#dpad", view).hidden = b.game === "boss_quiz";
    if (b.game === "space_arena") ws.game = Spark.games.space(U.$("#gameCanvas", view), cfg, hooks);
    else if (b.game === "maze_runner") ws.game = Spark.games.maze(U.$("#gameCanvas", view), cfg, hooks);
    else ws.game = Spark.games.quiz(U.$("#quizHost", view), cfg, hooks);
    status.textContent = b.game === "boss_quiz" ? "Battle on! Tap the right answers." : "Press an arrow key, WASD, or the pad to start.";
    if (b.game !== "boss_quiz") {
      var go = function () { if (/^Press an arrow/.test(status.textContent)) status.textContent = "Playing! Dodge, collect, and reach the goal."; document.removeEventListener("keydown", go, true); };
      if (ws.keyF) document.removeEventListener("keydown", ws.keyF, true);
      ws.keyF = function f(ev) { if (/^(Arrow|w|a|s|d|W|A|S|D)/.test(ev.key)) { go(); document.removeEventListener("keydown", f, true); } };
      document.addEventListener("keydown", ws.keyF, true);
      U.$$("[data-dir]", view).forEach(function (d) { d.addEventListener("pointerdown", go, { once: true }); });
    }
  }
  function cfgFor(b) {
    return { title: b.title, settings: Object.assign({}, b.settings), extra: Object.assign({}, b.extra), theme: Object.assign({}, b.theme), twist: b.twist,
      bossName: b.bossName, bossEmoji: b.bossEmoji, victoryMessage: b.victoryMessage, questions: b.questions };
  }
  function changed(view, immediate) {
    U.$("#bpText", view).textContent = builderPrompt(ws.build);
    clearTimeout(ws.timer);
    ws.timer = setTimeout(function () { startGame(view); }, immediate ? 0 : 220);
  }

  /* Two modes: Game Modder (presets, sliders, exports) and Open Build (kids type their own code, see openbuild.js). */
  function modeTabs(mode) {
    return '<div class="row mode-tabs" role="group" aria-label="Workshop mode">' +
      '<button class="chip" data-mode="modder" aria-pressed="' + (mode === "modder") + '">\uD83D\uDD79\uFE0F Game Modder</button>' +
      '<button class="chip" data-mode="open" aria-pressed="' + (mode === "open") + '">\uD83E\uDDF0 Open Build</button></div>';
  }
  function bindModeTabs(view) {
    U.$$("[data-mode]", view).forEach(function (x) { x.onclick = function () { var m = x.getAttribute("data-mode"); if (m === ws.mode) return; ws.mode = m; UI.show("workshop"); }; });
  }
  function render(view) {
    if (ws.mode === "open" && Spark.openBuild) { var done = Spark.openBuild.render(view, modeTabs("open")); bindModeTabs(view); return done; }
    if (!ws.build) ws.build = newBuild(D.workshopGames[0].id, "easy");
    var b = ws.build, g = gameDef(b.game);
    /* Letting go of a slider hands the keyboard back to the game, so arrow keys do not nudge the slider. */
    view.onpointerup = function (e) { if (e.target && e.target.type === "range") e.target.blur(); };
    view.onkeyup = function (e) { if (e.target && e.target.type === "range") e.target.blur(); };
    view.addEventListener("change", function (e) { if (e.target && e.target.type === "range") e.target.blur(); });
    view.innerHTML = UI.peekBanner() +
      '<div style="margin:10px 0 14px"><h1>\uD83C\uDFAE Creator Workshop</h1>' + modeTabs("modder") + '<p class="muted">Pick a game, steer it with Builder Prompts, and play your creation live. Then save it and keep building.</p></div>' +
      '<div class="template-pick">' + D.workshopGames.map(function (x) {
        return '<button class="template-btn" data-tpl="' + x.id + '" aria-pressed="' + (x.id === b.game) + '"><b>' + ({ space_arena: "\uD83D\uDE80", maze_runner: "\uD83C\uDF00", boss_quiz: "\uD83D\uDC7E" }[x.id] || "\uD83C\uDFAE") + ' ' + U.esc(x.title) + '</b><br><span class="small muted">' + U.esc(x.tagline || "") + '</span></button>';
      }).join("") + '</div>' +
      '<div class="ws-wrap" style="margin-top:16px"><div class="stack">' +
      '<div class="game-stage"><div id="gameHost"></div>' +
      '<div class="dpad" id="dpad"><button class="up" data-dir="up" aria-label="Up">\u25B2</button><button class="left" data-dir="left" aria-label="Left">\u25C0</button><button class="right" data-dir="right" aria-label="Right">\u25B6</button><button class="down" data-dir="down" aria-label="Down">\u25BC</button></div>' +
      '<div class="row" style="margin-top:8px"><span id="gameStatus" class="small" style="flex:1"></span><button class="btn sm gold" id="restart">\u21BB Restart</button></div></div>' +
      '<div class="card"><b>How it plays:</b> ' + U.esc(g.howItPlays || "") + '<br><span class="small muted">Win: ' + U.esc(g.winCondition || "") + ' | ' + U.esc(g.loseCondition || "") + '</span></div>' +
      '<div class="card stack"><h3>\uD83E\uDDE0 Your Builder Prompt</h3><div class="prompt-preview" id="bpText"></div><p class="small muted">This prompt describes your game. It changes as you steer. A grown-up can find co-building tools in the Parent Deck.</p></div>' +
      '<div class="card"><h3>\u2705 Test checklist</h3>' + (g.testChecklist || []).map(function (t, i) { return '<label class="row small" style="margin-bottom:6px"><input type="checkbox" id="tc' + i + '"> ' + U.esc(t) + '</label>'; }).join("") + '</div>' +
      '</div><div class="stack" id="panel"></div></div>' +
      '<section class="card stack" style="margin-top:16px"><h3>\uD83D\uDCBE Save your build</h3><div class="row">' +
      '<input class="input" id="bTitle" maxlength="40" style="flex:1;min-width:200px" value="' + U.esc(b.title) + '" aria-label="Game title">' +
      '<button class="btn teal" id="saveB">Save build</button><button class="btn ghost" id="newB">New build</button></div>' +
      '<p class="small muted">Builds save on this device only. Nothing is sent anywhere.</p>' +
      '<h4>My saved builds</h4><ul class="builds-list" id="builds" style="list-style:none;padding:0;margin:0"></ul></section>';

    bindModeTabs(view);
    U.$$("[data-tpl]", view).forEach(function (x) { x.onclick = function () { ws.build = newBuild(x.getAttribute("data-tpl"), "easy"); render(view); }; });
    drawPanel(view);
    ws.unbindPad && ws.unbindPad();
    ws.unbindPad = Spark.games.bindDpad(U.$("#dpad", view), function () { return ws.game; });
    U.$("#restart", view).onclick = function () { if (ws.game) { ws.game.restart(); U.$("#gameStatus", view).textContent = "Restarted!"; } };
    U.$("#bTitle", view).oninput = function (e) {
      var t = e.target.value;
      if (piiCheck(t)) { UI.toast("Keep real names and personal info out of game titles."); e.target.value = ""; t = ""; }
      ws.build.title = t || "My " + gameDef(ws.build.game).title;
    };
    U.$("#saveB", view).onclick = function () {
      var copy = JSON.parse(JSON.stringify(ws.build));
      S.saveBuild(copy); UI.toast("Build saved on this device!"); drawBuilds(view); UI.renderProfile();
    };
    U.$("#newB", view).onclick = function () { ws.build = newBuild(ws.build.game, "easy"); render(view); };
    drawBuilds(view);
    changed(view, true);
    return function () { if (ws.game) ws.game.destroy(); ws.game = null; ws.unbindPad && ws.unbindPad(); clearTimeout(ws.timer); };
  }
  /* Exports are NOT on the kid side (spec G6). They are reached only from the PIN-gated Parent Deck through Spark.wings.workshop.exportBuild. */
  function fileBase(b) { return "canon-spark-" + String(b.game || "game").replace(/_/g, "-") + "-" + (b.title || "game").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30); }
  function exported() { S.award("exporter"); S.once("export:first", 15, "First Co-Builder export"); UI.renderProfile(); }
  /* kind: "json" | "html" | "md" | "prompt". Returns a Promise of a short message for the parent. */
  function exportBuild(b, kind) {
    b = JSON.parse(JSON.stringify(b));
    if (kind === "json") { U.download(fileBase(b) + "-blueprint.json", JSON.stringify(blueprint(b), null, 2), "application/json"); exported(); return Promise.resolve("JSON blueprint saved to this device."); }
    if (kind === "html") { U.download(fileBase(b) + ".html", standaloneHTML(b), "text/html"); exported(); return Promise.resolve("Playable HTML saved to this device."); }
    if (kind === "md") { U.download(fileBase(b) + "-card.md", markdownCard(b), "text/markdown"); exported(); return Promise.resolve("Co-Builder card saved to this device."); }
    var txt = codexPrompt(b);
    return U.copyText(txt).then(function (ok) {
      exported();
      if (ok) return "Starter prompt copied. Paste it into Codex or Claude Code.";
      UI.openModal('<h2 id="modalTitle">Copy this prompt</h2><textarea class="input code-box" rows="14" readonly>' + U.esc(txt) + '</textarea><div class="row" style="margin-top:10px"><button class="btn" id="mClose">Done</button></div>');
      U.$("#mClose").onclick = function () { UI.closeModal(); if (Spark.parent && Spark.parent.openDeck) Spark.parent.openDeck(); };
      return "";
    });
  }

  function drawPanel(view) {
    var b = ws.build, g = gameDef(b.game), panel = U.$("#panel", view);
    panel.innerHTML =
      '<div class="card stack"><h3>\u2728 Presets</h3><div class="row">' + (g.presets || []).map(function (p) { return '<button class="chip" data-preset="' + p.id + '" aria-pressed="' + (b.preset === p.id) + '">' + U.esc(p.name) + ' <span class="small">(' + p.id + ')</span></button>'; }).join("") + '</div></div>' +
      '<div class="card stack"><h3>\uD83D\uDDE3\uFE0F Builder Prompts</h3><p class="small muted">Tap a prompt and watch your game change!</p><div class="row">' + (CHIPS[b.game] || []).map(function (c, i) { return '<button class="chip" data-chip="' + i + '">' + U.esc(c.label) + '</button>'; }).join("") + '</div></div>' +
      '<div class="card stack"><h3>\uD83C\uDF9A\uFE0F Rules and physics</h3>' + allSettings(b.game).map(function (s) {
        return '<div class="slider-row"><label class="lbl" for="s_' + s.id + '">' + U.esc(s.label) + '</label><span class="val" id="sv_' + s.id + '">' + getVal(b, s.id) + '</span>' +
          '<input type="range" id="s_' + s.id + '" data-set="' + s.id + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + getVal(b, s.id) + '"><span class="small muted" style="grid-column:1/-1">' + U.esc(s.explain || "") + (s.unit ? " (" + U.esc(s.unit) + ")" : "") + '</span></div>';
      }).join("") + '</div>' +
      '<div class="card stack"><h3>\uD83C\uDF00 Twist</h3><div class="row">' + (g.twistIdeas || []).map(function (t, i) { return '<button class="chip" data-twist="' + i + '" aria-pressed="' + (b.twist === t) + '">' + U.esc(t) + '</button>'; }).join("") + '</div>' +
      '<input class="input" id="twistIn" maxlength="120" placeholder="Or write your own twist idea" value="' + U.esc(b.twist) + '"><p class="small muted">Twists from the list change the live game. Your own twist goes into the Builder Prompt for co-building.</p></div>' +
      '<div class="card stack"><h3>\uD83C\uDFA8 Theme colors</h3><div class="color-row">' +
      ["bg", "player", "accent"].map(function (k) { return '<label>' + { bg: "Background", player: "Player", accent: "Accent" }[k] + ' <input type="color" data-color="' + k + '" value="' + b.theme[k] + '"></label>'; }).join("") + '</div></div>' +
      (b.game === "boss_quiz" ? quizEditorHTML(b) : "");

    U.$$("[data-preset]", panel).forEach(function (x) { x.onclick = function () { applyPreset(b, x.getAttribute("data-preset")); drawPanel(view); changed(view, true); UI.toast("Preset loaded!"); }; });
    U.$$("[data-chip]", panel).forEach(function (x) { x.onclick = function () { CHIPS[b.game][+x.getAttribute("data-chip")].fn(b); b.preset = "custom"; drawPanel(view); changed(view, true); UI.toast("Builder Prompt: " + x.textContent); }; });
    U.$$("[data-set]", panel).forEach(function (x) {
      x.oninput = function () { clampSet(b, x.getAttribute("data-set"), Number(x.value)); b.preset = "custom"; U.$("#sv_" + x.getAttribute("data-set"), panel).textContent = x.value; changed(view); };
    });
    U.$$("[data-twist]", panel).forEach(function (x) { x.onclick = function () { b.twist = g.twistIdeas[+x.getAttribute("data-twist")]; drawPanel(view); changed(view, true); }; });
    U.$("#twistIn", panel).onchange = function (e) {
      var t = e.target.value.trim();
      if (piiCheck(t)) { UI.toast("Let's keep personal info out of twists. Try a game idea instead!"); e.target.value = ""; t = ""; }
      b.twist = t; changed(view, true);
    };
    U.$$("[data-color]", panel).forEach(function (x) { x.oninput = function () { b.theme[x.getAttribute("data-color")] = x.value; changed(view); }; });
    if (b.game === "boss_quiz") bindQuizEditor(view, panel, b);
  }

  function quizEditorHTML(b) {
    return '<div class="card stack"><h3>\uD83D\uDC7E Boss setup</h3>' +
      '<div class="field"><label for="bossName">Boss name</label><input class="input" id="bossName" maxlength="30" value="' + U.esc(b.bossName) + '"></div>' +
      '<div class="field"><span class="lbl">Boss look</span><div class="row">' + BOSSES.map(function (e) { return '<button class="chip" data-boss="' + e + '" aria-pressed="' + (b.bossEmoji === e) + '" style="font-size:1.4rem">' + e + '</button>'; }).join("") + '</div></div>' +
      '<div class="field"><label for="victory">Victory message</label><input class="input" id="victory" maxlength="100" value="' + U.esc(b.victoryMessage) + '"></div></div>' +
      '<div class="card stack"><h3>\u2753 Quiz questions</h3><p class="small muted">Mark the right answer with the circle. Check every answer in a book or with a grown-up!</p><div id="qList">' +
      b.questions.map(function (q, i) {
        return '<div class="q-edit" data-qi="' + i + '"><div class="row"><b>Q' + (i + 1) + '</b><span class="spacer"></span><button class="btn sm ghost" data-del="' + i + '" aria-label="Delete question ' + (i + 1) + '">\uD83D\uDDD1</button></div>' +
          '<input class="input" data-qf="question" maxlength="140" value="' + U.esc(q.question) + '" aria-label="Question text">' +
          '<div class="grid grid-2" style="margin-top:8px">' + q.options.map(function (o, j) {
            return '<label class="row"><input type="radio" name="ans' + i + '" data-ans="' + j + '"' + (q.answerIndex === j ? " checked" : "") + ' aria-label="Mark option ' + (j + 1) + ' as right"><input class="input" data-opt="' + j + '" maxlength="60" value="' + U.esc(o) + '" style="flex:1" aria-label="Option ' + (j + 1) + '"></label>';
          }).join("") + '</div><input class="input" data-qf="verifyHow" maxlength="120" placeholder="How did you check this answer?" value="' + U.esc(q.verifyHow || "") + '" style="margin-top:8px" aria-label="How you checked it"></div>';
      }).join("") + '</div><div class="row"><button class="btn sm" id="addQ">+ Add question</button></div></div>';
  }
  function bindQuizEditor(view, panel, b) {
    function guard(el, val) { if (piiCheck(val)) { UI.toast("Keep personal info out of your quiz."); el.value = ""; return ""; } return val; }
    U.$("#bossName", panel).onchange = function (e) { b.bossName = guard(e.target, e.target.value.trim()) || "Quiz Boss"; changed(view, true); };
    U.$("#victory", panel).onchange = function (e) { b.victoryMessage = guard(e.target, e.target.value.trim()) || "You win!"; changed(view, true); };
    U.$$("[data-boss]", panel).forEach(function (x) { x.onclick = function () { b.bossEmoji = x.getAttribute("data-boss"); drawPanel(view); changed(view, true); }; });
    U.$$(".q-edit", panel).forEach(function (box) {
      var i = +box.getAttribute("data-qi"), q = b.questions[i];
      U.$$("[data-qf]", box).forEach(function (el) { el.onchange = function () { q[el.getAttribute("data-qf")] = guard(el, el.value.trim()); changed(view, true); }; });
      U.$$("[data-opt]", box).forEach(function (el) { el.onchange = function () { q.options[+el.getAttribute("data-opt")] = guard(el, el.value.trim()) || "?"; changed(view, true); }; });
      U.$$("[data-ans]", box).forEach(function (el) { el.onchange = function () { q.answerIndex = +el.getAttribute("data-ans"); changed(view, true); }; });
    });
    U.$$("[data-del]", panel).forEach(function (x) { x.onclick = function () { if (b.questions.length <= 1) { UI.toast("Keep at least one question."); return; } b.questions.splice(+x.getAttribute("data-del"), 1); drawPanel(view); changed(view, true); }; });
    U.$("#addQ", panel).onclick = function () {
      if (b.questions.length >= 20) { UI.toast("20 questions is the max."); return; }
      b.questions.push({ question: "Your question here", options: ["Right answer", "Wrong answer", "Wrong answer", "Wrong answer"], answerIndex: 0, explanation: "", verifyHow: "" });
      drawPanel(view); changed(view, true);
    };
  }

  function drawBuilds(view) {
    var list = U.$("#builds", view), builds = S.state.builds;
    if (!builds.length) { list.innerHTML = '<li class="muted small">No saved builds yet. Save one above!</li>'; return; }
    list.innerHTML = builds.map(function (b) {
      return '<li><span style="flex:1"><b>' + U.esc(b.title) + '</b> <span class="small muted">' + U.esc(gameDef(b.game).title) + '</span></span><button class="btn sm" data-load="' + b.id + '">Load</button><button class="btn sm ghost" data-delb="' + b.id + '">Delete</button></li>';
    }).join("");
    U.$$("[data-load]", list).forEach(function (x) { x.onclick = function () { var b = builds.filter(function (y) { return y.id === x.getAttribute("data-load"); })[0]; if (b) { ws.build = JSON.parse(JSON.stringify(b)); render(view); UI.toast("Loaded " + b.title); } }; });
    U.$$("[data-delb]", list).forEach(function (x) { x.onclick = function () { UI.confirm("Delete this build?", "This removes it from this device.", "Delete").then(function (ok) { if (ok) { S.deleteBuild(x.getAttribute("data-delb")); drawBuilds(view); } }); }; });
  }

  /* ---------- Exports ---------- */
  function blueprint(b) {
    var g = gameDef(b.game), ex = D.coBuilderExport || {};
    return {
      cardType: "canon_spark_co_builder_card", schemaVersion: "1.0",
      explorerNickname: (S.state.profile && S.state.profile.nick) || "Explorer",
      gameId: b.game, gameTitle: b.title, template: g.title, preset: b.preset,
      settings: b.settings, extraSettings: b.extra, theme: b.theme, twist: b.twist || "",
      builderPrompt: builderPrompt(b),
      missionCard: { goal: g.winCondition || "", rules: g.howItPlays || "", twist: b.twist || "", testPlan: (g.testChecklist || []).join(" ") },
      boss: b.game === "boss_quiz" ? { name: b.bossName, look: b.bossEmoji, victoryMessage: b.victoryMessage } : undefined,
      questions: b.game === "boss_quiz" ? b.questions : [],
      realityAnchorChecklist: ex.realityAnchorChecklist || [],
      createdOn: new Date().toISOString().slice(0, 10)
    };
  }
  function markdownCard(b) {
    var bp = blueprint(b), ex = D.coBuilderExport || {};
    var tpl = ex.markdownTemplate || "# Co-Builder Card: {{gameTitle}}\n\nExplorer: {{nickname}}\nPreset: {{presetId}}\n\n## Goal\n{{goal}}\n\n## Rules\n{{rules}}\n\n## Twist\n{{twist}}\n\n## Settings\n{{settingsList}}\n\n## Builder Prompt\n{{builderPrompt}}\n\n## Test Plan\n{{testPlan}}\n\n## Reality Anchor Checklist\n{{realityAnchorChecklistItems}}\n";
    var settingsList = allSettings(b.game).map(function (s) { return "- " + s.label + ": " + getVal(b, s.id); }).join("\n");
    var map = { gameTitle: bp.gameTitle, nickname: bp.explorerNickname, presetId: bp.preset, goal: bp.missionCard.goal, rules: bp.missionCard.rules, twist: bp.twist || "No twist yet.",
      settingsList: settingsList, builderPrompt: bp.builderPrompt, testPlan: (gameDef(b.game).testChecklist || []).map(function (t) { return "- [ ] " + t; }).join("\n"),
      realityAnchorChecklistItems: (bp.realityAnchorChecklist || []).map(function (t) { return "- [ ] " + t; }).join("\n") };
    var out = tpl.replace(/\{\{(\w+)\}\}/g, function (all, k) { return map[k] != null ? map[k] : ""; });
    if (b.game === "boss_quiz") out += "\n## Quiz Questions\n" + b.questions.map(function (q, i) { return (i + 1) + ". " + q.question + " (Answer: " + q.options[q.answerIndex] + ")" + (q.verifyHow ? " Checked by: " + q.verifyHow : ""); }).join("\n") + "\n";
    if (ex.parentGuide) out += "\n## Parent Guide\n" + ex.parentGuide.map(function (t) { return "- " + t; }).join("\n") + "\n";
    return out;
  }
  function codexPrompt(b) {
    var bp = blueprint(b), g = gameDef(b.game);
    return [
      "You are a friendly coding partner helping a parent and an elementary-age kid extend a small browser game together.",
      "",
      "PROJECT: " + bp.gameTitle + " (a " + g.title + " game made in Canon Spark Creator Workshop)",
      "",
      "GAME RULES IN THE KID'S WORDS:",
      "- How it plays: " + (g.howItPlays || ""),
      "- Win: " + (g.winCondition || "") + "  Lose: " + (g.loseCondition || ""),
      "- Twist: " + (bp.twist || "none yet"),
      "- Builder Prompt: " + bp.builderPrompt,
      "",
      "TECH RULES:",
      "1. One single index.html file with plain HTML, CSS, and vanilla JavaScript. No frameworks, no build step.",
      "2. No external scripts, fonts, images, trackers, or network calls. Everything works offline.",
      "3. Support keyboard (arrow keys and WASD) and big on-screen touch buttons for tablets.",
      "4. Read every setting from one CONFIG object at the top of the script so we can tweak numbers easily.",
      "5. Keep code short and add simple comments a 9 year old could follow with a grown-up.",
      "",
      "HOW WE WANT TO WORK:",
      "- First, explain your plan in 3 to 5 short steps and wait for us to say go.",
      "- Build one small piece at a time, then tell us exactly how to test it.",
      "- If you are not sure about something, say so instead of guessing.",
      "- Never ask for or include personal information. Use only the explorer nickname below.",
      "",
      "OUR FIRST REQUEST: Rebuild the game from the blueprint below so it plays the same way, then suggest 3 fun, kid-friendly upgrades we could try next.",
      "",
      "BLUEPRINT (JSON):",
      JSON.stringify(bp, null, 2),
      "",
      "REALITY ANCHOR: AI code can look right and still be wrong. After each change we will run the game and check it ourselves."
    ].join("\n");
  }
  function standaloneHTML(b) {
    var cfg = cfgFor(b), bp = blueprint(b);
    var data = JSON.stringify({ game: b.game, cfg: cfg }).replace(/</g, "\\u003c");
    var title = U.esc(b.title);
    var css = "body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#161a45;color:#fff;display:flex;flex-direction:column;align-items:center;min-height:100vh}" +
      "h1{font-size:22px;margin:14px 10px 4px}p{margin:4px 10px;color:#cfd3ff;font-size:14px;text-align:center}.stage{width:min(96vw,680px);background:#0b0f2e;border-radius:16px;padding:10px;margin:10px}" +
      "canvas{width:100%;display:block;border-radius:12px;touch-action:none}.dpad{display:grid;grid-template-columns:repeat(3,58px);grid-template-rows:repeat(3,58px);gap:6px;justify-content:center;margin-top:10px;user-select:none;-webkit-user-select:none}" +
      ".dpad button{border:0;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font-size:22px;touch-action:none}.dpad button.held{background:#ffc83d;color:#222}.up{grid-column:2;grid-row:1}.left{grid-column:1;grid-row:2}.right{grid-column:3;grid-row:2}.down{grid-column:2;grid-row:3}" +
      ".row{display:flex;gap:8px;align-items:center;margin-top:8px}.row span{flex:1;font-size:14px}button.r{border:0;border-radius:12px;background:#ffc83d;color:#222;font-weight:800;padding:10px 16px;min-height:44px;cursor:pointer}";
    return "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + title + "</title>\n<style>" + css + "</style>\n</head>\n<body>\n" +
      "<h1>" + title + "</h1>\n<p>Made by explorer " + U.esc(bp.explorerNickname) + " in Canon Spark Creator Workshop. Arrow keys, WASD, or the pad.</p>\n" +
      "<div class=\"stage\"><div id=\"host\"></div>" + (b.game === "boss_quiz" ? "" : "<div class=\"dpad\" id=\"pad\"><button class=\"up\" data-dir=\"up\" aria-label=\"Up\">&#9650;</button><button class=\"left\" data-dir=\"left\" aria-label=\"Left\">&#9664;</button><button class=\"right\" data-dir=\"right\" aria-label=\"Right\">&#9654;</button><button class=\"down\" data-dir=\"down\" aria-label=\"Down\">&#9660;</button></div>") +
      "<div class=\"row\"><span id=\"status\"></span><button class=\"r\" id=\"restart\">Restart</button></div></div>\n" +
      "<p>Reality Anchor: AI can make mistakes. Test your game and check facts with a grown-up.</p>\n" +
      "<script>\n/* Canon Spark mini-game engine (self-contained, offline). */\n" + window.SparkGamesFactory.toString() + "\n" +
      "var BLUEPRINT = " + data + ";\n" +
      "(function(){var G=SparkGamesFactory(),host=document.getElementById('host'),status=document.getElementById('status'),game;" +
      "var hooks={onStatus:function(t){status.textContent=t;},onEnd:function(w,m){status.textContent=(w?'Victory! ':'')+m;}};" +
      "if(BLUEPRINT.game==='boss_quiz'){game=G.quiz(host,BLUEPRINT.cfg,hooks);}else{var c=document.createElement('canvas');host.appendChild(c);game=BLUEPRINT.game==='maze_runner'?G.maze(c,BLUEPRINT.cfg,hooks):G.space(c,BLUEPRINT.cfg,hooks);" +
      "G.bindDpad(document.getElementById('pad'),function(){return game;});window.addEventListener('resize',function(){game.fit();});}" +
      "document.getElementById('restart').onclick=function(){game.restart();};})();\n<\/script>\n</body>\n</html>\n";
  }

  Spark.wings.workshop = { render: render, blueprint: blueprint, codexPrompt: codexPrompt, standaloneHTML: standaloneHTML, markdownCard: markdownCard, newBuild: newBuild, exportBuild: exportBuild, _ws: ws };
})();
