/* UI shell: router, nav, profile bar, toasts, and modals. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, $ = U.$;

  var WINGS = [
    { id: "home", name: "Base", icon: "\uD83C\uDFE0", color: "#e9ecff" },
    { id: "gym", name: "AI Gym", icon: "\uD83C\uDFCB\uFE0F", color: "#fff3cf", blurb: "Train 5 AI muscles: prompts, truth checks, loops, steps, and teamwork." },
    { id: "labs", name: "Science Labs", icon: "\uD83E\uDDEA", color: "#c9f5ea", blurb: "Ask sharp questions, run live sims, and bust myths." },
    { id: "learn", name: "Home Learning", icon: "\uD83D\uDCDA", color: "#ffe3ec", blurb: "Jump to Math Studio, Science Studio, and the Learning Library." },
    { id: "workshop", name: "Creator Workshop", icon: "\uD83C\uDFAE", color: "#e4dcff", blurb: "Mod real mini-games, or code your own ideas in Open Build." },
    { id: "chat", name: "Ask Chat", icon: "\uD83D\uDCAC", color: "#d6f1f5", blurb: "Ask big questions and power up your prompts." }
  ];

  var current = null;
  var cleanup = null;

  var UI = Spark.ui = {
    WINGS: WINGS,

    toast: function (msg, kind) {
      var z = $("#toastZone");
      var t = document.createElement("div");
      t.className = "toast" + (kind ? " " + kind : "");
      t.textContent = msg;
      z.appendChild(t);
      while (z.children.length > 2) z.removeChild(z.firstChild);
      setTimeout(function () { t.remove(); }, 2800);
    },
    celebrate: function (msg) {
      UI.toast(msg);
      var bar = $("#profileBtn");
      if (bar) { bar.classList.remove("wiggle"); void bar.offsetWidth; bar.classList.add("wiggle"); }
    },

    openModal: function (html, opts) {
      var bd = $("#modalBackdrop"), m = $("#modal");
      m.className = "modal" + (opts && opts.wide ? " wide" : "");
      m.innerHTML = html;
      bd.hidden = false;
      UI._modalClose = opts && opts.onClose;
      var f = m.querySelector("[autofocus], input, button");
      if (f) setTimeout(function () { f.focus(); }, 30);
      return m;
    },
    closeModal: function () {
      $("#modalBackdrop").hidden = true;
      $("#modal").innerHTML = "";
      var fn = UI._modalClose; UI._modalClose = null;
      if (fn) fn();
    },
    confirm: function (title, body, okLabel) {
      return new Promise(function (resolve) {
        var m = UI.openModal('<h2 id="modalTitle">' + U.esc(title) + '</h2><p>' + U.esc(body) + '</p><div class="row"><button class="btn danger" data-ok>' + U.esc(okLabel || "Yes") + '</button><button class="btn ghost" data-no>Cancel</button></div>');
        m.querySelector("[data-ok]").onclick = function () { UI.closeModal(); resolve(true); };
        m.querySelector("[data-no]").onclick = function () { UI.closeModal(); resolve(false); };
      });
    },

    ring: function (pct, label) {
      return '<div class="ring" style="--p:' + Math.round(pct) + '" role="img" aria-label="' + U.esc(label || (Math.round(pct) + " percent")) + '"><span>' + Math.round(pct) + '%</span></div>';
    },

    peekBanner: function () {
      if (!Spark.store.isPeek()) return "";
      return '<div class="banner peek" role="note"><span style="font-size:1.6rem">\uD83D\uDC40</span><div style="flex:1"><b>Sneak Peek for Grade ' + U.esc(Spark.store.grade()) + '!</b> Full K to 2 adventures are coming soon. For now you are previewing Grade 3 missions. Ask a grown-up to help you read.</div><button class="btn sm gold" data-switch-g3>Switch to Grade 3</button></div>';
    },
    bindPeek: function (root) {
      U.$$("[data-switch-g3]", root).forEach(function (b) {
        b.onclick = function () { Spark.store.setProfile({ grade: "3" }); UI.renderProfile(); UI.go(current || "home", true); UI.toast("Grade 3 unlocked. Have fun!"); };
      });
    },

    renderProfile: function () {
      var S = Spark.store, st = S.state;
      var bar = $("#profileBar"), nav = $("#wingNav");
      if (!S.hasProfile()) { bar.hidden = true; nav.hidden = true; return; }
      bar.hidden = false; nav.hidden = false;
      var av = S.avatar(st.profile.avatar);
      $("#profileBtn").innerHTML = '<span class="av" style="background:' + av.bg + '">' + av.e + '</span><span class="nick">' + U.esc(st.profile.nick) + '</span>';
      var ri = S.rankInfo();
      $("#rankName").textContent = ri.rank.icon + " " + ri.rank.name;
      $("#xpText").textContent = st.xp + " XP" + (ri.next ? " / " + ri.next.xp : "");
      $("#xpFill").style.width = ri.pct + "%";
      $("#xpTrack").setAttribute("aria-valuenow", String(ri.pct));
      $("#gradeSelect").value = S.grade();
    },

    renderNav: function () {
      var nav = $("#wingNav");
      nav.innerHTML = WINGS.map(function (w) {
        return '<button type="button" data-wing="' + w.id + '"' + (w.id === current ? ' aria-current="page"' : "") + '><span class="ico" aria-hidden="true">' + w.icon + '</span>' + w.name + '</button>';
      }).join("");
      U.$$("button", nav).forEach(function (b) { b.onclick = function () { UI.go(b.getAttribute("data-wing")); }; });
    },

    go: function (id, force) {
      if (!Spark.store.hasProfile()) { id = "login"; }
      if (!force && location.hash.slice(1) !== id && id !== "login") { location.hash = id; return; }
      UI.show(id);
    },
    show: function (id) {
      var wing = Spark.wings[id] ? id : "home";
      if (!Spark.store.hasProfile()) wing = "login";
      if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
      current = wing;
      var view = $("#view");
      view.innerHTML = "";
      UI.renderProfile();
      UI.renderNav();
      var res = Spark.wings[wing].render(view);
      if (typeof res === "function") cleanup = res;
      UI.bindPeek(view);
      window.scrollTo(0, 0);
    },
    current: function () { return current; }
  };
})();
