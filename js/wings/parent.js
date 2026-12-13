/* PIN-gated Parent Deck: progress dashboard, content sources, Home Learning links, optional Live AI settings,
   backup export/import, PIN change, reset, and the Kid-Safety & Privacy Promise. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;

  function pinGate() {
    var entry = "";
    var m = UI.openModal('<h2 id="modalTitle">\uD83D\uDD12 Parent Deck</h2><p>Grown-ups only. Enter the 4-digit PIN.</p>' +
      (S.settings.pinChanged ? "" : '<div class="banner info small">First time? The starting PIN is <b>2468</b>. You can change it inside the Parent Deck.</div>') +
      '<div class="pin-dots" id="dots" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
      '<label class="sr-only" for="pinIn">PIN</label><input id="pinIn" class="input" inputmode="numeric" autocomplete="off" maxlength="4" style="max-width:200px;margin:0 auto;display:block;text-align:center;letter-spacing:8px;font-size:1.4rem" type="password">' +
      '<div class="pin-pad" style="margin-top:12px">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "OK"].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join("") + '</div>' +
      '<p class="small center" id="pinMsg" style="margin-top:10px"></p><div class="row" style="justify-content:center"><button class="btn ghost sm" id="pinCancel">Cancel</button></div>');
    var input = U.$("#pinIn", m);
    function sync() { entry = input.value.replace(/\D/g, "").slice(0, 4); input.value = entry; U.$$("#dots span", m).forEach(function (d, i) { d.classList.toggle("on", i < entry.length); }); if (entry.length === 4) check(); }
    function check() {
      if (entry === S.settings.pin) { UI.closeModal(); openDeck(); }
      else { U.$("#pinMsg", m).textContent = "That PIN did not match. Try again."; input.value = ""; sync(); }
    }
    input.addEventListener("input", sync);
    U.$$("[data-k]", m).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-k");
        if (k === "C") input.value = ""; else if (k === "OK") { check(); return; } else input.value = (input.value + k).slice(0, 4);
        sync();
      };
    });
    U.$("#pinCancel", m).onclick = UI.closeModal;
  }

  function mastery() {
    var st = S.state;
    var rows = D.muscles.map(function (mu) {
      var all = D.missions.filter(function (m) { return m.muscle === mu.id; });
      var done = all.filter(function (m) { return st.gym[m.id] != null; }).length;
      return '<div class="trait"><span>' + mu.icon + ' ' + U.esc(mu.name) + '</span><div class="mini"><div style="width:' + (all.length ? done / all.length * 100 : 0) + '%"></div></div><span>' + done + '/' + all.length + '</span></div>';
    }).join("");
    var labs = D.labs.map(function (l) {
      var r = st.labs[l.id] || {}, n = ["question", "sim", "myth"].filter(function (k) { return r[k]; }).length;
      return '<div class="trait"><span>' + (l.icon || "") + ' ' + U.esc(l.title.replace(/ Lab$/, "")) + '</span><div class="mini"><div style="width:' + (n / 3 * 100) + '%"></div></div><span>' + n + '/3</span></div>';
    }).join("");
    return { gym: rows, labs: labs };
  }

  function openDeck() {
    var st = S.state, set = S.settings, s = S.stats(), mm = mastery(), ri = S.rankInfo(), cs = Spark.curriculum.status;
    var ev = st.safetyEvents || {};
    var m = UI.openModal(
      '<div class="row"><h2 id="modalTitle" style="margin:0">\uD83D\uDEE1\uFE0F Parent Deck</h2><span class="spacer"></span><button class="btn ghost sm" id="pdClose">Close</button></div>' +
      '<p class="muted small">Everything here is stored only in this browser. No accounts, no servers, no tracking.</p>' +

      '<h3>Explorer progress</h3>' +
      (st.profile ? '<p>Explorer <b>' + U.esc(st.profile.nick) + '</b>, Grade ' + U.esc(st.profile.grade) + ', rank <b>' + ri.rank.name + '</b>.</p>' : '<p>No explorer yet.</p>') +
      '<div class="grid grid-4">' + [["XP", s.xp], ["Missions done", s.missions], ["Labs done", s.labs + "/" + D.labs.length], ["Builds saved", s.builds], ["Badges", s.badges], ["Chat questions", s.chats], ["Best Prompt Power", s.bestPrompt], ["Myth cards right", s.mythRight]].map(function (x) { return '<div class="stat"><b>' + x[1] + '</b>' + x[0] + '</div>'; }).join("") + '</div>' +
      '<div class="grid grid-2" style="margin-top:12px"><div class="card"><h4>AI Gym mastery</h4>' + mm.gym + '</div><div class="card"><h4>Lab progress</h4>' + mm.labs + '</div></div>' +
      '<div class="card small" style="margin-top:12px"><b>Safety redirects in Ask Chat:</b> personal info ' + (ev.pii || 0) + ', unsafe topics ' + (ev.unsafe_scary || 0) + ', health questions ' + ((ev.medical || 0) + (ev.health || 0)) + ', homework shortcuts ' + (ev.homework_dump || 0) + '. Message text is never saved.</div>' +

      '<h3 style="margin-top:20px">Content sources</h3><p class="small">' + (cs.files.length ? "Curriculum loaded: " + cs.files.map(U.esc).join(", ") + ". Gym missions from curriculum: " + cs.gymCurriculum + ". Labs: " + cs.labsCurriculum + ". Chat Q&A entries: " + cs.qaEntries + ". Workshop games: " + cs.workshopCurriculum + "." : "Using built-in content.") + ' Built-in missions stay available as bonus practice.</p>' +
      (cs.errors.length ? '<p class="small muted">Notes: ' + cs.errors.map(U.esc).join(" | ") + '</p>' : '') +

      '<h3 style="margin-top:20px">Home Learning links</h3><p class="small muted">Paste the web address for each studio (https) or a relative path like ../math-studio/. Leave blank to show a preview card.</p>' +
      D.studios.map(function (st2) { return '<div class="field" style="margin-bottom:8px"><label for="url_' + st2.id + '">' + st2.icon + ' ' + U.esc(st2.name) + '</label><input class="input" id="url_' + st2.id + '" value="' + U.esc(set.urls[st2.id] || "") + '" placeholder="Not linked yet" spellcheck="false"></div>'; }).join("") +
      '<button class="btn sm" id="saveUrls">Save links</button> <span class="small" id="urlMsg"></span>' +

      '<h3 style="margin-top:20px">Optional Live AI Mode</h3>' +
      '<div class="banner info small">Off by default and never required. Canon Spark works fully offline. If you turn this on, kid questions that pass the safety checks are sent to the endpoint you choose, using your key. The key is stored only in this browser and is never included in backup codes.</div>' +
      '<label class="row" style="margin:10px 0;font-weight:800"><input type="checkbox" id="liveOn"' + (set.live.enabled ? " checked" : "") + ' style="width:24px;height:24px"> Enable Live AI Mode</label>' +
      '<div class="grid grid-2"><div class="field"><label for="liveEp">Endpoint (chat completions style, https only)</label><input class="input" id="liveEp" value="' + U.esc(set.live.endpoint) + '" placeholder="Your endpoint address" spellcheck="false"></div>' +
      '<div class="field"><label for="liveModel">Model name (optional)</label><input class="input" id="liveModel" value="' + U.esc(set.live.model) + '" spellcheck="false"></div>' +
      '<div class="field"><label for="liveKey">API key (optional)</label><input class="input" id="liveKey" type="password" value="' + U.esc(set.live.key) + '" autocomplete="off"></div></div>' +
      '<div class="row" style="margin-top:8px"><button class="btn sm" id="saveLive">Save Live settings</button><button class="btn sm ghost" id="clearKey">Forget key</button><span class="small" id="liveMsg"></span></div>' +

      '<h3 style="margin-top:20px">Backup code</h3><p class="small muted">Move progress to another device. The code holds the nickname, XP, badges, progress, and saved builds. It never holds the PIN or any API key.</p>' +
      '<div class="row"><button class="btn sm" id="mkCode">Make backup code</button><button class="btn sm ghost" id="dlCode" disabled>Download as file</button><button class="btn sm ghost" id="cpCode" disabled>Copy</button></div>' +
      '<textarea class="input code-box" id="codeOut" rows="3" readonly placeholder="Your backup code appears here"></textarea>' +
      '<div class="field" style="margin-top:8px"><label for="codeIn">Restore from a code</label><textarea class="input code-box" id="codeIn" rows="3" placeholder="Paste a SPARK1 code"></textarea></div>' +
      '<button class="btn sm" id="restore">Restore progress</button> <span class="small" id="codeMsg"></span>' +

      '<h3 style="margin-top:20px">Change PIN</h3><div class="row"><input class="input" id="newPin" inputmode="numeric" maxlength="4" placeholder="New 4-digit PIN" style="max-width:200px" type="password" autocomplete="off"><button class="btn sm" id="savePin">Save PIN</button><span class="small" id="pinMsg2"></span></div>' +

      '<h3 style="margin-top:20px">Reset explorer data</h3><p class="small muted">Erases the explorer, XP, badges, progress, and saved builds on this device. Make a backup first if you want to keep them.</p><button class="btn sm danger" id="resetAll">Reset explorer data</button>' +

      '<h3 style="margin-top:20px">Kid-Safety & Privacy Promise</h3><ul class="small">' +
      '<li>No accounts, no ads, no trackers, no analytics. Nothing leaves this device unless you turn on Live AI Mode.</li>' +
      '<li>Explorers use fun nicknames. The app never asks for real names, schools, addresses, or phone numbers, and Ask Chat blocks personal info.</li>' +
      '<li>No health or medical advice. Those questions are redirected to a trusted grown-up.</li>' +
      '<li>No open-web links for kids. Studio links appear only when a grown-up adds them here.</li>' +
      '<li>Reality Anchor everywhere: kids learn that AI can be wrong and practice checking facts.</li>' +
      '<li>No dark patterns: XP is never taken away, and there are no streak penalties or pushy timers outside of optional game rules.</li></ul>',
      { wide: true });

    U.$("#pdClose", m).onclick = UI.closeModal;
    U.$("#saveUrls", m).onclick = function () {
      var bad = [];
      D.studios.forEach(function (st2) { var v = U.$("#url_" + st2.id, m).value.trim(); if (v && !Spark.isSafeLink(v)) bad.push(st2.name); else set.urls[st2.id] = v; });
      S.saveSettings();
      U.$("#urlMsg", m).textContent = bad.length ? "Check the address for: " + bad.join(", ") : "Saved!";
    };
    U.$("#saveLive", m).onclick = function () {
      var ep = U.$("#liveEp", m).value.trim(), on = U.$("#liveOn", m).checked;
      if (on && !/^https:\/\/[^\s"'<>]+$/i.test(ep)) { U.$("#liveMsg", m).textContent = "Please enter an https endpoint first."; return; }
      set.live = { enabled: on, endpoint: ep, model: U.$("#liveModel", m).value.trim(), key: U.$("#liveKey", m).value.trim() };
      S.saveSettings();
      U.$("#liveMsg", m).textContent = on ? "Live mode is ON." : "Saved. Live mode is OFF.";
    };
    U.$("#clearKey", m).onclick = function () { set.live.key = ""; U.$("#liveKey", m).value = ""; S.saveSettings(); U.$("#liveMsg", m).textContent = "Key removed."; };
    var code = "";
    U.$("#mkCode", m).onclick = function () { code = S.exportCode(); U.$("#codeOut", m).value = code; U.$("#dlCode", m).disabled = false; U.$("#cpCode", m).disabled = false; UI.renderProfile(); };
    U.$("#dlCode", m).onclick = function () { U.download("canon-spark-backup.txt", code + "\n", "text/plain"); };
    U.$("#cpCode", m).onclick = function () { U.copyText(code).then(function (ok) { UI.toast(ok ? "Backup code copied." : "Select the code and copy it."); }); };
    U.$("#restore", m).onclick = function () {
      try { S.importCode(U.$("#codeIn", m).value); U.$("#codeMsg", m).textContent = "Restored!"; UI.renderProfile(); UI.show(UI.current() || "home"); }
      catch (e) { U.$("#codeMsg", m).textContent = e.message; }
    };
    U.$("#savePin", m).onclick = function () {
      var p = U.$("#newPin", m).value.trim();
      if (!/^\d{4}$/.test(p)) { U.$("#pinMsg2", m).textContent = "Use exactly 4 digits."; return; }
      set.pin = p; set.pinChanged = true; S.saveSettings(); U.$("#newPin", m).value = ""; U.$("#pinMsg2", m).textContent = "PIN updated.";
    };
    U.$("#resetAll", m).onclick = function () {
      UI.confirm("Reset explorer data?", "This erases progress and saved builds on this device. This cannot be undone.", "Reset").then(function (ok) {
        if (!ok) { openDeck(); return; }
        S.resetAll(); UI.toast("Explorer data reset."); location.hash = ""; UI.show("login");
      });
    };
  }

  Spark.parent = { open: pinGate, openDeck: openDeck };
  Spark.wings.parent = { render: function (view) { Spark.wings.home.render(view); pinGate(); } };
})();
