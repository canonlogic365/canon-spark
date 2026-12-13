/* PIN-gated Parent Deck: progress dashboard, content sources, Home Learning links, optional Live AI settings,
   backup export/import, PIN change, reset, and the Kid-Safety & Privacy Promise. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui, D = Spark.data;

  /* ---------- Parent PIN ----------
     No PIN is ever shown on screen and there is no default. The first time, a grown-up answers a multi-step
     arithmetic check and then creates a 4-digit PIN (typed twice). Only a salted SHA-256 hash is stored.
     "Forgot PIN" offers one thing: a full reset of explorer data and Parent settings. It never opens the deck.
     This is a casual family gate on a shared device, not strong security: anyone who can open browser tools can erase it. */
  /* Lockout state lives in localStorage (pinFails, pinLockUntil) so reloading the page cannot clear it. */
  var LOCK_MS = 30000;
  function lockState() { return { fails: Number(S.settings.pinFails) || 0, until: Number(S.settings.pinLockUntil) || 0 }; }
  function setLock(fails, until) { S.settings.pinFails = fails; S.settings.pinLockUntil = until; S.saveSettings(); }
  function hashPin(pin, salt) { return U.sha256("canon-spark|" + salt + "|" + pin); }
  function weakPin(p) { return /^(\d)\1{3}$/.test(p) || "0123456789".indexOf(p) >= 0 || "9876543210".indexOf(p) >= 0; }
  function mathCheck() {
    var a = U.randInt(13, 19), b = U.randInt(6, 9), c2 = U.randInt(11, 39);
    return { q: "What is " + a + " x " + b + ", plus " + c2 + "?", ans: a * b + c2 };
  }
  function keypad(m, input, onSync, onOk) {
    U.$$("[data-k]", m).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-k");
        if (k === "C") input.value = ""; else if (k === "OK") { onOk(); return; } else input.value = (input.value + k).slice(0, 4);
        onSync();
      };
    });
  }
  var PAD = '<div class="pin-pad" style="margin-top:12px">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "OK"].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join("") + '</div>';

  function forgotPin() {
    var mc = mathCheck();
    var m = UI.openModal('<h2 id="modalTitle">Forgot the PIN?</h2><p>There is no way to look the PIN up or skip it. The only fix is a <b>full reset</b>. It erases the explorer, XP, badges, saved builds, Home Learning links, and Live AI settings on this device.</p>' +
      '<p><b>Grown-up check:</b> ' + U.esc(mc.q) + '</p><label class="sr-only" for="fpAns">Answer</label><input id="fpAns" class="input" inputmode="numeric" autocomplete="off" style="max-width:200px" maxlength="5">' +
      '<p class="small" id="fpMsg" role="alert"></p><div class="row"><button class="btn danger" id="fpGo">Continue to reset</button><button class="btn ghost" id="fpBack">Back</button></div>');
    U.$("#fpBack", m).onclick = pinGate;
    U.$("#fpGo", m).onclick = function () {
      if (String(U.$("#fpAns", m).value).trim() !== String(mc.ans)) { U.$("#fpMsg", m).textContent = "That is not right. This step is for grown-ups."; return; }
      UI.confirm("Erase everything on this device?", "This resets the explorer AND the Parent Deck settings, then lets a grown-up create a new PIN. It cannot be undone.", "Erase and reset").then(function (ok) {
        if (!ok) { pinGate(); return; }
        S.resetEverything(); UI.toast("Everything was reset."); location.hash = ""; UI.show("login");
      });
    };
  }

  function setupPin() {
    var mc = mathCheck();
    var m = UI.openModal('<h2 id="modalTitle">\uD83D\uDD12 Parent Deck setup</h2><p>Grown-ups only. First, a quick check.</p>' +
      '<p><b>' + U.esc(mc.q) + '</b></p><label class="sr-only" for="chkAns">Your answer</label><input id="chkAns" class="input" inputmode="numeric" autocomplete="off" style="max-width:200px" maxlength="5">' +
      '<p class="small" id="chkMsg" role="alert"></p><div class="row"><button class="btn" id="chkGo">Check</button><button class="btn ghost" id="chkCancel">Cancel</button></div>');
    var tries = 0;
    U.$("#chkCancel", m).onclick = UI.closeModal;
    U.$("#chkGo", m).onclick = function () {
      if (String(U.$("#chkAns", m).value).trim() === String(mc.ans)) { createPin(); return; }
      tries++; U.$("#chkMsg", m).textContent = "Not quite. This part is for grown-ups.";
      if (tries >= 2) setupPin();
    };
    U.$("#chkAns", m).addEventListener("keydown", function (ev) { if (ev.key === "Enter") U.$("#chkGo", m).click(); });
    U.$("#chkAns", m).focus();
  }
  function createPin() {
    var m = UI.openModal('<h2 id="modalTitle">Create a Parent PIN</h2><p>Pick 4 digits. You will type them twice. Write the PIN somewhere safe: it cannot be looked up later.</p>' +
      '<div class="field"><label for="np1">New PIN</label><input id="np1" class="input" type="password" inputmode="numeric" autocomplete="off" maxlength="4" style="max-width:200px"></div>' +
      '<div class="field"><label for="np2">Type it again</label><input id="np2" class="input" type="password" inputmode="numeric" autocomplete="off" maxlength="4" style="max-width:200px"></div>' +
      '<p class="small" id="npMsg" role="alert"></p><div class="row"><button class="btn teal" id="npSave">Save PIN</button><button class="btn ghost" id="npCancel">Cancel</button></div>');
    U.$("#npCancel", m).onclick = UI.closeModal;
    ["np1", "np2"].forEach(function (id) { U.$("#" + id, m).addEventListener("input", function (ev) { ev.target.value = ev.target.value.replace(/\D/g, "").slice(0, 4); }); });
    U.$("#npSave", m).onclick = function () {
      var a = U.$("#np1", m).value, b = U.$("#np2", m).value, msg = U.$("#npMsg", m);
      if (!/^\d{4}$/.test(a)) { msg.textContent = "Use exactly 4 digits."; return; }
      if (a !== b) { msg.textContent = "The two PINs do not match."; return; }
      if (weakPin(a)) { msg.textContent = "That PIN is too easy to guess. Try different digits."; return; }
      var salt = U.randomSalt();
      hashPin(a, salt).then(function (h) { S.settings.pinSalt = salt; S.settings.pinHash = h; S.saveSettings(); setLock(0, 0); UI.closeModal(); UI.toast("Parent PIN saved."); openDeck(); });
    };
    U.$("#np1", m).focus();
  }

  function pinGate() {
    if (!S.settings.pinHash) { setupPin(); return; }
    var entry = "", busy = false;
    var m = UI.openModal('<h2 id="modalTitle">\uD83D\uDD12 Parent Deck</h2><p>Grown-ups only. Enter your 4-digit PIN.</p>' +
      '<div class="pin-dots" id="dots" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
      '<label class="sr-only" for="pinIn">PIN</label><input id="pinIn" class="input" inputmode="numeric" autocomplete="off" maxlength="4" style="max-width:200px;margin:0 auto;display:block;text-align:center;letter-spacing:8px;font-size:1.4rem" type="password">' +
      PAD + '<p class="small center" id="pinMsg" style="margin-top:10px" role="alert"></p><div class="row" style="justify-content:center"><button class="btn ghost sm" id="pinCancel">Cancel</button><button class="link-btn" id="pinForgot" type="button">Forgot PIN?</button></div>');
    var input = U.$("#pinIn", m);
    function sync() { entry = input.value.replace(/\D/g, "").slice(0, 4); input.value = entry; U.$$("#dots span", m).forEach(function (d, i) { d.classList.toggle("on", i < entry.length); }); if (entry.length === 4) check(); }
    function check() {
      if (busy || entry.length !== 4) return;
      var now = Date.now(), ls = lockState();
      if (now < ls.until) { U.$("#pinMsg", m).textContent = "Too many tries. Wait " + Math.ceil((ls.until - now) / 1000) + " seconds."; input.value = ""; entry = ""; return; }
      busy = true;
      hashPin(entry, S.settings.pinSalt).then(function (h) {
        busy = false;
        if (h === S.settings.pinHash) { setLock(0, 0); UI.closeModal(); openDeck(); return; }
        var fails = ls.fails + 1;
        if (fails >= 5) { setLock(0, Date.now() + LOCK_MS); U.$("#pinMsg", m).textContent = "Too many tries. Please wait 30 seconds."; }
        else { setLock(fails, 0); U.$("#pinMsg", m).textContent = "That PIN did not match. Try again."; }
        input.value = ""; sync();
      });
    }
    input.addEventListener("input", sync);
    keypad(m, input, sync, check);
    U.$("#pinCancel", m).onclick = UI.closeModal;
    U.$("#pinForgot", m).onclick = forgotPin;
    var open = lockState();
    if (Date.now() < open.until) U.$("#pinMsg", m).textContent = "Too many tries. Wait " + Math.ceil((open.until - Date.now()) / 1000) + " seconds.";
    input.focus();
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

  function trustedNote() {
    var g = ((D.chatGuards && D.chatGuards.guards) || []).filter(function (x) { return x.id === "trusted_adult"; })[0];
    return (g && g.parentNote) || "Your explorer may have shared something that needs a trusted grown-up. Please check in kindly.";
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
      '<div class="card small" style="margin-top:12px"><b>Safety redirects in Ask Chat:</b> personal info ' + (ev.pii || 0) + ', unsafe topics ' + (ev.unsafe_scary || 0) + ', health questions ' + ((ev.medical || 0) + (ev.health || 0)) + ', homework shortcuts ' + (ev.homework_dump || 0) + ', needed a trusted grown-up ' + (ev.trusted_adult || 0) + '. Message text is never saved.' +
      ((ev.trusted_adult || 0) ? '<div class="banner info" style="margin-top:8px">' + U.esc(trustedNote()) + '</div>' : '') + '</div>' +

      '<h3 style="margin-top:20px">Content sources</h3><p class="small">' + (cs.files.length ? "Curriculum loaded: " + cs.files.map(U.esc).join(", ") + ". Gym missions from curriculum: " + cs.gymCurriculum + ". Labs: " + cs.labsCurriculum + ". Chat Q&A entries: " + cs.qaEntries + ". Workshop games: " + cs.workshopCurriculum + "." : "Using built-in content.") + ' Built-in missions stay available as bonus practice.</p>' +
      (cs.errors.length ? '<p class="small muted">Notes: ' + cs.errors.map(U.esc).join(" | ") + '</p>' : '') +

      '<h3 style="margin-top:20px">Home Learning links</h3><p class="small muted">Use a relative path like ../math-studio/ (same site), or an https web address you have checked yourself. Web addresses only work after you tick the approval box. Leave blank to show a preview card.</p>' +
      D.studios.map(function (st2) { return '<div class="field" style="margin-bottom:8px"><label for="url_' + st2.id + '">' + st2.icon + ' ' + U.esc(st2.name) + '</label><input class="input" id="url_' + st2.id + '" value="' + U.esc(set.urls[st2.id] || "") + '" placeholder="Not linked yet" spellcheck="false"></div>'; }).join("") +
      '<label class="check"><input type="checkbox" id="urlOk"> I checked these web addresses and I trust them for my explorer.</label>' +
      '<button class="btn sm" id="saveUrls">Save links</button> <span class="small" id="urlMsg" role="status"></span>' +

      '<h3 style="margin-top:20px">Advanced: Live AI Mode (off, and blocked by default)</h3>' +
      '<div class="banner info small">Canon Spark works fully offline and never needs this. Live mode is a hook for grown-ups who host the app themselves. This site ships with a security policy (connect-src self) that stops the browser from calling any other website, so Live mode cannot turn on until the site owner edits that policy in index.html to allow one endpoint. <b>If you turn it on, your explorer\'s questions leave this device and go to that endpoint.</b> Before anything is sent, every question is checked for private info, safety topics, health questions, and homework shortcuts. Blocked questions never leave the device. Replies are checked the same way, and a Reality Anchor note is added.</div>' +
      '<label class="check"><input type="checkbox" id="liveOn"' + (set.live.enabled ? " checked" : "") + '> Enable Live AI Mode (I understand questions will be sent to my endpoint)</label>' +
      '<div class="grid grid-2"><div class="field"><label for="liveEp">Endpoint (https only)</label><input class="input" id="liveEp" value="' + U.esc(set.live.endpoint) + '" placeholder="Your endpoint address" spellcheck="false"></div>' +
      '<div class="field"><label for="liveModel">Model name (optional)</label><input class="input" id="liveModel" value="' + U.esc(set.live.model) + '" spellcheck="false"></div>' +
      '<div class="field"><label for="liveKey">API key (optional, kept only in this browser)</label><input class="input" id="liveKey" type="password" value="' + U.esc(set.live.key) + '" autocomplete="off"></div></div>' +
      '<div class="row" style="margin-top:8px"><button class="btn sm" id="saveLive">Save Live settings</button><button class="btn sm ghost" id="clearKey">Forget key</button><span class="small" id="liveMsg" role="status"></span></div>' +

      '<h3 style="margin-top:20px">Backup code</h3><p class="small muted">Move progress to another device. The code holds the nickname, XP, badges, progress, and saved builds. It never holds the PIN or any API key.</p>' +
      '<div class="row"><button class="btn sm" id="mkCode">Make backup code</button><button class="btn sm ghost" id="dlCode" disabled>Download as file</button><button class="btn sm ghost" id="cpCode" disabled>Copy</button></div>' +
      '<textarea class="input code-box" id="codeOut" rows="3" readonly placeholder="Your backup code appears here"></textarea>' +
      '<div class="field" style="margin-top:8px"><label for="codeIn">Restore from a code</label><textarea class="input code-box" id="codeIn" rows="3" placeholder="Paste a SPARK1 code"></textarea></div>' +
      '<button class="btn sm" id="restore">Restore progress</button> <span class="small" id="codeMsg"></span>' +

      '<h3 style="margin-top:20px">Change PIN</h3><div class="row"><input class="input" id="newPin" inputmode="numeric" maxlength="4" placeholder="New 4-digit PIN" aria-label="New PIN" style="max-width:200px" type="password" autocomplete="off"><input class="input" id="newPin2" inputmode="numeric" maxlength="4" placeholder="Type it again" aria-label="New PIN again" style="max-width:200px" type="password" autocomplete="off"><button class="btn sm" id="savePin">Save PIN</button><span class="small" id="pinMsg2" role="status"></span></div>' +

      '<h3 style="margin-top:20px">Reset explorer data</h3><p class="small muted">Erases the explorer, XP, badges, progress, and saved builds on this device. Make a backup first if you want to keep them.</p><button class="btn sm danger" id="resetAll">Reset explorer data</button>' +

      '<h3 style="margin-top:20px">Kid-Safety & Privacy Promise</h3><ul class="small">' +
      '<li>No accounts, no ads, no trackers, no analytics. Nothing leaves this device. Live AI Mode is off and blocked by the site security policy unless a site owner changes it.</li>' +
      '<li>Explorers use fun nicknames. The app never asks for real names, schools, addresses, or phone numbers, and Ask Chat blocks personal info.</li>' +
      '<li>No health or medical advice. Those questions are redirected to a trusted grown-up.</li>' +
      '<li>No open-web links for kids. Studio links appear only when a grown-up adds them here.</li>' +
      '<li>Reality Anchor everywhere: kids learn that AI can be wrong and practice checking facts.</li>' +
      '<li>No dark patterns: XP is never taken away, and there are no streak penalties or pushy timers outside of optional game rules.</li></ul>',
      { wide: true });

    U.$("#pdClose", m).onclick = UI.closeModal;
    U.$("#saveUrls", m).onclick = function () {
      var bad = [], hosts = [], needsOk = false, vals = {};
      D.studios.forEach(function (st2) {
        var v = U.$("#url_" + st2.id, m).value.trim(), h = Spark.linkHost(v);
        if (v && !Spark.isSafeLink(v, h ? [h] : [])) bad.push(st2.name);
        else { vals[st2.id] = v; if (h) { hosts.push(h); needsOk = true; } }
      });
      if (bad.length) { U.$("#urlMsg", m).textContent = "Check the address for: " + bad.join(", ") + ". Use https or a relative path."; return; }
      if (needsOk && !U.$("#urlOk", m).checked) { U.$("#urlMsg", m).textContent = "Tick the approval box to save web addresses (" + hosts.join(", ") + ")."; return; }
      D.studios.forEach(function (st2) { set.urls[st2.id] = vals[st2.id] || ""; });
      set.approvedHosts = hosts; S.saveSettings();
      U.$("#urlMsg", m).textContent = "Saved!";
    };
    U.$("#saveLive", m).onclick = function () {
      var ep = U.$("#liveEp", m).value.trim(), on = U.$("#liveOn", m).checked, msg = U.$("#liveMsg", m);
      var keep = { endpoint: ep, model: U.$("#liveModel", m).value.trim(), key: U.$("#liveKey", m).value.trim() };
      if (!on) { set.live = Object.assign({ enabled: false }, keep); S.saveSettings(); msg.textContent = "Saved. Live mode is OFF."; return; }
      var chk = Spark.live.check(ep);
      if (!chk.ok) { set.live = Object.assign({ enabled: false }, keep); S.saveSettings(); U.$("#liveOn", m).checked = false; msg.textContent = "Live mode stays OFF. " + chk.reason; return; }
      UI.confirm("Turn on Live AI Mode?", "Your explorer's questions that pass the safety checks will be sent to " + chk.host + ". Blocked questions are never sent. Only turn this on if you run and trust that endpoint.", "Yes, turn it on").then(function (ok) {
        if (ok) { set.live = Object.assign({ enabled: true }, keep); S.saveSettings(); UI.toast("Live mode is ON."); }
        openDeck();
      });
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
      var p = U.$("#newPin", m).value.trim(), p2 = U.$("#newPin2", m).value.trim(), msg = U.$("#pinMsg2", m);
      if (!/^\d{4}$/.test(p)) { msg.textContent = "Use exactly 4 digits."; return; }
      if (p !== p2) { msg.textContent = "The two PINs do not match."; return; }
      if (weakPin(p)) { msg.textContent = "That PIN is too easy to guess."; return; }
      var salt = U.randomSalt();
      hashPin(p, salt).then(function (h) { set.pinSalt = salt; set.pinHash = h; S.saveSettings(); U.$("#newPin", m).value = ""; U.$("#newPin2", m).value = ""; msg.textContent = "PIN updated."; });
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
