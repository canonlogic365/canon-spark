/* Wing 1: AI Gym. Five muscles, grade-tuned missions, instant feedback, XP, and progress rings.
   Renders normalized mission kinds from js/data/adapter.js: choose, glitch, rounds, order, build. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;
  var ui = { muscle: null, showAll: false };

  function gradeMissions(muscle) {
    var g = S.playGrade();
    return D.missions.filter(function (m) { return m.muscle === muscle && (ui.showAll || m.grades.indexOf(g) >= 0); });
  }
  function muscleProgress(muscle) {
    var g = S.playGrade();
    var list = D.missions.filter(function (m) { return m.muscle === muscle && m.grades.indexOf(g) >= 0; });
    var done = list.filter(function (m) { return S.state.gym[m.id] != null; }).length;
    return { done: done, total: list.length, pct: list.length ? done / list.length * 100 : 0 };
  }

  function render(view) {
    if (!ui.muscle) ui.muscle = D.muscles[0].id;
    var mu = D.muscles.filter(function (m) { return m.id === ui.muscle; })[0] || D.muscles[0];
    var prog = muscleProgress(mu.id);
    var list = gradeMissions(mu.id);
    view.innerHTML = UI.peekBanner() +
      '<div class="row" style="margin:10px 0 14px"><div><h1>\uD83C\uDFCB\uFE0F AI Gym</h1><p class="muted">The Rosetta Stone for AI: train 5 muscles to direct, check, and build with AI. Grade ' + S.playGrade() + ' missions.</p></div></div>' +
      '<div class="muscle-tabs" role="tablist">' + D.muscles.map(function (m) {
        var p = muscleProgress(m.id);
        return '<button class="chip" role="tab" data-mu="' + m.id + '" aria-selected="' + (m.id === mu.id) + '" aria-pressed="' + (m.id === mu.id) + '">' + m.icon + ' ' + U.esc(m.name) + ' <span class="pill' + (p.done && p.done === p.total ? ' done' : '') + '">' + p.done + '/' + p.total + '</span></button>';
      }).join("") + '</div>' +
      '<section class="card" style="margin-top:14px;background:' + mu.color + '"><div class="row">' + UI.ring(prog.pct, mu.name + " progress") +
      '<div style="flex:1;min-width:200px"><h2>' + mu.icon + ' ' + U.esc(mu.name) + '</h2><p>' + U.esc(mu.tagline) + '</p>' + (mu.blurb ? '<p class="small">' + U.esc(mu.blurb) + '</p>' : '') +
      '<span class="pill gold">Habit: ' + U.esc(mu.habit) + '</span></div></div></section>' +
      '<div class="row" style="margin:14px 0 8px"><h3 style="margin:0">Missions</h3><span class="spacer"></span><label class="row small"><input type="checkbox" id="showAll"' + (ui.showAll ? " checked" : "") + '> Show all grades</label></div>' +
      '<div class="mission-list">' + (list.length ? list.map(function (m) {
        var stars = S.state.gym[m.id];
        return '<button class="mission-btn' + (stars != null ? " done" : "") + '" data-mission="' + U.esc(m.id) + '"><span style="font-size:1.6rem">' + (stars != null ? "\u2705" : mu.icon) + '</span><span style="flex:1"><b>' + U.esc(m.title) + '</b><br><span class="small muted">Grade ' + m.grades.join(", ") + (m.difficulty ? " | " + m.difficulty : "") + (m.source === "curriculum" ? " | Spark Curriculum" : " | Bonus practice") + '</span></span>' + (stars != null ? '<span aria-label="' + stars + ' stars">' + starStr(stars) + '</span>' : '') + '</button>';
      }).join("") : '<p class="muted">No missions for this grade yet. Turn on Show all grades.</p>') + '</div>' +
      '<div class="banner anchor" style="margin-top:16px">\u2693 Reality Anchor: Check facts, never trust blindly. AI can sound sure and still be wrong.</div>';
    U.$$("[data-mu]", view).forEach(function (b) { b.onclick = function () { ui.muscle = b.getAttribute("data-mu"); render(view); }; });
    U.$("#showAll", view).onchange = function (e) { ui.showAll = e.target.checked; render(view); };
    U.$$("[data-mission]", view).forEach(function (b) { b.onclick = function () { play(view, b.getAttribute("data-mission")); }; });
    UI.bindPeek(view);
  }
  function starStr(n) { var s = ""; for (var i = 0; i < 3; i++) s += i < n ? "\u2B50" : "\u2606"; return s; }

  function play(view, id) {
    var m = D.missions.filter(function (x) { return x.id === id; })[0];
    if (!m) return render(view);
    var mu = D.muscles.filter(function (x) { return x.id === m.muscle; })[0] || D.muscles[0];
    view.innerHTML = '<button class="btn ghost sm" id="back">\u2190 Back to ' + U.esc(mu.name) + '</button>' +
      '<section class="card stack" style="margin-top:12px"><div class="row"><span class="pill">' + mu.icon + ' ' + U.esc(mu.name) + '</span><span class="pill gold">Grade ' + m.grades.join(", ") + '</span>' + (m.xp ? '<span class="pill teal">' + m.xp + ' XP</span>' : '') + '</div>' +
      '<h2>' + U.esc(m.title) + '</h2><p>' + U.esc(m.intro) + '</p>' + (m.context ? '<p class="small muted">\uD83D\uDCA1 ' + U.esc(m.context) + '</p>' : '') +
      '<div id="stage"></div><div id="fb" aria-live="polite"></div></section>';
    U.$("#back", view).onclick = function () { render(view); };
    var stage = U.$("#stage", view), fbEl = U.$("#fb", view);
    var ctx = { m: m, tries: 0, stage: stage, fb: fbEl, finish: function () { finish(view, m, ctx.tries); } };
    ({ choose: playChoose, glitch: playGlitch, rounds: playRounds, order: playOrder, build: playBuild }[m.kind] || playChoose)(ctx);
  }

  function say(el, good, html) { el.innerHTML = '<div class="feedback ' + (good ? "good" : "try") + '" style="margin-top:12px">' + html + '</div>'; }

  function finish(view, m, tries) {
    var stars = tries === 0 ? 3 : (tries === 1 ? 2 : 1);
    var first = S.state.gym[m.id] == null;
    S.completeMission(m, stars);
    var next = gradeMissions(m.muscle).filter(function (x) { return x.id !== m.id && S.state.gym[x.id] == null; })[0];
    var box = U.html('<div class="card stack" style="margin-top:14px;border:2px solid #0c8a4f;background:#f3fdf7"><h3>\uD83C\uDF89 Mission complete! ' + starStr(stars) + '</h3>' +
      (m.onCorrect ? '<p>' + U.esc(m.onCorrect) + '</p>' : '<p>' + (stars === 3 ? "Perfect on your first try!" : "You kept going and figured it out. That is what real builders do!") + '</p>') +
      (m.ideal ? '<p class="small"><b>Model answer:</b> ' + U.esc(m.ideal) + '</p>' : '') +
      '<div class="banner anchor">\u2693 ' + U.esc(m.anchor || m.check || "Reality Anchor: AI can make mistakes. Check important facts in a book or with a grown-up.") + '</div>' +
      '<div class="row">' + (next ? '<button class="btn teal" id="nextM">Next mission \u2192</button>' : '') + '<button class="btn ghost" id="again">Play again</button><button class="btn ghost" id="toList">All missions</button></div></div>');
    U.$("#fb", view).appendChild(box);
    if (next) U.$("#nextM", box).onclick = function () { play(view, next.id); };
    U.$("#again", box).onclick = function () { play(view, m.id); };
    U.$("#toList", box).onclick = function () { render(view); };
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    UI.renderProfile();
    if (!first) { /* replay: no extra XP by design */ }
  }

  /* ----- choose ----- */
  function playChoose(ctx) {
    var m = ctx.m;
    ctx.stage.innerHTML = '<h3>' + U.esc(m.question || "Pick the best answer.") + '</h3>' + m.options.map(function (o, i) {
      return '<button class="option" data-i="' + i + '">' + U.esc(o.text) + '</button>';
    }).join("") + (m.coach ? '<p class="small muted">Coach tip: ' + U.esc(m.coach) + '</p>' : '');
    U.$$("[data-i]", ctx.stage).forEach(function (b) {
      b.onclick = function () {
        var o = m.options[+b.getAttribute("data-i")];
        if (o.correct) {
          b.classList.add("correct");
          U.$$("[data-i]", ctx.stage).forEach(function (x) { x.disabled = true; });
          say(ctx.fb, true, "\u2705 " + U.esc(o.fb || "Yes!"));
          ctx.finish();
        } else {
          b.classList.add("wrong"); b.disabled = true; ctx.tries++;
          say(ctx.fb, false, "\uD83E\uDD14 " + U.esc(o.fb || "Not quite.") + (m.onTryAgain ? "<br>" + U.esc(m.onTryAgain) : " Try another one!"));
        }
      };
    });
  }

  /* ----- glitch (single tap or multi-select + verify) ----- */
  function playGlitch(ctx) {
    var m = ctx.m, picked = {};
    var verifyDone = !m.verify;
    ctx.stage.innerHTML = '<p class="lbl">' + U.esc(m.instruction || (m.multi ? "Tap every sentence that might be a glitch, then press Check." : "Tap the sentence with the glitch.")) + '</p>' +
      '<div class="ai-bubble"><div class="small muted" style="margin-bottom:4px">\uD83E\uDD16 ' + U.esc(m.label || "What the AI said") + '</div>' +
      m.sentences.map(function (s, i) { return '<button class="sentence" data-s="' + i + '" aria-pressed="false">' + U.esc(s.text) + '</button> '; }).join("") + '</div>' +
      (m.multi ? '<div class="row" style="margin-top:12px"><button class="btn" id="checkG">\uD83D\uDD0D Check</button></div>' : '') + '<div id="notes" class="stack" style="margin-top:10px"></div><div id="verify"></div>';
    var notes = U.$("#notes", ctx.stage);
    U.$$("[data-s]", ctx.stage).forEach(function (b) {
      b.onclick = function () {
        var i = +b.getAttribute("data-s"), s = m.sentences[i];
        if (!m.multi) {
          if (s.glitch) {
            b.classList.add("correct"); U.$$("[data-s]", ctx.stage).forEach(function (x) { x.disabled = true; });
            say(ctx.fb, true, "\u2705 Glitch found! " + U.esc(s.fb || m.explain || "") + (m.check ? "<br><b>How to check:</b> " + U.esc(m.check) : ""));
            ctx.finish();
          } else { b.classList.add("wrong"); b.disabled = true; ctx.tries++; say(ctx.fb, false, "\uD83E\uDD14 " + U.esc(s.fb || "That one checks out.") + " Look for a fact that seems off."); }
          return;
        }
        picked[i] = !picked[i];
        b.setAttribute("aria-pressed", String(!!picked[i]));
        b.style.outline = picked[i] ? "3px solid #3d42a8" : "";
      };
    });
    var check = U.$("#checkG", ctx.stage);
    if (check) check.onclick = function () {
      var allRight = true;
      notes.innerHTML = "";
      m.sentences.forEach(function (s, i) {
        var b = U.$('[data-s="' + i + '"]', ctx.stage);
        var hit = !!picked[i];
        b.classList.remove("correct", "wrong");
        if (hit && s.glitch) b.classList.add("correct");
        if (hit !== s.glitch) { allRight = false; if (hit) b.classList.add("wrong"); }
        if (hit || s.glitch && allRight === false) { /* feedback below */ }
        if (hit) notes.insertAdjacentHTML("beforeend", '<div class="small">' + (s.glitch ? "\u2705 " : "\uD83E\uDD14 ") + U.esc(s.fb) + '</div>');
      });
      if (!allRight) {
        ctx.tries++;
        say(ctx.fb, false, U.esc(m.onTryAgain || "Close! Some glitches are still hiding, or a true sentence got flagged. Read each one again."));
        return;
      }
      U.$$("[data-s]", ctx.stage).forEach(function (x) { x.disabled = true; });
      check.disabled = true;
      ctx.fb.innerHTML = "";
      if (verifyDone) { say(ctx.fb, true, "\u2705 You found every glitch!"); ctx.finish(); return; }
      var v = m.verify, vEl = U.$("#verify", ctx.stage);
      vEl.innerHTML = '<h3 style="margin-top:14px">' + U.esc(v.question) + '</h3>' + v.options.map(function (o, i) { return '<button class="option" data-v="' + i + '">' + U.esc(o.text) + '</button>'; }).join("");
      U.$$("[data-v]", vEl).forEach(function (b) {
        b.onclick = function () {
          var o = v.options[+b.getAttribute("data-v")];
          if (o.correct) { b.classList.add("correct"); U.$$("[data-v]", vEl).forEach(function (x) { x.disabled = true; }); say(ctx.fb, true, "\u2705 " + U.esc(o.fb)); ctx.finish(); }
          else { b.classList.add("wrong"); b.disabled = true; ctx.tries++; say(ctx.fb, false, "\uD83E\uDD14 " + U.esc(o.fb)); }
        };
      });
    };
  }

  /* ----- rounds (iteration loop) ----- */
  function playRounds(ctx) {
    var m = ctx.m, r = 0;
    ctx.stage.innerHTML = '<div class="ai-bubble" id="draft"><div class="small muted">\uD83E\uDD16 AI helper, draft 1</div><div id="draftTxt" style="white-space:pre-wrap;font-weight:700"></div></div><div id="roundBox" style="margin-top:12px"></div>';
    U.$("#draftTxt", ctx.stage).textContent = m.draft;
    function showRound() {
      var rd = m.rounds[r], box = U.$("#roundBox", ctx.stage);
      box.innerHTML = '<h3>' + U.esc(rd.question) + '</h3>' + rd.options.map(function (o, i) { return '<button class="option" data-o="' + i + '">' + U.esc(o.text) + '</button>'; }).join("");
      U.$$("[data-o]", box).forEach(function (b) {
        b.onclick = function () {
          var o = rd.options[+b.getAttribute("data-o")];
          if (!o.correct) { b.classList.add("wrong"); b.disabled = true; ctx.tries++; say(ctx.fb, false, "\uD83E\uDD14 " + U.esc(o.fb)); return; }
          b.classList.add("correct");
          say(ctx.fb, true, "\u2705 " + U.esc(o.fb));
          var d = U.$("#draft", ctx.stage);
          d.querySelector(".small").textContent = "\uD83E\uDD16 AI helper, draft " + (r + 2);
          U.$("#draftTxt", ctx.stage).textContent = rd.result;
          d.classList.remove("wiggle"); void d.offsetWidth; d.classList.add("wiggle");
          r++;
          if (r < m.rounds.length) setTimeout(function () { ctx.fb.innerHTML = ""; showRound(); }, 900);
          else { U.$$("[data-o]", box).forEach(function (x) { x.disabled = true; }); ctx.finish(); }
        };
      });
    }
    showRound();
  }

  /* ----- order (break it down) ----- */
  function playOrder(ctx) {
    var m = ctx.m;
    var items = m.steps.map(function (t, i) { return { t: t, i: i }; });
    var order = U.shuffle(items);
    var guard = 0;
    while (order.every(function (x, k) { return x.i === k; }) && guard++ < 10) order = U.shuffle(items);
    function draw(marks) {
      ctx.stage.innerHTML = '<p class="lbl">' + U.esc(m.instruction || "Use the arrows to put the steps in a smart order.") + '</p><div id="olist">' +
        order.map(function (x, k) {
          var cls = marks ? (x.i === k ? " correct" : " wrong") : "";
          return '<div class="order-item' + cls + '"><span class="num">' + (k + 1) + '</span><span class="txt">' + U.esc(x.t) + (marks && m.stepFb && x.i === k && m.stepFb[x.i] ? '<br><span class="small muted">' + U.esc(m.stepFb[x.i]) + '</span>' : '') + '</span>' +
            '<button class="mv" data-up="' + k + '" aria-label="Move step up"' + (k === 0 ? " disabled" : "") + '>\u25B2</button><button class="mv" data-dn="' + k + '" aria-label="Move step down"' + (k === order.length - 1 ? " disabled" : "") + '>\u25BC</button></div>';
        }).join("") + '</div><div class="row"><button class="btn" id="checkO">\u2714 Check my order</button></div>' + (m.coach ? '<p class="small muted">Coach tip: ' + U.esc(m.coach) + '</p>' : '');
      U.$$("[data-up]", ctx.stage).forEach(function (b) { b.onclick = function () { var k = +b.getAttribute("data-up"); var t = order[k - 1]; order[k - 1] = order[k]; order[k] = t; draw(); }; });
      U.$$("[data-dn]", ctx.stage).forEach(function (b) { b.onclick = function () { var k = +b.getAttribute("data-dn"); var t = order[k + 1]; order[k + 1] = order[k]; order[k] = t; draw(); }; });
      U.$("#checkO", ctx.stage).onclick = function () {
        var right = order.filter(function (x, k) { return x.i === k; }).length;
        draw(true);
        if (right === order.length) {
          U.$$(".mv, #checkO", ctx.stage).forEach(function (x) { x.disabled = true; });
          say(ctx.fb, true, "\u2705 Perfect order! Big jobs really are just small steps.");
          ctx.finish();
        } else {
          ctx.tries++;
          say(ctx.fb, false, "\uD83E\uDD14 " + right + " of " + order.length + " steps are in the right spot (green). " + U.esc(m.onTryAgain || "Move the orange ones and check again!"));
          U.$$(".mv", ctx.stage).forEach(function (x) { x.addEventListener("click", function () { ctx.fb.innerHTML = ""; }); });
        }
      };
    }
    draw();
  }

  /* ----- build (prompt upgrade, card builder, co-builder) ----- */
  function playBuild(ctx) {
    var m = ctx.m, picks = {};
    function preview() {
      var allPicked = m.slots.every(function (s, i) { return picks[i] != null; });
      var text;
      if (m.template) {
        text = m.template.replace(/\{(\w+)\}/g, function (all, key) {
          var idx = m.slots.findIndex(function (s) { return s.id === key; });
          return idx >= 0 && picks[idx] != null ? m.slots[idx].options[picks[idx]].text : "___";
        });
      } else {
        text = (m.starter ? m.starter + " " : "") + m.slots.map(function (s, i) { return picks[i] != null ? s.options[picks[i]].text : "___"; }).join(", ") + ".";
      }
      return { text: text, all: allPicked };
    }
    function draw() {
      var p = preview();
      ctx.stage.innerHTML = (m.starter && m.template ? '<p class="small">Starting point: <i>"' + U.esc(m.starter) + '"</i></p>' : '') +
        m.slots.map(function (s, i) {
          return '<div class="slot"><span class="lbl">' + U.esc(s.label) + '</span>' + (s.helper ? ' <span class="small muted">' + U.esc(s.helper) + '</span>' : '') +
            '<div class="chips">' + s.options.map(function (o, j) { return '<button class="chip" data-slot="' + i + '" data-opt="' + j + '" aria-pressed="' + (picks[i] === j) + '">' + U.esc(o.text) + '</button>'; }).join("") + '</div></div>';
        }).join("") +
        '<p class="lbl">Your ' + (m.builder === "card_builder" || m.reply ? "mission card" : "prompt") + ':</p><div class="prompt-preview">' + U.esc(p.text) + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn teal" id="send"' + (p.all ? "" : " disabled") + '>\uD83D\uDE80 Send to AI teammate</button></div><div id="slotFb" class="stack" style="margin-top:10px"></div>' +
        (m.coach ? '<p class="small muted">Coach tip: ' + U.esc(m.coach) + '</p>' : '');
      U.$$("[data-slot]", ctx.stage).forEach(function (b) { b.onclick = function () { picks[+b.getAttribute("data-slot")] = +b.getAttribute("data-opt"); ctx.fb.innerHTML = ""; draw(); }; });
      U.$("#send", ctx.stage).onclick = function () {
        var best = 0, got = 0, fbHtml = "";
        m.slots.forEach(function (s, i) {
          var max = Math.max.apply(null, s.options.map(function (o) { return o.score; }));
          var o = s.options[picks[i]];
          best += max; got += o.score;
          var good = o.score === max;
          fbHtml += '<div class="small">' + (good ? "\u2705 " : "\uD83E\uDD14 ") + '<b>' + U.esc(s.label) + ':</b> ' + U.esc(o.fb || (good ? "Strong pick!" : "This one is fuzzy. Pick a clearer, more specific card.")) + '</div>';
        });
        U.$("#slotFb", ctx.stage).innerHTML = fbHtml;
        var pct = Math.round(got / best * 100);
        if (got === best) {
          U.$$("[data-slot], #send", ctx.stage).forEach(function (x) { x.disabled = true; });
          say(ctx.fb, true, "\u2705 Prompt power " + pct + "%! " + (m.reply ? '<div class="ai-bubble" style="margin-top:10px;font-weight:400"><div class="small muted">\uD83E\uDD16 AI teammate replies:</div>' + U.esc(m.reply) + '</div><p class="small" style="margin-top:8px">Your job now: check its facts and make the final call. You are the director!</p>' : ""));
          ctx.finish();
        } else {
          ctx.tries++;
          say(ctx.fb, false, "Prompt power " + pct + "%. " + U.esc(m.onTryAgain || "Swap the cards with a thinking face for clearer ones, then send again!"));
        }
      };
    }
    draw();
  }

  Spark.wings.gym = { render: render, play: play };
})();
