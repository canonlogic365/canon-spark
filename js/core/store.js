/* Explorer profile, XP, ranks, badges, and backup codes. Everything lives in this browser's localStorage. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util;
  var KEY = "canonSpark.explorer.v1";
  var SKEY = "canonSpark.settings.v1";

  var RANKS = [
    { name: "Spark Scout", xp: 0, icon: "\u2728" },
    { name: "Circuit Seeker", xp: 120, icon: "\uD83D\uDD0C" },
    { name: "Prompt Pilot", xp: 300, icon: "\uD83D\uDE80" },
    { name: "Lab Captain", xp: 600, icon: "\uD83E\uDDEA" },
    { name: "Co-Builder Legend", xp: 1000, icon: "\uD83C\uDFC6" }
  ];

  var AVATARS = [
    { id: "rocket", label: "Rocket", e: "\uD83D\uDE80", bg: "#ffe3c2" },
    { id: "robot", label: "Robot", e: "\uD83E\uDD16", bg: "#d9e4ff" },
    { id: "owl", label: "Owl", e: "\uD83E\uDD89", bg: "#f1e4d4" },
    { id: "astronaut", label: "Astronaut", e: "\uD83E\uDDD1\u200D\uD83D\uDE80", bg: "#e4dcff" },
    { id: "dino", label: "Dino", e: "\uD83E\uDD95", bg: "#d6f5d6" },
    { id: "fox", label: "Fox", e: "\uD83E\uDD8A", bg: "#ffe0cc" },
    { id: "star", label: "Star", e: "\u2B50", bg: "#fff3c4" },
    { id: "telescope", label: "Telescope", e: "\uD83D\uDD2D", bg: "#d6f1f5" },
    { id: "octopus", label: "Octopus", e: "\uD83D\uDC19", bg: "#ffd9e8" },
    { id: "volcano", label: "Volcano", e: "\uD83C\uDF0B", bg: "#ffd6cc" }
  ];

  var BADGES = [
    { id: "first-step", name: "First Spark", icon: "\u26A1", desc: "Finish your first mission." },
    { id: "prompt-craft", name: "Prompt Crafter", icon: "\uD83C\uDFAF", desc: "Finish 3 Prompt Craft missions." },
    { id: "truth-detector", name: "Glitch Spotter", icon: "\uD83D\uDD0D", desc: "Finish 3 Truth Detector missions." },
    { id: "iteration-loop", name: "Loop Master", icon: "\uD83D\uDD01", desc: "Finish 3 Iteration Loop missions." },
    { id: "break-it-down", name: "Step Builder", icon: "\uD83E\uDDF1", desc: "Finish 3 Break It Down missions." },
    { id: "co-builder", name: "Team Captain", icon: "\uD83E\uDD1D", desc: "Finish 3 Co-Builder missions." },
    { id: "streak-3", name: "Hot Streak", icon: "\uD83D\uDD25", desc: "Get 3 perfect answers in a row." },
    { id: "streak-7", name: "Super Streak", icon: "\u2604\uFE0F", desc: "Get 7 perfect answers in a row." },
    { id: "first-lab", name: "Lab Rookie", icon: "\uD83E\uDDEA", desc: "Finish all 3 steps of a lab." },
    { id: "all-labs", name: "Science Star", icon: "\uD83C\uDF1F", desc: "Finish all 6 labs." },
    { id: "myth-buster", name: "Myth Buster", icon: "\uD83D\uDCA5", desc: "Get 10 myth or fact cards right." },
    { id: "first-build", name: "Game Maker", icon: "\uD83C\uDFAE", desc: "Save your first game build." },
    { id: "exporter", name: "Co-Build Ready", icon: "\uD83D\uDCE6", desc: "Export a build to share with a grown-up." },
    { id: "power-prompt", name: "Power Prompter", icon: "\uD83D\uDCAA", desc: "Send a chat question with 80+ Prompt Power." },
    { id: "safe-explorer", name: "Safe Explorer", icon: "\uD83D\uDEE1\uFE0F", desc: "Keep your private info private." },
    { id: "warmup", name: "Warm-Up Whiz", icon: "\uD83E\uDDE0", desc: "Finish a Home Learning warm-up." },
    { id: "backup", name: "Backup Hero", icon: "\uD83D\uDCBE", desc: "Make a backup code." },
    { id: "legend", name: "Co-Builder Legend", icon: "\uD83C\uDFC6", desc: "Reach the top rank." }
  ];

  function blank() {
    return {
      v: 1,
      profile: null,
      xp: 0,
      badges: {},
      gym: {},
      labs: {},
      home: {},
      builds: [],
      streak: 0,
      bestStreak: 0,
      mythRight: 0,
      chatCount: 0,
      bestPrompt: 0,
      once: {},
      created: Date.now()
    };
  }
  function blankSettings() {
    return {
      pin: "2468",
      pinChanged: false,
      urls: { math: "", science: "", library: "" },
      live: { enabled: false, endpoint: "", key: "", model: "" }
    };
  }

  var state = Object.assign(blank(), U.store.get(KEY, {}));
  var settings = Object.assign(blankSettings(), U.store.get(SKEY, {}));
  settings.urls = Object.assign(blankSettings().urls, settings.urls || {});
  settings.live = Object.assign(blankSettings().live, settings.live || {});

  var listeners = [];
  function save() { U.store.set(KEY, state); listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* keep going */ } }); }
  function saveSettings() { U.store.set(SKEY, settings); }

  function rankFor(xp) {
    var r = RANKS[0], next = null;
    for (var i = 0; i < RANKS.length; i++) { if (xp >= RANKS[i].xp) { r = RANKS[i]; next = RANKS[i + 1] || null; } }
    var pct = next ? Math.round(((xp - r.xp) / (next.xp - r.xp)) * 100) : 100;
    return { rank: r, next: next, pct: pct, index: RANKS.indexOf(r) };
  }

  var Store = Spark.store = {
    RANKS: RANKS, AVATARS: AVATARS, BADGES: BADGES,
    get state() { return state; },
    get settings() { return settings; },
    onChange: function (fn) { listeners.push(fn); },
    save: save,
    saveSettings: saveSettings,
    hasProfile: function () { return !!(state.profile && state.profile.nick); },
    setProfile: function (p) {
      state.profile = Object.assign({ nick: "", avatar: "rocket", grade: "3" }, state.profile || {}, p);
      save();
    },
    avatar: function (id) { return AVATARS.filter(function (a) { return a.id === id; })[0] || AVATARS[0]; },
    grade: function () { return state.profile ? String(state.profile.grade) : "3"; },
    /* K, 1, 2 preview Grade 3 content in Stage 1. */
    playGrade: function () { var g = parseInt(Store.grade(), 10); return (isNaN(g) || g < 3) ? 3 : Math.min(5, g); },
    isPeek: function () { var g = parseInt(Store.grade(), 10); return isNaN(g) || g < 3; },
    rankInfo: function () { return rankFor(state.xp); },

    addXP: function (n, reason) {
      if (!n) return;
      var before = rankFor(state.xp).index;
      state.xp += n;
      var after = rankFor(state.xp);
      save();
      Spark.ui && Spark.ui.toast("+" + n + " XP" + (reason ? ": " + reason : ""), "xp");
      if (after.index > before) {
        Spark.ui && Spark.ui.celebrate("Rank up! You are now a " + after.rank.name + " " + after.rank.icon);
        if (after.index === RANKS.length - 1) Store.award("legend");
      }
    },
    award: function (id) {
      if (state.badges[id]) return false;
      var b = BADGES.filter(function (x) { return x.id === id; })[0];
      if (!b) return false;
      state.badges[id] = Date.now();
      save();
      Spark.ui && Spark.ui.toast("New badge: " + b.icon + " " + b.name);
      return true;
    },
    streakHit: function (perfect) {
      if (perfect) {
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        if (state.streak >= 3) Store.award("streak-3");
        if (state.streak >= 7) Store.award("streak-7");
      } else { state.streak = 0; }
      save();
    },

    /* Gym mission result: stores best stars (0 to 3). Returns XP actually earned (repeat play gives a small bonus). */
    completeMission: function (mission, stars) {
      var prev = state.gym[mission.id];
      var first = prev == null;
      state.gym[mission.id] = Math.max(prev || 0, stars);
      save();
      /* XP once per mission, never taken away (curriculum xpEvents rule). Replays are free practice. */
      var xp = first ? (mission.xp || 30) : 0;
      if (xp) Store.addXP(xp, "Mission complete"); else Spark.ui && Spark.ui.toast("Practice complete! Great job.");
      Store.award("first-step");
      Store.streakHit(stars === 3);
      var muscleDone = Object.keys(state.gym).filter(function (id) { return id.indexOf(mission.muscle + ":") === 0; }).length;
      if (muscleDone >= 3) Store.award(mission.muscle);
      return xp;
    },
    labStep: function (labId, step, xp) {
      var rec = state.labs[labId] = state.labs[labId] || {};
      if (rec[step]) return false;
      rec[step] = Date.now();
      save();
      Store.addXP(xp || 15, "Lab step");
      if (rec.question && rec.sim && rec.myth) {
        Store.award("first-lab");
        var labs = Spark.data.labs || [];
        var all = labs.length && labs.every(function (l) { var r = state.labs[l.id]; return r && r.question && r.sim && r.myth; });
        if (all) Store.award("all-labs");
      }
      return true;
    },
    labDone: function (labId) { var r = state.labs[labId]; return !!(r && r.question && r.sim && r.myth); },
    mythRight: function () { state.mythRight += 1; save(); if (state.mythRight >= 10) Store.award("myth-buster"); },
    /* One-time XP events keyed by id (myth cards, prompt tiers, first builds, exports). */
    once: function (key, xp, reason) {
      state.once = state.once || {};
      if (state.once[key]) return false;
      state.once[key] = Date.now();
      save();
      if (xp) Store.addXP(xp, reason);
      return true;
    },

    /* Builds */
    saveBuild: function (build) {
      var i = state.builds.findIndex(function (b) { return b.id === build.id; });
      build.updated = Date.now();
      if (i >= 0) state.builds[i] = build; else state.builds.unshift(build);
      state.builds = state.builds.slice(0, 30);
      save();
      Store.award("first-build");
      Store.once("build:" + build.game, 15, "First " + (build.title || "game") + " saved");
    },
    deleteBuild: function (id) { state.builds = state.builds.filter(function (b) { return b.id !== id; }); save(); },

    /* Backup codes: progress only. The PIN and any parent API key never go into a code. */
    exportCode: function () {
      var payload = {
        v: 1, p: state.profile, x: state.xp, b: state.badges, g: state.gym, l: state.labs, h: state.home,
        bu: state.builds, o: state.once || {}, s: [state.streak, state.bestStreak, state.mythRight, state.chatCount, state.bestPrompt]
      };
      var body = U.toB64(JSON.stringify(payload));
      Store.award("backup");
      return "SPARK1-" + U.hash4(body) + "-" + body;
    },
    importCode: function (code) {
      var c = String(code || "").replace(/\s+/g, "");
      var m = c.match(/^SPARK1-([0-9a-f]{4})-([A-Za-z0-9_-]+)$/);
      if (!m) throw new Error("That does not look like a Canon Spark backup code.");
      if (U.hash4(m[2]) !== m[1]) throw new Error("The code looks incomplete. Try copying the whole thing again.");
      var p = JSON.parse(U.fromB64(m[2]));
      var fresh = blank();
      fresh.profile = p.p && p.p.nick ? { nick: String(p.p.nick).replace(/[^A-Za-z0-9]/g, "").slice(0, 18), avatar: p.p.avatar || "rocket", grade: String(p.p.grade || "3") } : null;
      fresh.xp = Math.max(0, parseInt(p.x, 10) || 0);
      fresh.badges = p.b || {}; fresh.gym = p.g || {}; fresh.labs = p.l || {}; fresh.home = p.h || {};
      fresh.builds = Array.isArray(p.bu) ? p.bu : [];
      fresh.once = p.o || {};
      var s = p.s || [];
      fresh.streak = s[0] || 0; fresh.bestStreak = s[1] || 0; fresh.mythRight = s[2] || 0; fresh.chatCount = s[3] || 0; fresh.bestPrompt = s[4] || 0;
      state = fresh;
      save();
      return true;
    },
    resetAll: function () { state = blank(); save(); },

    stats: function () {
      var labsDone = Object.keys(state.labs).filter(function (k) { return Store.labDone(k); }).length;
      return {
        xp: state.xp,
        missions: Object.keys(state.gym).length,
        labs: labsDone,
        labSteps: Object.keys(state.labs).reduce(function (n, k) { return n + Object.keys(state.labs[k]).length; }, 0),
        builds: state.builds.length,
        badges: Object.keys(state.badges).length,
        chats: state.chatCount,
        bestPrompt: state.bestPrompt,
        bestStreak: state.bestStreak,
        mythRight: state.mythRight
      };
    }
  };
})();
