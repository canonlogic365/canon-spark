/* Wing 3: Home Learning Bridge. Cards for Math Studio, Science Studio, and Learning Library.
   Links are set by a grown-up in the Parent Deck (none by default). A built-in warm-up keeps the wing playable right away. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;
  /* Link rules: a relative path on this same site, or an https address whose host a grown-up approved in the Parent Deck.
     Plain http, other schemes, and addresses with a name or password inside are never allowed. */
  var REL_URL = /^(\.{1,2}\/|\/(?!\/))[A-Za-z0-9._~\/-]*$/;
  Spark.linkHost = function (u) {
    u = String(u || "").trim();
    if (!/^https:\/\//i.test(u)) return "";
    try { var p = new URL(u); return p.protocol === "https:" && !p.username && !p.password ? p.host.toLowerCase() : ""; } catch (e) { return ""; }
  };
  Spark.isSafeLink = function (u, approved) {
    u = String(u || "").trim();
    if (!u) return false;
    if (REL_URL.test(u)) return true;
    var h = Spark.linkHost(u);
    return !!h && (approved || S.settings.approvedHosts || []).indexOf(h) >= 0;
  };
  var wu = { subject: "math" };

  function render(view) {
    view.innerHTML = UI.peekBanner() +
      '<div style="margin:10px 0 14px"><h1>\uD83D\uDCDA Home Learning Bridge</h1><p class="muted">Your launch pad to Canon Logic Home Learning studios. A grown-up sets up the links in the Parent Deck.</p></div>' +
      '<div class="grid grid-3">' + D.studios.map(function (s) {
        var url = S.settings.urls[s.id], linked = Spark.isSafeLink(url);
        return '<div class="card stack" style="border-top:8px solid ' + s.color + '"><div class="row"><span class="big-ico" style="font-size:2.2rem;width:60px;height:60px;display:grid;place-items:center;border-radius:16px;background:' + s.color + '">' + s.icon + '</span><h3 style="margin:0">' + U.esc(s.name) + '</h3></div>' +
          '<p class="small">' + U.esc(s.desc) + '</p>' +
          (linked ? '<button class="btn teal" data-open="' + s.id + '">Launch ' + U.esc(s.name) + ' \u2197</button><span class="small muted">Opens ' + (Spark.linkHost(url) ? "a link on " + U.esc(Spark.linkHost(url)) : "a page on this site") + ' that your grown-up added.</span>'
            : '<span class="pill gold">Not linked yet</span><p class="small muted">Ask a grown-up to add this studio link in the Parent Deck. Until then, try the warm-up below!</p><button class="btn ghost" data-preview="' + s.id + '">Preview</button>') + '</div>';
      }).join("") + '</div>' +
      '<section class="card stack" style="margin-top:18px"><div class="row"><h2 style="margin:0">\uD83E\uDDE0 Warm-up Spark</h2><span class="spacer"></span><span class="pill">Grade ' + S.playGrade() + '</span></div>' +
      '<div class="row"><button class="chip" data-sub="math" aria-pressed="' + (wu.subject === "math") + '">\uD83E\uDDEE Math</button><button class="chip" data-sub="science" aria-pressed="' + (wu.subject === "science") + '">\uD83D\uDD2C Science</button></div><div id="wu"></div></section>' +
      '<div class="banner info small" style="margin-top:14px">\uD83D\uDD12 No real names or personal info are ever sent to a studio from here.</div>';
    U.$$("[data-open]", view).forEach(function (b) {
      b.onclick = function () { var u = S.settings.urls[b.getAttribute("data-open")]; if (Spark.isSafeLink(u)) window.open(u.trim(), "_blank", "noopener,noreferrer"); };
    });
    U.$$("[data-preview]", view).forEach(function (b) {
      b.onclick = function () {
        var s = D.studios.filter(function (x) { return x.id === b.getAttribute("data-preview"); })[0];
        var m = UI.openModal('<h2 id="modalTitle">' + s.icon + ' ' + U.esc(s.name) + ' preview</h2><p>' + U.esc(s.desc) + '</p><p class="small muted">This studio is part of the Canon Logic Home Learning family. When a grown-up adds its link in the Parent Deck, this card turns into a Launch button.</p><div class="row"><button class="btn" id="wuGo">Do a warm-up instead</button><button class="btn ghost" id="mClose">Close</button></div>');
        U.$("#mClose", m).onclick = UI.closeModal;
        U.$("#wuGo", m).onclick = function () { UI.closeModal(); wu.subject = s.id === "science" ? "science" : "math"; render(view); U.$("#wu", view).scrollIntoView({ behavior: "smooth" }); };
      };
    });
    U.$$("[data-sub]", view).forEach(function (b) { b.onclick = function () { wu.subject = b.getAttribute("data-sub"); render(view); }; });
    warmup(U.$("#wu", view));
    UI.bindPeek(view);
  }

  function warmup(el) {
    var g = S.playGrade(), qs = (D.warmups[wu.subject] || {})[g] || [], i = 0, right = 0;
    function show() {
      if (i >= qs.length) {
        var key = wu.subject + g;
        S.state.home[key] = Math.max(S.state.home[key] || 0, right); S.save();
        S.award("warmup");
        S.once("warmup:" + key, 15, "Warm-up complete");
        UI.renderProfile();
        el.innerHTML = '<div class="feedback good">\uD83C\uDF89 Warm-up done! You got ' + right + ' of ' + qs.length + '. Great brain stretch!</div><div class="row" style="margin-top:10px"><button class="btn" id="again">Play again</button></div>';
        U.$("#again", el).onclick = function () { i = 0; right = 0; show(); };
        return;
      }
      var q = qs[i], tried = false;
      el.innerHTML = '<p class="small muted">Question ' + (i + 1) + ' of ' + qs.length + '</p><h3>' + U.esc(q.q) + '</h3>' + q.options.map(function (o, j) { return '<button class="option" data-a="' + j + '">' + U.esc(o) + '</button>'; }).join("") + '<div id="wfb"></div>';
      U.$$("[data-a]", el).forEach(function (b) {
        b.onclick = function () {
          var j = +b.getAttribute("data-a");
          if (j === q.a) {
            if (!tried) right++;
            b.classList.add("correct"); U.$$("[data-a]", el).forEach(function (x) { x.disabled = true; });
            U.$("#wfb", el).innerHTML = '<div class="feedback good">\u2705 ' + U.esc(q.why) + '</div><div class="row" style="margin-top:10px"><button class="btn" id="nx">Next \u2192</button></div>';
            U.$("#nx", el).onclick = function () { i++; show(); };
          } else {
            tried = true; b.classList.add("wrong"); b.disabled = true;
            U.$("#wfb", el).innerHTML = '<div class="feedback try">\uD83E\uDD14 Not quite. Think it through and try again!</div>';
          }
        };
      });
    }
    if (!qs.length) { el.innerHTML = '<p class="muted">Warm-ups for this grade are coming soon.</p>'; return; }
    show();
  }

  Spark.wings.learn = { render: render };
})();
