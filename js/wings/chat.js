/* Wing 5: Kid-Safe Ask Chat.
   Pipeline per message: 1) safety guards (first match wins) 2) homework coach 3) Q&A match (curriculum qaEntries, then built-in topics)
   4) friendly fallback. Optional Live Mode (parent-enabled in the Parent Deck) runs only AFTER the guards pass.
   The Prompt Power Meter scores text live as the kid types and never blocks sending. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;

  function normalize(text) {
    return " " + String(text || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  }
  function lowerRaw(text) { return String(text || "").toLowerCase().replace(/[\u2018\u2019]/g, "'"); }

  /* ---------- Safety ---------- */
  function patternHit(p, low) {
    try {
      if (p.type === "regex") return new RegExp(p.value, "i").test(low);
      return low.indexOf(String(p.value).toLowerCase()) >= 0;
    } catch (e) { return false; }
  }
  function checkGuards(text) {
    var low = lowerRaw(text), G = D.chatGuards || { order: [], guards: [] };
    var order = G.order && G.order.length ? G.order : G.guards.map(function (g) { return g.id; });
    for (var i = 0; i < order.length; i++) {
      var g = G.guards.filter(function (x) { return x.id === order[i]; })[0];
      if (g && (g.patterns || []).some(function (p) { return patternHit(p, low); })) return g;
    }
    return null;
  }
  Spark.safety = {
    check: checkGuards,
    isPII: function (text) {
      var low = lowerRaw(text), g = (D.chatGuards.guards || []).filter(function (x) { return x.id === "pii"; })[0];
      return !!(g && g.patterns.some(function (p) { return patternHit(p, low); }));
    }
  };

  /* ---------- Prompt Power Meter ---------- */
  function score(text) {
    var R = D.chatRubric, padded = normalize(text), low = lowerRaw(text);
    var words = padded.trim() ? padded.trim().split(" ") : [];
    var dims = R.dimensions.map(function (d) {
      var groups = {}, total = 0;
      (d.checks || []).forEach(function (c) {
        var pass = false;
        if (c.type === "minWords") pass = words.length >= c.n;
        else if (c.type === "anyPhrase") pass = (c.phrases || []).some(function (ph) { return padded.indexOf(" " + String(ph).toLowerCase()) >= 0; });
        else if (c.type === "regex") { try { pass = new RegExp(c.pattern, "i").test(low); } catch (e) { pass = false; } }
        else if (c.type === "contentWords") pass = words.filter(function (w) { return w.replace(/'/g, "").length >= 5; }).length >= c.n;
        if (!pass) return;
        if (c.group) groups[c.group] = Math.max(groups[c.group] || 0, c.points); else total += c.points;
      });
      Object.keys(groups).forEach(function (k) { total += groups[k]; });
      return { id: d.id, label: d.label, kidLabel: d.kidLabel, max: d.max || 25, pts: Math.min(d.max || 25, total) };
    });
    var sum = dims.reduce(function (n, d) { return n + d.pts; }, 0);
    var tier = (R.tiers || []).filter(function (t) { return sum >= t.min; }).pop() || { name: "", message: "" };
    var tip;
    if (!words.length) tip = R.emptyTip;
    else if (dims.every(function (d) { return d.pts >= 20; })) tip = tier.message;
    else {
      var order = R.tieOrder || [];
      var low2 = dims.slice().sort(function (a, b) { return a.pts - b.pts || (order.indexOf(a.id) - order.indexOf(b.id)); })[0];
      var lt = (R.liveTips || {})[low2.id] || {};
      tip = low2.pts < 10 ? lt.low : low2.pts < 20 ? lt.mid : lt.high;
      tip = tip || "Add one more detail to power up!";
    }
    return { total: sum, dims: dims, tier: tier, tip: tip };
  }

  /* ---------- Matching ---------- */
  function matchQA(text) {
    var padded = normalize(text), best = null;
    (D.chatQA || []).forEach(function (q, idx) {
      var sc = 0, n = 0;
      q.keywords.forEach(function (k) { var kw = String(k).toLowerCase(); if (padded.indexOf(" " + kw) >= 0) { sc += kw.indexOf(" ") >= 0 ? 2 : 1; n++; } });
      if (sc >= 2 && (!best || sc > best.sc || (sc === best.sc && n > best.n))) best = { q: q, sc: sc, n: n, idx: idx };
    });
    return best ? best.q : null;
  }
  function matchTopic(text) {
    var padded = normalize(text), best = null;
    D.chatTopics.forEach(function (t) {
      var sc = 0;
      t.keys.forEach(function (k) { if (padded.indexOf(" " + k + " ") >= 0) sc += k.indexOf(" ") >= 0 ? 2 : 1; });
      if (t.id === "brain-why") sc = Math.min(sc, 0.5);
      if (sc > 0 && (!best || sc > best.sc)) best = { t: t, sc: sc };
    });
    return best ? best.t : null;
  }
  var pendingMath = null;
  function mathCoach(text) {
    var low = lowerRaw(text);
    if (pendingMath && /^\s*-?\d+(\.\d+)?\s*$/.test(low)) {
      var guess = Number(low), p = pendingMath;
      if (Math.abs(guess - p.answer) < 1e-9) { pendingMath = null; return { text: "\u2705 Yes! " + p.expr + " = " + p.answer + ". You solved it yourself. That is real brain power! Want to try a harder one?" }; }
      return { text: "Not quite yet, and that is okay! Try this: " + p.hint + " What do you get now?" };
    }
    var m = low.match(/(\d{1,4})\s*(x|\*|times|\+|plus|-|minus|\/|divided by)\s*(\d{1,4})/);
    if (!m) return null;
    var a = Number(m[1]), b = Number(m[3]), op = m[2], ans, hint, strat;
    if (op === "x" || op === "*" || op === "times") { ans = a * b; strat = "Break it apart! Try " + a + " x " + (b > 10 ? (b - b % 10) + " plus " + a + " x " + (b % 10) : b + " as " + b + " groups of " + a) + "."; hint = "Skip count by " + a + ", " + b + " times."; op = "x"; }
    else if (op === "+" || op === "plus") { ans = a + b; strat = "Make a ten or add the tens first, then the ones."; hint = "Add the tens, then add the ones."; op = "+"; }
    else if (op === "-" || op === "minus") { ans = a - b; strat = "Count up from " + b + " to " + a + ", or take away tens first."; hint = "How far is it from " + b + " up to " + a + "?"; op = "-"; }
    else { if (b === 0) return { text: "Dividing by zero is a math mystery that does not work! Try a different number." }; ans = Math.round(a / b * 100) / 100; strat = "Think: how many groups of " + b + " fit into " + a + "? Use a times fact you know."; hint = b + " times what number gets close to " + a + "?"; op = "/"; }
    pendingMath = { expr: a + " " + op + " " + b, answer: ans, hint: hint };
    return { text: "Math coach time! I will not just give the answer, but here is a strategy: " + strat + " Type your answer as a number and I will check it." };
  }

  /* ---------- Live Mode (optional, parent supplied) ---------- */
  var history = [];
  function liveAsk(text) {
    var L = S.settings.live;
    var sys = "You are Canon Spark, a kind helper for kids in grades 3 to 5. Use short, simple sentences. Never ask for or repeat personal information. Do not give health or medical advice; tell the child to ask a parent. Avoid scary or unsafe topics. Coach homework with hints instead of answers. If you are not sure, say so. End by reminding the child to double-check facts with a book or a grown-up.";
    var msgs = [{ role: "system", content: sys }].concat(history.slice(-6), [{ role: "user", content: text }]);
    var headers = { "Content-Type": "application/json" };
    if (L.key) headers.Authorization = "Bearer " + L.key;
    return fetch(L.endpoint, { method: "POST", headers: headers, body: JSON.stringify({ model: L.model || undefined, messages: msgs, max_tokens: 300 }), referrerPolicy: "no-referrer", credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (j) {
        var out = j.reply || j.answer || (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || (j.content && j.content[0] && j.content[0].text) || j.output_text || "";
        out = String(out).replace(/\u2014|\u2013/g, ", ").trim();
        if (!out) throw new Error("empty");
        if (checkGuards(out)) out = "I found an answer, but it did not pass the kid-safety check, so I will not show it. Let's ask a different question!";
        return out;
      });
  }

  /* ---------- UI ---------- */
  var warnedPII = false;
  function render(view) {
    var R = D.chatRubric;
    view.innerHTML = UI.peekBanner() +
      '<div style="margin:10px 0 14px"><h1>\uD83D\uDCAC Kid-Safe Ask Chat</h1><p class="muted">Ask big questions! Watch your Prompt Power Meter grow as you type. ' + (S.settings.live.enabled && S.settings.live.endpoint ? '<span class="pill teal">Live mode on (set by a grown-up)</span>' : '<span class="pill">Offline curiosity notebook</span>') + '</p></div>' +
      '<div class="chat-wrap"><div><div class="chat-log" id="log" aria-live="polite"></div>' +
      '<div class="row" style="margin-top:10px" id="starters">' + D.chatStarters.slice(0, 8).map(function (s, i) { return '<button class="chip small" data-start="' + i + '">' + U.esc(s) + '</button>'; }).join("") + '</div>' +
      '<div class="chat-input"><label for="ask" class="sr-only">Your question</label><textarea class="input" id="ask" maxlength="300" placeholder="Type your question here..." rows="2"></textarea><button class="btn teal" id="send">Send</button></div>' +
      '<div id="piiWarn"></div></div>' +
      '<div class="stack"><div class="card"><div class="row"><h3 style="margin:0">\u26A1 Prompt Power</h3><span class="spacer"></span><b id="pScore">0</b>/100</div>' +
      '<div class="meter-bar" style="margin-top:8px" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="Prompt Power" id="pMeter"><div class="meter-fill" id="pFill"></div></div>' +
      '<p class="small" style="margin:6px 0"><b id="pTier"></b></p><div id="traits"></div><div class="banner info small" style="margin-top:10px" id="pTip"></div>' +
      '<div class="row" style="margin-top:10px">' + (R.chips || []).map(function (c, i) { return '<button class="chip small" data-ins="' + i + '">+ ' + U.esc(c.label) + '</button>'; }).join("") + '</div></div>' +
      ((R.examples || []).length ? '<div class="card"><h3>\uD83D\uDD27 Prompt glow-ups</h3>' + R.examples.slice(0, 3).map(function (e) { return '<p class="small"><span class="pill">Before</span> ' + U.esc(e.before) + '<br><span class="pill teal">After</span> ' + U.esc(e.after) + '</p>'; }).join("") + '</div>' : '') +
      '<div class="banner anchor small">\u2693 ' + U.esc(D.chatAnchor) + '</div>' +
      '<div class="card small muted">\uD83D\uDEE1\uFE0F Safety promise: chats stay on this device. Never share your real name, address, school, phone, or passwords. If something feels wrong, tell a grown-up.</div></div></div>';

    var log = U.$("#log", view), ask = U.$("#ask", view);
    addBot(log, { text: "Hi " + S.state.profile.nick + "! I am your curiosity helper. Ask me about space, volcanoes, animals, robots, coding, math tricks, and more. Tip: clear, specific questions get the best answers!" });
    function meter() {
      var sc = score(ask.value);
      U.$("#pScore", view).textContent = sc.total;
      U.$("#pFill", view).style.width = sc.total + "%";
      U.$("#pMeter", view).setAttribute("aria-valuenow", String(sc.total));
      U.$("#pTier", view).textContent = ask.value.trim() ? sc.tier.name : "";
      U.$("#traits", view).innerHTML = sc.dims.map(function (d) { return '<div class="trait" title="' + U.esc(d.kidLabel || "") + '"><span>' + U.esc(d.label) + '</span><div class="mini"><div style="width:' + (d.pts / d.max * 100) + '%"></div></div><span>' + d.pts + '</span></div>'; }).join("");
      U.$("#pTip", view).textContent = "\uD83D\uDCA1 " + sc.tip;
      var pii = ask.value && Spark.safety.isPII(ask.value);
      if (pii) warnedPII = true;
      U.$("#piiWarn", view).innerHTML = pii ? '<div class="banner peek small" style="margin-top:8px">\uD83E\uDD2B That looks like personal info. Explorers keep names, addresses, schools, and phone numbers private!</div>' : "";
      return sc;
    }
    ask.addEventListener("input", meter);
    ask.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
    U.$("#send", view).onclick = send;
    U.$$("[data-start]", view).forEach(function (b) { b.onclick = function () { ask.value = D.chatStarters[+b.getAttribute("data-start")]; meter(); ask.focus(); }; });
    U.$$("[data-ins]", view).forEach(function (b) { b.onclick = function () { var c = R.chips[+b.getAttribute("data-ins")]; ask.value = (ask.value.trim() + " " + c.insert).trim(); meter(); ask.focus(); }; });
    meter();

    function send() {
      var text = ask.value.trim();
      if (!text) { UI.toast("Type a question first!"); return; }
      var sc = score(text);
      var guard = checkGuards(text);
      ask.value = ""; meter();
      if (guard) {
        addKid(log, guard.id === "pii" ? "(private info hidden)" : text);
        var ev = S.state.safetyEvents = S.state.safetyEvents || {};
        ev[guard.id] = (ev[guard.id] || 0) + 1; S.save();
        var rd = guard.redirect || {};
        addBot(log, { title: rd.title, text: rd.message, steps: rd.coachingSteps, follow: rd.suggestedNext, safety: true });
        return;
      }
      addKid(log, text);
      S.state.chatCount += 1; S.state.bestPrompt = Math.max(S.state.bestPrompt, sc.total); S.save();
      if (warnedPII) { S.award("safe-explorer"); warnedPII = false; }
      if (sc.total >= 80) S.award("power-prompt");
      if (sc.tier && sc.tier.xpFirstTime) S.once("tier:" + (sc.tier.id || sc.tier.name), sc.tier.xpFirstTime, sc.tier.name + " prompt");
      UI.renderProfile();
      var L = S.settings.live;
      if (L.enabled && L.endpoint) {
        var thinking = addBot(log, { text: "Thinking..." });
        liveAsk(text).then(function (out) {
          thinking.remove(); history.push({ role: "user", content: text }, { role: "assistant", content: out });
          addBot(log, { text: out, anchor: D.chatAnchor, live: true });
        }, function () { thinking.remove(); offline(text, true); });
      } else offline(text, false);
    }
    function offline(text, liveFailed) {
      var note = liveFailed ? "(Live mode is not answering right now, so here is my offline notebook.) " : "";
      var mc = mathCoach(text);
      if (mc) { addBot(log, { text: note + mc.text, anchor: "Reality Anchor: check your answer by working it out a second way." }); return; }
      var q = matchQA(text);
      if (q) { addBot(log, { text: note + q.answer, follow: q.tryAskingNext ? [q.tryAskingNext] : [], check: q.realityAnchorCheck }); return; }
      var t = matchTopic(text);
      if (t) {
        var extra = S.playGrade() >= 5 && t.deeper ? "\n\nGo deeper: " + t.deeper : "";
        addBot(log, { text: note + t.answer + extra, follow: t.follow, anchor: D.chatAnchor });
        return;
      }
      var fb = D.chatFallback, padded = normalize(text);
      var sug = (fb.suggestions || []).filter(function (s) { return (s.keywords || []).some(function (k) { return padded.indexOf(" " + k) >= 0; }); })[0] || fb.defaultSuggestion;
      addBot(log, { title: fb.title, text: note + fb.message, steps: fb.howToRephrase, suggestion: sug, anchor: fb.realityAnchorReminder });
    }
  }
  function addKid(log, text) {
    var el = document.createElement("div"); el.className = "msg kid"; el.textContent = text;
    log.appendChild(el); log.scrollTop = log.scrollHeight;
  }
  function addBot(log, o) {
    var el = document.createElement("div");
    el.className = "msg bot" + (o.safety ? " safety" : "");
    var html = (o.title ? "<b>" + U.esc(o.title) + "</b>\n" : "") + U.esc(o.text || "");
    if (o.steps && o.steps.length) html += "<ul style=\"margin:6px 0 0 18px;padding:0;white-space:normal\">" + o.steps.map(function (s) { return "<li>" + U.esc(s) + "</li>"; }).join("") + "</ul>";
    if (o.check) html += '<span class="anchor"><b>Check it for real:</b> ' + U.esc(o.check) + "</span>";
    else if (o.anchor) html += '<span class="anchor">' + U.esc(o.anchor) + "</span>";
    el.innerHTML = html;
    var follow = (o.follow || []).filter(Boolean);
    if (follow.length || o.suggestion) {
      var f = document.createElement("div"); f.className = "follow";
      follow.slice(0, 3).forEach(function (q) {
        var b = document.createElement("button"); b.className = "chip"; b.textContent = q;
        b.onclick = function () { var a = document.getElementById("ask"); if (a) { a.value = q; a.dispatchEvent(new Event("input")); a.focus(); } };
        f.appendChild(b);
      });
      if (o.suggestion) {
        var s = o.suggestion, lab = s.labId && D.labs.filter(function (l) { return l.id === s.labId; })[0];
        var mission = s.missionId && D.missions.filter(function (m) { return m.id === "cur:" + s.missionId || m.id === s.missionId; })[0];
        if (lab) { var lb = document.createElement("button"); lb.className = "chip"; lb.textContent = "\uD83E\uDDEA Open " + lab.title; lb.onclick = function () { location.hash = "labs"; setTimeout(function () { Spark.wings.labs.open(document.getElementById("view"), lab.id); }, 30); }; f.appendChild(lb); }
        if (mission) { var mb = document.createElement("button"); mb.className = "chip"; mb.textContent = "\uD83C\uDFCB\uFE0F Try: " + mission.title; mb.onclick = function () { location.hash = "gym"; setTimeout(function () { Spark.wings.gym.play(document.getElementById("view"), mission.id); }, 30); }; f.appendChild(mb); }
      }
      el.appendChild(f);
    }
    log.appendChild(el); log.scrollTop = log.scrollHeight;
    return el;
  }

  Spark.wings.chat = { render: render, score: score, matchQA: matchQA, matchTopic: matchTopic, checkGuards: checkGuards };
})();
