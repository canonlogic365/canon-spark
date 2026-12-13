/* Canon Spark mini-game engine: Space Arena, Maze Runner, Boss Quiz.
   Written as ONE self-contained factory function with no outside references, so the Creator Workshop can
   export a standalone playable HTML file by embedding SparkGamesFactory.toString(). Keep it dependency free. */
function SparkGamesFactory() {
  "use strict";

  function fitCanvas(canvas, W, H) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = canvas.clientWidth || W;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * H / W * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    return ctx;
  }
  function num(v, d) { var n = Number(v); return isNaN(n) ? d : n; }
  function has(twist, words) { var t = String(twist || "").toLowerCase(); return words.some(function (w) { return t.indexOf(w) >= 0; }); }

  /* Shared keyboard input. Ignores typing inside form fields. */
  function makeInput(onPress) {
    var keys = { up: false, down: false, left: false, right: false };
    var MAP = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    /* Only text boxes keep the keys for themselves. Sliders, checkboxes, buttons and selects let the game use arrows and WASD. */
    var TEXT_TYPES = { text: 1, password: 1, search: 1, email: 1, number: 1, tel: 1, url: 1 };
    function typing(e) { var t = e.target; if (!t) return false; if (t.tagName === "TEXTAREA" || t.isContentEditable) return true; return t.tagName === "INPUT" && !!TEXT_TYPES[String(t.type || "text").toLowerCase()]; }
    function kd(e) { var d = MAP[e.code]; if (!d || typing(e)) return; e.preventDefault(); if (!keys[d]) { keys[d] = true; onPress && onPress(d); } }
    function ku(e) { var d = MAP[e.code]; if (!d) return; keys[d] = false; }
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return {
      keys: keys,
      press: function (d, down) { if (!(d in keys)) return; if (down && !keys[d] && onPress) onPress(d); keys[d] = !!down; },
      destroy: function () { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); }
    };
  }
  function loop(step) {
    var raf = 0, last = performance.now(), alive = true;
    function f(t) { if (!alive) return; var dt = Math.min(0.05, (t - last) / 1000); last = t; step(dt, t / 1000); raf = requestAnimationFrame(f); }
    raf = requestAnimationFrame(f);
    return function () { alive = false; cancelAnimationFrame(raf); };
  }
  function overlay(ctx, W, H, title, sub, color) {
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.fillStyle = color || "#ffc83d"; ctx.font = "bold 30px system-ui, sans-serif"; ctx.fillText(title, W / 2, H / 2 - 8);
    ctx.fillStyle = "#fff"; ctx.font = "16px system-ui, sans-serif"; ctx.fillText(sub, W / 2, H / 2 + 22); ctx.textAlign = "left";
  }
  function starShape(ctx, x, y, r, col) {
    ctx.fillStyle = col; ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }

  /* ================= Space Arena ================= */
  function space(canvas, cfg, hooks) {
    var W = 640, H = 400, s = cfg.settings || {}, ex = cfg.extra || {}, th = cfg.theme || {}, twist = cfg.twist || "";
    var ctx = fitCanvas(canvas, W, H), input = makeInput(function () { if (st.mode === "ready") st.mode = "play"; });
    var st;
    function reset() {
      st = { mode: "ready", ship: { x: W / 2, y: H - 70, vx: 0, vy: 0 }, rocks: [], stars: [], pick: null, lives: num(s.lives, 3), score: 0,
        time: num(s.roundSeconds, 45), elapsed: 0, inv: 0, shield: false, extraRocks: 0, nextPick: 8, gflip: false };
      for (var i = 0; i < 3; i++) st.stars.push(newStar());
    }
    function newStar() { return { x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 120) }; }
    function newRock() {
      var sp = 40 + num(s.asteroidSpeed, 4) * 22, edge = Math.floor(Math.random() * 3), r = 12 + Math.random() * 14, x, y, a;
      if (edge === 0) { x = Math.random() * W; y = -30; a = Math.PI / 2 + (Math.random() - 0.5); }
      else if (edge === 1) { x = -30; y = Math.random() * H * 0.7; a = (Math.random() - 0.3) * 0.8; }
      else { x = W + 30; y = Math.random() * H * 0.7; a = Math.PI + (Math.random() - 0.7) * 0.8; }
      return { x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: r, spin: Math.random() * 6 };
    }
    reset();
    var bgStars = []; for (var b = 0; b < 60; b++) bgStars.push([Math.random() * W, Math.random() * H, Math.random() * 1.5 + 0.5]);
    var stop = loop(function (dt) {
      var k = input.keys, ship = st.ship;
      ctx.fillStyle = th.bg || "#0b0f2e"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.7)"; bgStars.forEach(function (p) { p[1] += p[2] * 20 * dt; if (p[1] > H) p[1] = 0; ctx.fillRect(p[0], p[1], p[2], p[2]); });
      if (st.mode === "play") {
        st.elapsed += dt; st.time -= dt;
        var speed = 120 + num(s.shipSpeed, 5) * 28, g = num(s.gravityPull, 3) * 45;
        if (has(twist, ["gravity flips", "flip"]) && st.elapsed > num(s.roundSeconds, 45) / 2) { if (!st.gflip) { st.gflip = true; hooks.onStatus && hooks.onStatus("Twist! Gravity flipped!"); } g = -g; }
        var ix = (k.right ? 1 : 0) - (k.left ? 1 : 0), iy = (k.down ? 1 : 0) - (k.up ? 1 : 0);
        ship.vx = ix * speed;
        if (iy) ship.vy = iy * speed; else ship.vy = Math.max(-speed, Math.min(speed, ship.vy + g * dt));
        if (!iy && !g) ship.vy *= 0.9;
        ship.x = Math.max(16, Math.min(W - 16, ship.x + ship.vx * dt));
        ship.y = Math.max(16, Math.min(H - 16, ship.y + ship.vy * dt));
        if (ship.y >= H - 16 || ship.y <= 16) ship.vy = 0;
        if (has(twist, ["more asteroid", "one more", "appears"])) st.extraRocks = Math.floor(st.elapsed / 10);
        var want = num(s.asteroidCount, 8) + st.extraRocks;
        while (st.rocks.length < want) st.rocks.push(newRock());
        st.rocks.forEach(function (r) { r.x += r.vx * dt; r.y += r.vy * dt; r.spin += dt; });
        st.rocks = st.rocks.filter(function (r) { return r.x > -60 && r.x < W + 60 && r.y < H + 60 && r.y > -80; });
        st.inv -= dt;
        st.rocks.forEach(function (r) {
          if (st.inv <= 0 && Math.hypot(r.x - ship.x, r.y - ship.y) < r.r + 12) {
            r.y = H + 100;
            if (st.shield) { st.shield = false; hooks.onStatus && hooks.onStatus("Shield blocked a hit!"); }
            else { st.lives -= 1; st.inv = 1.5; hooks.onStatus && hooks.onStatus("Hit! Lives left: " + st.lives); }
          }
        });
        st.stars.forEach(function (p, i) {
          if (Math.hypot(p.x - ship.x, p.y - ship.y) < 22) { st.score += 1; st.stars[i] = newStar(); }
        });
        st.nextPick -= dt;
        if (st.nextPick <= 0 && !st.pick) {
          var kind = ex.shields ? "shield" : null;
          if (has(twist, ["extra life", "life"]) && (!kind || Math.random() < 0.5)) kind = "life";
          if (kind) st.pick = { kind: kind, x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 140), t: 7 };
          st.nextPick = 12;
        }
        if (st.pick) {
          st.pick.t -= dt;
          if (Math.hypot(st.pick.x - ship.x, st.pick.y - ship.y) < 24) {
            if (st.pick.kind === "shield") { st.shield = true; hooks.onStatus && hooks.onStatus("Shield on!"); }
            else { st.lives = Math.min(9, st.lives + 1); hooks.onStatus && hooks.onStatus("Extra life!"); }
            st.pick = null;
          } else if (st.pick.t <= 0) st.pick = null;
        }
        var goal = num(ex.starGoal, 0);
        if (st.lives <= 0) { st.mode = "lose"; hooks.onEnd && hooks.onEnd(false, "Ship down! Tweak your build and try again."); }
        else if (goal > 0 && st.score >= goal) { st.mode = "win"; hooks.onEnd && hooks.onEnd(true, "You collected " + goal + " energy stars!"); }
        else if (st.time <= 0) { st.time = 0; st.mode = "win"; hooks.onEnd && hooks.onEnd(true, "You survived the asteroid field!"); }
      }
      st.stars.forEach(function (p) { starShape(ctx, p.x, p.y, 10, th.accent || "#ffc83d"); });
      if (st.pick) { ctx.strokeStyle = st.pick.kind === "shield" ? "#7fd6ff" : "#ff7ab6"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(st.pick.x, st.pick.y, 12, 0, 7); ctx.stroke(); ctx.fillStyle = ctx.strokeStyle; ctx.font = "bold 14px system-ui"; ctx.fillText(st.pick.kind === "shield" ? "S" : "+1", st.pick.x - 6, st.pick.y + 5); }
      st.rocks.forEach(function (r) {
        ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.spin); ctx.fillStyle = "#8d8577"; ctx.beginPath();
        for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, rr = r.r * (0.8 + (i % 3) * 0.12); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      });
      if (st.inv <= 0 || Math.floor(st.inv * 10) % 2) {
        ctx.save(); ctx.translate(ship.x, ship.y); ctx.fillStyle = th.player || "#5ee6c8";
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(12, 12); ctx.lineTo(0, 6); ctx.lineTo(-12, 12); ctx.closePath(); ctx.fill();
        if (input.keys.up || input.keys.down || input.keys.left || input.keys.right) { ctx.fillStyle = "#ffb020"; ctx.fillRect(-4, 10, 8, 8); }
        if (st.shield) { ctx.strokeStyle = "#7fd6ff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke(); }
        ctx.restore();
      }
      ctx.fillStyle = "#fff"; ctx.font = "bold 16px system-ui, sans-serif";
      var goalTxt = num(ex.starGoal, 0) > 0 ? "/" + num(ex.starGoal, 0) : "";
      ctx.fillText("Stars " + st.score + goalTxt + "   Lives " + st.lives + "   Time " + Math.ceil(st.time), 12, 24);
      ctx.fillText(cfg.title || "Space Arena", W - 12 - ctx.measureText(cfg.title || "Space Arena").width, 24);
      if (st.mode === "ready") overlay(ctx, W, H, cfg.title || "Space Arena", "Press an arrow key, WASD, or the pad to launch!");
      if (st.mode === "win") overlay(ctx, W, H, "You win! \u2B50 " + st.score, "Press Restart to play again.", "#3ddc97");
      if (st.mode === "lose") overlay(ctx, W, H, "Ship down!", "Change a setting or press Restart.", "#ff8a8f");
    });
    return {
      press: input.press, restart: function () { reset(); },
      destroy: function () { stop(); input.destroy(); },
      fit: function () { ctx = fitCanvas(canvas, W, H); }
    };
  }

  /* ================= Maze Runner ================= */
  function maze(canvas, cfg, hooks) {
    var W = 480, H = 480, s = cfg.settings || {}, ex = cfg.extra || {}, th = cfg.theme || {}, twist = cfg.twist || "";
    var ctx = fitCanvas(canvas, W, H);
    var st, input = makeInput(function (d) { if (st.mode === "ready") st.mode = "play"; tryMove(d); st.holdT = 0.28; });
    var DIRS = { up: [0, -1, 0], right: [1, 0, 1], down: [0, 1, 2], left: [-1, 0, 3] };
    function gen(n) {
      var cells = [], i, j;
      for (j = 0; j < n; j++) { cells.push([]); for (i = 0; i < n; i++) cells[j].push({ w: [true, true, true, true], v: false }); }
      var stack = [[0, 0]]; cells[0][0].v = true;
      while (stack.length) {
        var cur = stack[stack.length - 1], x = cur[0], y = cur[1], opts = [];
        [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]].forEach(function (d) { var nx = x + d[0], ny = y + d[1]; if (nx >= 0 && ny >= 0 && nx < n && ny < n && !cells[ny][nx].v) opts.push(d); });
        if (!opts.length) { stack.pop(); continue; }
        var d = opts[Math.floor(Math.random() * opts.length)];
        cells[y][x].w[d[2]] = false; cells[y + d[1]][x + d[0]].w[d[3]] = false; cells[y + d[1]][x + d[0]].v = true;
        stack.push([x + d[0], y + d[1]]);
      }
      /* open a few extra walls so bots and players have loops */
      for (var k = 0; k < Math.floor(n * n / 10); k++) { var rx = Math.floor(Math.random() * (n - 1)), ry = Math.floor(Math.random() * n); cells[ry][rx].w[1] = false; cells[ry][rx + 1].w[3] = false; }
      return cells;
    }
    function freeCell(n, taken, minDist) {
      for (var tries = 0; tries < 400; tries++) {
        var x = Math.floor(Math.random() * n), y = Math.floor(Math.random() * n), key = x + "," + y;
        if (!taken[key] && x + y >= (minDist || 0)) { taken[key] = 1; return { x: x, y: y }; }
      }
      return { x: n - 1, y: 0 };
    }
    function reset() {
      var n = Math.max(5, Math.min(15, num(s.mazeSize, 8)));
      var taken = { "0,0": 1 }; taken[(n - 1) + "," + (n - 1)] = 1;
      st = { mode: "ready", n: n, cells: gen(n), p: { x: 0, y: 0 }, exit: { x: n - 1, y: n - 1 }, keys: [], gems: [], bots: [], got: 0, score: 0,
        time: num(s.timeLimit, 60), holdT: 0, botT: 0, slow: 0, trap: has(twist, ["trap", "slow"]) ? { x: n - 1, y: 0 } : null };
      for (var i = 0; i < num(s.keysNeeded, 1); i++) st.keys.push(freeCell(n, taken, Math.floor(n / 2)));
      for (var g = 0; g < num(ex.gems, 5); g++) st.gems.push(freeCell(n, taken, 1));
      for (var b = 0; b < num(s.enemyCount, 1); b++) { var c = freeCell(n, taken, Math.floor(n * 0.8)); st.bots.push({ x: c.x, y: c.y, last: -1 }); }
    }
    function open(x, y, d) { return !st.cells[y][x].w[DIRS[d][2]]; }
    function tryMove(d) {
      if (st.mode !== "play") return;
      var p = st.p;
      if (!open(p.x, p.y, d)) return;
      p.x += DIRS[d][0]; p.y += DIRS[d][1];
      st.keys = st.keys.filter(function (k) { if (k.x === p.x && k.y === p.y) { st.got++; if (has(twist, ["extra time", "bonus key"])) st.time += 10; hooks.onStatus && hooks.onStatus("Key found! " + st.got + " of " + num(s.keysNeeded, 1)); return false; } return true; });
      st.gems = st.gems.filter(function (g) { if (g.x === p.x && g.y === p.y) { st.score += has(twist, ["double"]) ? 2 : 1; return false; } return true; });
      if (st.trap && p.x === st.trap.x && p.y === st.trap.y) { st.slow = 3; hooks.onStatus && hooks.onStatus("Sticky trap! Slowed down."); }
      checkBots();
      if (p.x === st.exit.x && p.y === st.exit.y && st.keys.length === 0) { st.mode = "win"; hooks.onEnd && hooks.onEnd(true, "You escaped the maze with " + st.score + " gems!"); }
    }
    function checkBots() {
      st.bots.forEach(function (b) { if (b.x === st.p.x && b.y === st.p.y) { st.p.x = 0; st.p.y = 0; hooks.onStatus && hooks.onStatus("Zapped by a patrol bot! Back to start."); } });
    }
    reset();
    var stop = loop(function (dt, t) {
      var n = st.n, cs = W / n;
      if (st.mode === "play") {
        st.time -= dt; st.slow -= dt;
        var k = input.keys, held = k.up ? "up" : k.down ? "down" : k.left ? "left" : k.right ? "right" : null;
        if (held) { st.holdT -= dt; if (st.holdT <= 0) { tryMove(held); st.holdT = (0.25 - num(s.playerSpeed, 5) * 0.017) * (st.slow > 0 ? 2.2 : 1); } }
        st.botT -= dt;
        if (st.botT <= 0) {
          st.botT = Math.max(0.12, 0.95 - num(s.enemySpeed, 3) * 0.08);
          st.bots.forEach(function (b) {
            var opts = ["up", "right", "down", "left"].filter(function (d) { return open(b.x, b.y, d); });
            var back = { up: "down", down: "up", left: "right", right: "left" }[b.last];
            var choices = opts.length > 1 ? opts.filter(function (d) { return d !== back; }) : opts;
            var d = choices[Math.floor(Math.random() * choices.length)];
            if (d) { b.x += DIRS[d][0]; b.y += DIRS[d][1]; b.last = d; }
          });
          checkBots();
        }
        if (st.time <= 0) { st.time = 0; st.mode = "lose"; hooks.onEnd && hooks.onEnd(false, "Time is up! Try a smaller maze or more time."); }
      }
      ctx.fillStyle = th.bg || "#12163a"; ctx.fillRect(0, 0, W, H);
      var fog = num(s.fogOfWar, 0) === 1;
      function visible(x, y) { return !fog || Math.hypot(x - st.p.x, y - st.p.y) < 2.6; }
      ctx.strokeStyle = th.accent || "#7fd6ff"; ctx.lineWidth = Math.max(2, cs / 10); ctx.lineCap = "round";
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        if (!visible(x, y)) { ctx.fillStyle = "#05061a"; ctx.fillRect(x * cs, y * cs, cs + 1, cs + 1); continue; }
        var w = st.cells[y][x].w, X = x * cs, Y = y * cs;
        ctx.beginPath();
        if (w[0]) { ctx.moveTo(X, Y); ctx.lineTo(X + cs, Y); }
        if (w[1]) { ctx.moveTo(X + cs, Y); ctx.lineTo(X + cs, Y + cs); }
        if (w[2]) { ctx.moveTo(X, Y + cs); ctx.lineTo(X + cs, Y + cs); }
        if (w[3]) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cs); }
        ctx.stroke();
      }
      function at(o) { return [o.x * cs + cs / 2, o.y * cs + cs / 2]; }
      var e = at(st.exit), openExit = st.keys.length === 0;
      if (visible(st.exit.x, st.exit.y)) { ctx.strokeStyle = openExit ? "#3ddc97" : "#ff5a5f"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e[0], e[1], cs * 0.32 + Math.sin(t * 4) * 2, 0, 7); ctx.stroke(); }
      if (st.trap && visible(st.trap.x, st.trap.y)) { var tp = at(st.trap); ctx.fillStyle = "rgba(180,120,255,.5)"; ctx.fillRect(tp[0] - cs * 0.3, tp[1] - cs * 0.3, cs * 0.6, cs * 0.6); }
      st.gems.forEach(function (g) { if (!visible(g.x, g.y)) return; var c = at(g); ctx.fillStyle = "#c77dff"; ctx.beginPath(); ctx.moveTo(c[0], c[1] - cs * 0.2); ctx.lineTo(c[0] + cs * 0.16, c[1]); ctx.lineTo(c[0], c[1] + cs * 0.2); ctx.lineTo(c[0] - cs * 0.16, c[1]); ctx.fill(); });
      st.keys.forEach(function (k) { if (!visible(k.x, k.y)) return; var c = at(k); starShape(ctx, c[0], c[1], cs * 0.25, "#ffc83d"); });
      st.bots.forEach(function (b) { if (!visible(b.x, b.y)) return; var c = at(b); ctx.fillStyle = "#ff5a5f"; ctx.fillRect(c[0] - cs * 0.25, c[1] - cs * 0.25, cs * 0.5, cs * 0.5); ctx.fillStyle = "#fff"; ctx.fillRect(c[0] - cs * 0.15, c[1] - cs * 0.1, cs * 0.1, cs * 0.1); ctx.fillRect(c[0] + cs * 0.05, c[1] - cs * 0.1, cs * 0.1, cs * 0.1); });
      var pc = at(st.p); ctx.fillStyle = th.player || "#5ee6c8"; ctx.beginPath(); ctx.arc(pc[0], pc[1], cs * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = "#fff"; ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillText("Keys " + st.got + "/" + num(s.keysNeeded, 1) + "   Gems " + st.score + "   Time " + Math.ceil(st.time) + (openExit ? "   Exit OPEN" : ""), 8, 18);
      if (st.mode === "ready") overlay(ctx, W, H, cfg.title || "Maze Runner", "Press an arrow key, WASD, or the pad to start!");
      if (st.mode === "win") overlay(ctx, W, H, "Escaped! \uD83C\uDF89", "Press Restart for a brand new maze.", "#3ddc97");
      if (st.mode === "lose") overlay(ctx, W, H, "Time is up!", "Change a setting or press Restart.", "#ff8a8f");
    });
    return { press: input.press, restart: reset, destroy: function () { stop(); input.destroy(); }, fit: function () { ctx = fitCanvas(canvas, W, H); } };
  }

  /* ================= Boss Quiz ================= */
  function quiz(container, cfg, hooks) {
    var s = cfg.settings || {}, th = cfg.theme || {}, twist = cfg.twist || "";
    var pool = (cfg.questions && cfg.questions.length ? cfg.questions : []).filter(function (q) { return q && q.question && q.options && q.options.length >= 2; });
    var timer = 0, st;
    function esc(x) { return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
    function reset() {
      clearInterval(timer);
      var count = num(s.questionCount, 6), list = [];
      for (var i = 0; i < count && pool.length; i++) list.push(pool[i % pool.length]);
      st = { list: list, i: 0, hp: num(s.bossPower, 5), max: num(s.bossPower, 5), hints: num(s.hintsAllowed, 1), streak: 0, done: false, msg: "" };
      if (!list.length) { container.innerHTML = '<div style="padding:20px;color:#fff">Add at least one question to start the battle!</div>'; return; }
      ask();
    }
    function frame(inner) {
      var pct = Math.max(0, st.hp / st.max * 100);
      container.innerHTML = '<div style="background:' + esc(th.bg || "#1b1f4b") + ';color:#fff;border-radius:14px;padding:14px;font-family:system-ui,sans-serif">' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="font-size:64px;line-height:1" class="boss-face">' + esc(cfg.bossEmoji || "\uD83D\uDC7E") + '</div>' +
        '<div style="flex:1;min-width:180px"><div style="font-weight:800;font-size:20px">' + esc(cfg.bossName || "Quiz Boss") + '</div>' +
        '<div style="height:16px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden;margin-top:6px"><div style="height:100%;width:' + pct + '%;background:' + esc(th.accent || "#ff5a5f") + ';transition:width .4s"></div></div>' +
        '<div style="font-size:13px;margin-top:4px">Boss power ' + Math.max(0, st.hp) + ' / ' + st.max + '</div></div></div>' + inner + '</div>';
    }
    function ask() {
      clearInterval(timer);
      var q = st.list[st.i], tLeft = num(s.timePerQuestion, 20);
      if (has(twist, ["timer gets shorter", "shorter"]) && st.hp <= st.max / 2) tLeft = Math.max(5, Math.round(tLeft * 0.6));
      var total = tLeft, shield = has(twist, ["shield"]) && (st.i + 1) % 3 === 0;
      frame('<div style="margin-top:14px;font-size:13px;opacity:.8">Question ' + (st.i + 1) + ' of ' + st.list.length + (shield ? " | \uD83D\uDEE1\uFE0F Boss shield is up!" : "") + '</div>' +
        '<div style="font-size:19px;font-weight:700;margin:6px 0 10px">' + esc(q.question) + '</div>' +
        '<div class="q-opts" style="display:grid;gap:8px">' + q.options.map(function (o, i) { return '<button data-o="' + i + '" style="text-align:left;padding:12px 14px;border-radius:12px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font-size:16px;min-height:48px;cursor:pointer">' + esc(o) + '</button>'; }).join("") + '</div>' +
        '<div style="display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap"><button data-hint style="padding:8px 12px;border-radius:10px;border:0;background:' + esc(th.player || "#ffc83d") + ';color:#222;font-weight:700;min-height:40px;cursor:pointer"' + (st.hints > 0 ? "" : " disabled") + '>Hint (' + st.hints + ')</button>' +
        '<div style="flex:1;min-width:120px;height:10px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden"><div class="tbar" style="height:100%;width:100%;background:#7fd6ff"></div></div><span class="tnum" style="font-size:13px">' + tLeft + 's</span></div>' +
        '<div class="qmsg" style="margin-top:10px;min-height:22px;font-weight:700">' + esc(st.msg) + '</div>');
      st.msg = "";
      var answered = false;
      function tick() {
        var bar = container.querySelector(".tbar"), tn = container.querySelector(".tnum");
        if (bar) bar.style.width = Math.max(0, tLeft / total * 100) + "%";
        if (tn) tn.textContent = Math.max(0, Math.ceil(tLeft)) + "s";
      }
      timer = setInterval(function () {
        tLeft -= 0.25; tick();
        if (tLeft <= 0 && !answered) { answered = true; clearInterval(timer); reveal(false, "Time! The answer was: " + q.options[q.answerIndex] + ". " + (q.explanation || "")); }
      }, 250);
      function reveal(right, text) {
        var btns = container.querySelectorAll("[data-o]");
        btns.forEach(function (b, i) { b.disabled = true; if (i === q.answerIndex) { b.style.background = "#0c8a4f"; b.style.borderColor = "#3ddc97"; } });
        var m = container.querySelector(".qmsg"); if (m) m.textContent = text;
        setTimeout(next, 1700);
      }
      container.querySelectorAll("[data-o]").forEach(function (b) {
        b.onclick = function () {
          if (answered) return;
          var i = Number(b.getAttribute("data-o"));
          if (i === q.answerIndex) {
            answered = true; clearInterval(timer); st.streak++;
            var dmg = num(s.damagePerRight, 1);
            if (has(twist, ["streak", "lucky"]) && st.streak % 3 === 0) dmg += 1;
            var note = "";
            if (shield) { dmg = 0; note = " The shield blocked the hit!"; }
            st.hp -= dmg;
            var face = container.querySelector(".boss-face"); if (face && dmg) { face.style.transform = "scale(.8) rotate(-10deg)"; }
            reveal(true, "Zap! Right answer." + (dmg ? " -" + dmg + " boss power." : "") + note + " " + (q.explanation || ""));
          } else {
            st.streak = 0;
            b.disabled = true; b.style.background = "rgba(229,72,77,.5)";
            tLeft = Math.max(0.5, tLeft - num(s.wrongPenaltySeconds, 2));
            var m = container.querySelector(".qmsg"); if (m) m.textContent = "Not that one! " + (num(s.wrongPenaltySeconds, 2) ? "-" + num(s.wrongPenaltySeconds, 2) + " seconds. " : "") + "Try again.";
            tick();
          }
        };
      });
      var hb = container.querySelector("[data-hint]");
      if (hb) hb.onclick = function () {
        if (st.hints <= 0 || answered) return;
        st.hints--; hb.textContent = "Hint (" + st.hints + ")"; if (!st.hints) hb.disabled = true;
        var wrong = []; q.options.forEach(function (o, i) { if (i !== q.answerIndex) wrong.push(i); });
        wrong.sort(function () { return Math.random() - 0.5; }).slice(0, Math.max(1, q.options.length - 2)).forEach(function (i) { var b = container.querySelector('[data-o="' + i + '"]'); if (b) { b.disabled = true; b.style.opacity = ".35"; } });
      };
    }
    function next() {
      if (st.done) return;
      if (st.hp <= 0) { end(true); return; }
      st.i++;
      if (st.i >= st.list.length) { end(false); return; }
      ask();
    }
    function end(win) {
      st.done = true; clearInterval(timer);
      var checks = st.list.filter(function (q, i, a) { return a.indexOf(q) === i && q.verifyHow; }).slice(0, 4).map(function (q) { return "<li>" + esc(q.question) + " <i>" + esc(q.verifyHow) + "</i></li>"; }).join("");
      frame('<div style="text-align:center;margin-top:16px"><div style="font-size:26px;font-weight:800;color:' + (win ? "#3ddc97" : "#ffc83d") + '">' + (win ? "\uD83C\uDFC6 Victory!" : "The boss escaped this time!") + '</div>' +
        '<p style="font-size:17px">' + esc(win ? (cfg.victoryMessage || "You beat the boss!") : "Tweak your build, study up, and battle again!") + '</p></div>' +
        (checks ? '<div style="background:rgba(255,255,255,.1);border-radius:12px;padding:10px 14px;font-size:14px"><b>Reality Anchor: check your quiz facts for real</b><ul style="margin:6px 0 0 18px;padding:0">' + checks + '</ul></div>' : ''));
      hooks.onEnd && hooks.onEnd(win, win ? "Boss defeated!" : "Boss escaped.");
    }
    reset();
    return { press: function () {}, restart: reset, destroy: function () { clearInterval(timer); container.innerHTML = ""; }, fit: function () {} };
  }

  /* Hook an on-screen D-pad (buttons with data-dir) to a game. Returns an unbind function. */
  function bindDpad(root, getGame) {
    var btns = root.querySelectorAll("[data-dir]");
    var offs = [];
    btns.forEach(function (b) {
      var d = b.getAttribute("data-dir");
      function down(e) { e.preventDefault(); b.classList.add("held"); var g = getGame(); if (g) g.press(d, true); }
      function up(e) { e.preventDefault(); b.classList.remove("held"); var g = getGame(); if (g) g.press(d, false); }
      b.addEventListener("pointerdown", down); b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up); b.addEventListener("pointercancel", up);
      b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      offs.push(function () { b.removeEventListener("pointerdown", down); b.removeEventListener("pointerup", up); b.removeEventListener("pointerleave", up); b.removeEventListener("pointercancel", up); });
    });
    return function () { offs.forEach(function (f) { f(); }); };
  }

  return { space: space, maze: maze, quiz: quiz, bindDpad: bindDpad };
}
if (typeof window !== "undefined") {
  window.SparkGamesFactory = SparkGamesFactory;
  if (window.Spark) window.Spark.games = SparkGamesFactory();
}
