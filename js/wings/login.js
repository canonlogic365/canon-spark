/* Explorer Login, profile editor, and Base dashboard. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui;

  var ADJ = ["Cosmic", "Turbo", "Brave", "Sparky", "Jolly", "Galaxy", "Mighty", "Clever", "Zippy", "Lucky", "Rocket", "Pixel", "Sunny", "Thunder", "Nova", "Quantum"];
  var NOUN = ["Otter", "Comet", "Falcon", "Panda", "Gecko", "Nebula", "Koala", "Robot", "Dolphin", "Tiger", "Wombat", "Meteor", "Penguin", "Lynx", "Narwhal", "Quasar"];
  function genNick() { return U.pick(ADJ) + U.pick(NOUN) + U.randInt(10, 99); }
  function cleanNick(s) { return String(s || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 18); }

  /* Looks like a real first-plus-last name typed together, e.g. two capitalized words joined. We only warn, kindly. */
  function looksLikeRealName(raw) { return /^[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}$/.test(String(raw).trim()); }

  function profileForm(root, opts) {
    var p = S.state.profile || {};
    var state = { nick: p.nick || genNick(), avatar: p.avatar || "rocket", grade: p.grade || "3" };
    root.innerHTML =
      '<div class="stack">' +
      '<div class="field"><label for="nickInput">Explorer nickname</label>' +
      '<div class="row"><input id="nickInput" class="input" style="flex:1;min-width:180px" maxlength="18" autocomplete="off" spellcheck="false" value="' + U.esc(state.nick) + '">' +
      '<button class="btn gold" type="button" id="nickGen">\uD83C\uDFB2 New idea</button></div>' +
      '<p class="small muted" id="nickHelp">Pick a fun explorer nickname. Never use your real full name! Letters and numbers only.</p></div>' +
      '<div class="field"><span class="lbl">Choose your explorer badge</span><div class="avatar-grid" id="avGrid"></div></div>' +
      '<div class="field"><span class="lbl">Your grade band</span><div class="row" id="gradeRow"></div>' +
      '<p class="small muted">Grades 3, 4, and 5 are fully playable. K, 1, and 2 get a Sneak Peek of Grade 3 for now.</p></div>' +
      '<div class="row"><button class="btn teal" type="button" id="saveProfile">' + (opts.edit ? "Save my profile" : "\uD83D\uDE80 Start exploring!") + '</button>' +
      (opts.edit ? '<button class="btn ghost" type="button" id="cancelProfile">Cancel</button>' : '<button class="link-btn" type="button" id="importLink">Have a backup code? Bring your progress</button>') +
      '</div></div>';

    var nickInput = U.$("#nickInput", root);
    function renderAv() {
      U.$("#avGrid", root).innerHTML = S.AVATARS.map(function (a) {
        return '<button type="button" class="avatar-opt" data-av="' + a.id + '" aria-pressed="' + (a.id === state.avatar) + '"><span class="av" style="background:' + a.bg + '">' + a.e + '</span>' + a.label + '</button>';
      }).join("");
      U.$$("[data-av]", root).forEach(function (b) { b.onclick = function () { state.avatar = b.getAttribute("data-av"); renderAv(); }; });
    }
    function renderGrades() {
      U.$("#gradeRow", root).innerHTML = ["K", "1", "2", "3", "4", "5"].map(function (g) {
        var peek = g === "K" || +g < 3;
        return '<button type="button" class="chip" data-g="' + g + '" aria-pressed="' + (g === String(state.grade)) + '">Grade ' + g + (peek ? ' <span class="pill gold">Peek</span>' : '') + '</button>';
      }).join("");
      U.$$("[data-g]", root).forEach(function (b) { b.onclick = function () { state.grade = b.getAttribute("data-g"); renderGrades(); }; });
    }
    renderAv(); renderGrades();
    nickInput.addEventListener("input", function () {
      var raw = nickInput.value;
      var help = U.$("#nickHelp", root);
      if (looksLikeRealName(raw)) { help.textContent = "That looks like it might be a real name. Explorer nicknames keep you safe, so try a fun one like CosmicOtter42!"; help.style.color = "#9b1c20"; }
      else if (/[^A-Za-z0-9]/.test(raw)) { help.textContent = "Letters and numbers only. Spaces and symbols will be removed."; help.style.color = "#6b4700"; }
      else { help.textContent = "Pick a fun explorer nickname. Never use your real full name! Letters and numbers only."; help.style.color = ""; }
    });
    U.$("#nickGen", root).onclick = function () { nickInput.value = genNick(); nickInput.dispatchEvent(new Event("input")); };
    U.$("#saveProfile", root).onclick = function () {
      var raw = nickInput.value;
      var nick = cleanNick(raw);
      if (nick.length < 3) { UI.toast("Nicknames need at least 3 letters or numbers."); nickInput.focus(); return; }
      if (looksLikeRealName(raw)) { UI.toast("Let's use a fun nickname instead of a real name."); nickInput.focus(); return; }
      var isNew = !S.hasProfile();
      S.setProfile({ nick: nick, avatar: state.avatar, grade: String(state.grade) });
      if (isNew) { S.addXP(10, "Welcome aboard"); }
      opts.done && opts.done(isNew);
    };
    var cancel = U.$("#cancelProfile", root); if (cancel) cancel.onclick = function () { opts.cancel && opts.cancel(); };
    var imp = U.$("#importLink", root); if (imp) imp.onclick = function () { Spark.wings.login.importModal(); };
  }

  Spark.wings.login = {
    profileForm: profileForm,
    render: function (view) {
      view.innerHTML =
        '<section class="hero"><svg class="stars" width="220" height="160" viewBox="0 0 220 160" aria-hidden="true"><circle cx="40" cy="30" r="3" fill="#ffc83d"/><circle cx="120" cy="20" r="2" fill="#fff"/><circle cx="180" cy="60" r="4" fill="#ffc83d"/><circle cx="90" cy="90" r="2" fill="#fff"/><circle cx="160" cy="120" r="3" fill="#9ff0e0"/><circle cx="170" cy="40" r="26" fill="#3d42a8"/><ellipse cx="170" cy="40" rx="44" ry="9" fill="none" stroke="#ffc83d" stroke-width="3"/></svg>' +
        '<h1>Welcome, Explorer! \u2728</h1><p>Canon Spark is your lab for learning to direct, check, and build with AI. Make your explorer card to begin. It stays on this device only.</p></section>' +
        '<section class="card" style="margin-top:16px"><h2>Create your Explorer Card</h2><div id="pf"></div></section>';
      profileForm(U.$("#pf", view), { edit: false, done: function () { UI.renderProfile(); location.hash = "home"; UI.show("home"); } });
    },
    editModal: function () {
      var m = UI.openModal('<h2 id="modalTitle">Your Explorer Card</h2><div id="pfm"></div><hr style="margin:18px 0;border:0;border-top:1px solid #d9ddf5"><h3>Badges</h3><div class="badge-grid" id="bg"></div>', { wide: true });
      profileForm(U.$("#pfm", m), { edit: true, done: function () { UI.closeModal(); UI.show(UI.current() || "home"); UI.toast("Profile saved!"); }, cancel: UI.closeModal });
      U.$("#bg", m).innerHTML = Spark.wings.login.badgesHTML();
    },
    badgesHTML: function () {
      return S.BADGES.map(function (b) {
        var got = S.state.badges[b.id];
        return '<div class="badge' + (got ? "" : " locked") + '" title="' + U.esc(b.desc) + '"><span class="b-ico">' + b.icon + '</span>' + U.esc(b.name) + '<div class="small muted">' + U.esc(b.desc) + '</div></div>';
      }).join("");
    },
    importModal: function () {
      var m = UI.openModal('<h2 id="modalTitle">Bring your progress</h2><p>Paste the backup code you saved. It replaces the progress on this device.</p><textarea class="input code-box" id="impCode" rows="5" placeholder="SPARK1-..."></textarea><div class="row" style="margin-top:12px"><button class="btn teal" id="impGo">Load my progress</button><button class="btn ghost" id="impCancel">Cancel</button></div><p class="small muted" id="impMsg"></p>');
      U.$("#impCancel", m).onclick = UI.closeModal;
      U.$("#impGo", m).onclick = function () {
        try { S.importCode(U.$("#impCode", m).value); UI.closeModal(); UI.toast("Progress loaded. Welcome back!"); location.hash = "home"; UI.show("home"); }
        catch (e) { U.$("#impMsg", m).textContent = e.message; }
      };
    }
  };

  /* Base dashboard */
  Spark.wings.home = {
    render: function (view) {
      var st = S.state, ri = S.rankInfo(), stats = S.stats();
      var gymTotal = Spark.data.missions.filter(function (m) { return m.grades.indexOf(S.playGrade()) >= 0; }).length || 1;
      var gymDone = Spark.data.missions.filter(function (m) { return m.grades.indexOf(S.playGrade()) >= 0 && st.gym[m.id] != null; }).length;
      var labsTotal = Spark.data.labs.length || 1;
      var prog = {
        gym: Math.round(gymDone / gymTotal * 100), labs: Math.round(stats.labs / labsTotal * 100),
        learn: Math.min(100, Object.keys(st.home).length * 34), workshop: Math.min(100, stats.builds * 34), chat: Math.min(100, stats.chats * 10)
      };
      var av = S.avatar(st.profile.avatar);
      view.innerHTML = UI.peekBanner() +
        '<section class="hero" style="margin-top:12px"><div class="row"><span class="av" style="width:72px;height:72px;font-size:42px;background:' + av.bg + '">' + av.e + '</span>' +
        '<div style="flex:1;min-width:200px"><h1>Hi, ' + U.esc(st.profile.nick) + '!</h1><p>Rank: <b style="color:#ffc83d">' + ri.rank.icon + ' ' + ri.rank.name + '</b>' + (ri.next ? '. ' + (ri.next.xp - st.xp) + ' XP to ' + ri.next.name + '.' : '. You reached the top rank!') + '</p></div>' +
        UI.ring(ri.pct, "Progress to next rank") + '</div></section>' +
        '<div class="grid grid-4" style="margin-top:16px">' +
        stat("XP", stats.xp) + stat("Missions", stats.missions) + stat("Labs done", stats.labs) + stat("Badges", stats.badges) + '</div>' +
        '<h2 style="margin-top:22px">Pick a wing</h2><div class="grid grid-3">' +
        UI.WINGS.filter(function (w) { return w.id !== "home"; }).map(function (w) {
          return '<button class="card wing-card" type="button" data-go="' + w.id + '"><span class="big-ico" style="background:' + w.color + '">' + w.icon + '</span><h3>' + w.name + '</h3><p class="muted small">' + w.blurb + '</p><div class="meter" aria-label="' + prog[w.id] + ' percent explored"><div style="width:' + prog[w.id] + '%"></div></div></button>';
        }).join("") + '</div>' +
        '<div class="banner anchor" style="margin-top:18px">\u2693 Reality Anchor: AI can make mistakes. Explorers check facts in a book, a lab, or with a grown-up.</div>' +
        '<h2 style="margin-top:22px">Your badges</h2><div class="badge-grid">' + Spark.wings.login.badgesHTML() + '</div>';
      U.$$("[data-go]", view).forEach(function (b) { b.onclick = function () { UI.go(b.getAttribute("data-go")); }; });
      function stat(label, n) { return '<div class="stat"><b>' + n + '</b>' + label + '</div>'; }
    }
  };
})();
