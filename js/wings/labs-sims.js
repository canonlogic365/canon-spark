/* Live HTML5 Canvas simulations for the Curiosity & Science Labs.
   Each sim gets the lab model result ({ vals, scope, visual, rule }) from Spark.labModel.evaluate and animates it.
   visualState keys from the curriculum (shipPath, eruptionStyle, bulbGlow, meadow, roverState, waterColor) map to the art here. */
(function () {
  "use strict";
  var Spark = window.Spark;
  var W = 800, H = 500;

  function setup(canvas) {
    var ctx = canvas.getContext("2d");
    function fit() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = canvas.clientWidth || W;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * H / W * dpr);
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    }
    fit();
    return { ctx: ctx, fit: fit };
  }
  function loop(step) {
    var raf = 0, last = performance.now(), alive = true;
    function frame(t) { if (!alive) return; var dt = Math.min(0.05, (t - last) / 1000); last = t; step(dt, t / 1000); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    return function () { alive = false; cancelAnimationFrame(raf); };
  }
  function stars(ctx, seed) {
    for (var i = 0; i < 70; i++) { var x = (i * 137.5 + seed) % W, y = (i * 91.3 + seed * 3) % H; ctx.fillStyle = i % 7 ? "rgba(255,255,255,.6)" : "#ffc83d"; ctx.fillRect(x, y, i % 5 ? 1.5 : 2.5, i % 5 ? 1.5 : 2.5); }
  }
  function label(ctx, text, x, y, color, size) { ctx.fillStyle = color || "#fff"; ctx.font = "bold " + (size || 18) + "px system-ui, sans-serif"; ctx.fillText(text, x, y); }

  var sims = Spark.sims = {};

  /* ---------- Space: orbit and gravity ---------- */
  sims.space = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, cx = 400, cy = 250, GM = 1.6e6, PR = 34;
    var ship, trail = [], model = null, boom = 0, resetT = 0;
    var TRAIL = { fall_in: "#ff5a5f", spiral_in: "#ffa94d", stable_circle: "#3ddc97", stretched_oval: "#ffd43b", fly_away: "#b197fc" };
    function reset() {
      if (!model) return;
      var v = model.vals, vis = model.visual, gap = Number(model.scope.speedGap) || 0;
      var r0 = 40 + (Number(v.distance) || 2) * 38;
      var ratio = { fall_in: 0.42, spiral_in: 0.86, stable_circle: 1 + gap * 0.03, stretched_oval: Math.min(1.33, 1.16 + Math.max(0, gap - 1.2) * 0.06), fly_away: 1.55 }[vis.shipPath] || 1;
      ship = { x: cx + r0, y: cy, vx: 0, vy: -Math.sqrt(GM / r0) * ratio, drag: vis.shipPath === "spiral_in" ? 0.12 : 0 };
      trail = []; boom = 0; resetT = 0;
    }
    var stop = loop(function (dt) {
      ctx.fillStyle = "#0b0f2e"; ctx.fillRect(0, 0, W, H); stars(ctx, 11);
      var grd = ctx.createRadialGradient(cx - 10, cy - 10, 5, cx, cy, PR);
      grd.addColorStop(0, "#7fd6ff"); grd.addColorStop(1, "#2d5bd7");
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, PR, 0, 7); ctx.fill();
      if (!ship || !model) return;
      if (model.vals.distance) { ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.setLineDash([4, 6]); for (var k = 1; k <= 5; k++) { ctx.beginPath(); ctx.arc(cx, cy, 40 + k * 38, 0, 7); ctx.stroke(); } ctx.setLineDash([]); }
      if (boom > 0) {
        boom += dt; ctx.fillStyle = "rgba(255,170,60," + Math.max(0, 1 - boom) + ")"; ctx.beginPath(); ctx.arc(ship.x, ship.y, 10 + boom * 40, 0, 7); ctx.fill();
        if (boom > 1.2) reset();
        return;
      }
      for (var s = 0; s < 8; s++) {
        var h = dt / 8, dx = cx - ship.x, dy = cy - ship.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), a = GM / r2;
        ship.vx += a * dx / r * h; ship.vy += a * dy / r * h;
        if (ship.drag) { ship.vx -= ship.vx * ship.drag * h; ship.vy -= ship.vy * ship.drag * h; }
        ship.x += ship.vx * h; ship.y += ship.vy * h;
        if (r < PR + 4) { boom = 0.01; break; }
      }
      trail.push([ship.x, ship.y]); if (trail.length > 600) trail.shift();
      ctx.strokeStyle = TRAIL[model.visual.shipPath] || "#fff"; ctx.lineWidth = 2; ctx.beginPath();
      trail.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
      var size = 6 + (Number(model.vals.shipWeight) || 3) * 1.5, ang = Math.atan2(ship.vy, ship.vx);
      ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ang); ctx.fillStyle = "#ffc83d";
      ctx.beginPath(); ctx.moveTo(size + 4, 0); ctx.lineTo(-size, -size * 0.7); ctx.lineTo(-size * 0.5, 0); ctx.lineTo(-size, size * 0.7); ctx.closePath(); ctx.fill(); ctx.restore();
      var far = Math.hypot(ship.x - cx, ship.y - cy) > 700;
      if (far) { resetT += dt; if (resetT > 0.8) reset(); }
      label(ctx, "Gravity pulls in. Speed carries you sideways.", 16, 28, "#cfd3ff", 16);
    });
    return { update: function (m) { model = m; reset(); }, destroy: stop, fit: c.fit };
  };

  /* ---------- Volcanoes: magma pressure ---------- */
  sims.volcanoes = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, parts = [], bubbles = [], t0 = 0, dome = 0;
    function update(m) { model = m; parts = []; dome = 0; var g = Number(m.vals.gas) || 5; bubbles = []; for (var i = 0; i < g * 4; i++) bubbles.push({ x: 330 + Math.random() * 140, y: 420 + Math.random() * 50 }); }
    var stop = loop(function (dt, t) {
      if (!model) return;
      var v = model.vals, vis = model.visual, style = vis.eruptionStyle || "gentle_flow";
      var vent = 14 + (Number(v.ventWidth) || 2) * 8, stick = Number(v.stickiness) || 3;
      var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#8ec5ff"); sky.addColorStop(1, "#ffe1c4");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      /* ash column */
      var ash = { tall: 1, medium: 0.55, small: 0.25, none: 0 }[vis.ashColumn] || 0;
      if (ash) {
        for (var a = 0; a < 3; a++) if (Math.random() < ash) parts.push({ x: 400 + (Math.random() - 0.5) * vent, y: 170, vx: (Math.random() - 0.5) * 40, vy: -120 - Math.random() * 200 * ash, life: 0, kind: "ash" });
      }
      if (style === "fountain" && Math.random() < 0.9) for (var f = 0; f < 3; f++) parts.push({ x: 400, y: 170, vx: (Math.random() - 0.5) * 160, vy: -260 - Math.random() * 140, life: 0, kind: "lava" });
      if (style === "explosive" && Math.random() < 0.25) parts.push({ x: 400, y: 170, vx: (Math.random() - 0.5) * 380, vy: -300 - Math.random() * 200, life: 0, kind: "bomb" });
      if (style === "puffing" && Math.sin(t * 3) > 0.9) for (var p2 = 0; p2 < 6; p2++) parts.push({ x: 400 + (Math.random() - 0.5) * vent, y: 170, vx: (Math.random() - 0.5) * 80, vy: -150 - Math.random() * 60, life: 0, kind: "ash" });
      /* mountain */
      ctx.fillStyle = "#6b4f3a"; ctx.beginPath(); ctx.moveTo(90, H); ctx.lineTo(400 - vent, 170); ctx.lineTo(400 + vent, 170); ctx.lineTo(710, H); ctx.closePath(); ctx.fill();
      /* lava flows */
      if (style === "gentle_flow" || style === "fountain") {
        var len = 60 + (Math.sin(t) + 1) * 40 + (style === "fountain" ? 120 : 160);
        ctx.strokeStyle = "#ff7a1a"; ctx.lineWidth = 10; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(395, 172); ctx.lineTo(395 - len * 0.55, 172 + len); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(405, 172); ctx.lineTo(405 + len * 0.6, 172 + len * 0.9); ctx.stroke();
      }
      if (style === "dome") { dome = Math.min(40, dome + dt * 6); ctx.fillStyle = "#5a1e12"; ctx.beginPath(); ctx.ellipse(400, 172, vent + 10, dome, 0, Math.PI, 0); ctx.fill(); }
      /* chamber cutaway */
      ctx.fillStyle = "#3a2a20"; ctx.beginPath(); ctx.ellipse(400, 440, 110, 45, 0, 0, 7); ctx.fill();
      ctx.fillStyle = stick >= 4 ? "#b3261e" : "#ff6a00"; ctx.beginPath(); ctx.ellipse(400, 440, 100, 38, 0, 0, 7); ctx.fill();
      ctx.fillStyle = stick >= 4 ? "#b3261e" : "#ff6a00"; ctx.fillRect(400 - vent / 3, 180, vent * 0.66, 230);
      var bubbleSpeed = 30 / stick;
      ctx.fillStyle = "rgba(255,255,255,.75)";
      bubbles.forEach(function (b) { b.y -= bubbleSpeed * dt * 10; if (b.y < 405) { b.y = 470; b.x = 330 + Math.random() * 140; } ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, 7); ctx.fill(); });
      /* particles */
      parts.forEach(function (p) {
        p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === "ash") { p.vy *= 0.995; p.vx += 8 * dt; ctx.fillStyle = "rgba(90,90,100," + Math.max(0, 0.7 - p.life * 0.18) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + p.life * 10, 0, 7); ctx.fill(); }
        else { p.vy += 380 * dt; ctx.fillStyle = p.kind === "bomb" ? "#3b1d14" : "#ffb020"; ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === "bomb" ? 6 : 4, 0, 7); ctx.fill(); }
      });
      parts = parts.filter(function (p) { return p.life < 4 && p.y < H + 20; }).slice(-500);
      /* gauge */
      var pr = Math.min(1, (Number(model.scope.pressure) || ((Number(v.gas) || 5) * stick / (Number(v.ventWidth) || 2))) / 25);
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(20, 20, 200, 54);
      label(ctx, "Pressure", 32, 42, "#fff", 15);
      ctx.fillStyle = "#333"; ctx.fillRect(32, 52, 176, 12);
      ctx.fillStyle = pr > 0.7 ? "#ff5a5f" : pr > 0.4 ? "#ffc83d" : "#3ddc97"; ctx.fillRect(32, 52, 176 * pr, 12);
    });
    return { update: update, destroy: stop, fit: c.fit };
  };

  /* ---------- Circuits: batteries, bulbs, switch ---------- */
  sims.circuits = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, phase = 0;
    var path = [[120, 120], [680, 120], [680, 400], [120, 400]];
    function pointAt(d) {
      var segs = [], total = 0;
      for (var i = 0; i < 4; i++) { var a = path[i], b = path[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l]); total += l; }
      d = ((d % total) + total) % total;
      for (var k = 0; k < 4; k++) { if (d <= segs[k][2]) { var s = segs[k], f = d / s[2]; return [s[0][0] + (s[1][0] - s[0][0]) * f, s[0][1] + (s[1][1] - s[0][1]) * f]; } d -= segs[k][2]; }
      return path[0];
    }
    var stop = loop(function (dt, t) {
      if (!model) return;
      var v = model.vals, vis = model.visual, on = Number(v.switchOn) === 1;
      var nb = Number(v.bulbs) || 1, nbat = Number(v.batteries) || 1, br = Number(model.scope.brightness) || 0;
      var speed = { stopped: 0, slow: 40, steady: 90, fast: 170 }[vis.wireFlow] || 60;
      phase += speed * dt;
      ctx.fillStyle = "#101533"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#c08a3e"; ctx.lineWidth = 8; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(120, 120); ctx.lineTo(680, 120); ctx.lineTo(680, 400); ctx.lineTo(470, 400);
      ctx.moveTo(330, 400); ctx.lineTo(120, 400); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(120, 400); ctx.lineTo(120, 120); ctx.stroke();
      /* switch */
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(330, 400, 9, 0, 7); ctx.arc(470, 400, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = on ? "#3ddc97" : "#ff5a5f"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(330, 400);
      if (on) ctx.lineTo(470, 400); else ctx.lineTo(450, 340); ctx.stroke();
      label(ctx, on ? "Switch ON (loop closed)" : "Switch OFF (loop open)", 300, 450, on ? "#3ddc97" : "#ff8a8f", 18);
      /* batteries on left side */
      for (var b = 0; b < nbat; b++) {
        var by = 160 + b * 60;
        ctx.fillStyle = "#2b2f77"; ctx.fillRect(96, by, 48, 46); ctx.fillStyle = "#ffc83d"; ctx.fillRect(110, by - 6, 20, 6);
        label(ctx, "+", 112, by + 30, "#ffc83d", 20);
      }
      /* bulbs on top */
      var glow = { off: 0, dim: 0.3, medium: 0.6, bright: 0.9, flash: 1 }[vis.bulbGlow] || 0;
      if (vis.bulbGlow === "flash") glow = 0.75 + 0.25 * Math.sin(t * 20);
      for (var i = 0; i < nb; i++) {
        var bx = 120 + (560 / (nb + 1)) * (i + 1);
        if (glow > 0) { var g = ctx.createRadialGradient(bx, 105, 4, bx, 105, 30 + glow * 70); g.addColorStop(0, "rgba(255,230,120," + glow + ")"); g.addColorStop(1, "rgba(255,230,120,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, 105, 30 + glow * 70, 0, 7); ctx.fill(); }
        ctx.fillStyle = glow > 0 ? "rgb(255," + Math.round(200 + 55 * glow) + "," + Math.round(80 + 100 * glow) + ")" : "#666";
        ctx.beginPath(); ctx.arc(bx, 100, 22, 0, 7); ctx.fill();
        ctx.fillStyle = "#999"; ctx.fillRect(bx - 10, 118, 20, 14);
      }
      /* moving charges */
      if (on && speed) { ctx.fillStyle = "#7fd6ff"; for (var e = 0; e < 26; e++) { var p = pointAt(phase + e * 64); ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill(); } }
      label(ctx, "Brightness per bulb: " + br, 470, 460, "#fff", 16);
    });
    return { update: function (m) { model = m; }, destroy: stop, fit: c.fit };
  };

  /* ---------- Ecosystems: meadow plus live population graph ---------- */
  sims.ecosystems = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, animals = [], hist = [], pop = null, acc = 0;
    function update(m) {
      model = m;
      var v = m.vals; animals = [];
      for (var i = 0; i < (Number(v.rabbits) || 0) * 2; i++) animals.push({ e: "\uD83D\uDC07", x: Math.random() * 760 + 20, y: 120 + Math.random() * 180, vx: (Math.random() - 0.5) * 40 });
      for (var j = 0; j < (Number(v.foxes) || 0); j++) animals.push({ e: "\uD83E\uDD8A", x: Math.random() * 760 + 20, y: 120 + Math.random() * 180, vx: (Math.random() - 0.5) * 60 });
      pop = { R: (Number(v.rabbits) || 1) * 10, F: (Number(v.foxes) || 0) * 3, G: (Number(v.grass) || 5) * 10 }; hist = [];
    }
    var stop = loop(function (dt) {
      if (!model) return;
      var v = model.vals, vis = model.visual;
      var grassCol = { good: "#5cbf4a", growing: "#6fd35a", thinning: "#a3c45a", dropping: "#b9b25a", low: "#c9a86a" }[vis.grassLevel] || "#5cbf4a";
      ctx.fillStyle = "#bfe6ff"; ctx.fillRect(0, 0, W, 100);
      ctx.fillStyle = grassCol; ctx.fillRect(0, 100, W, 230);
      var tufts = Math.round((Number(v.grass) || 5) * 9 * ({ low: 0.3, dropping: 0.5, thinning: 0.7 }[vis.grassLevel] || 1));
      ctx.fillStyle = "#2f8f3a"; for (var k = 0; k < tufts; k++) { var tx = (k * 97) % 790, ty = 110 + (k * 53) % 210; ctx.fillRect(tx, ty, 3, 10); ctx.fillRect(tx + 5, ty + 2, 3, 8); }
      ctx.font = "26px system-ui, sans-serif";
      animals.forEach(function (a) { a.x += a.vx * dt; if (a.x < 10 || a.x > 780) a.vx *= -1; ctx.fillText(a.e, a.x, a.y + 20); });
      /* population model (simple predator and prey) */
      acc += dt;
      while (acc > 0.05) {
        acc -= 0.05;
        var K = (Number(v.grass) || 5) * 14, h = 0.05;
        var R = pop.R, F = pop.F;
        var dR = 0.9 * R * (1 - R / K) - 0.02 * R * F;
        var dF = 0.006 * R * F - 0.35 * F;
        pop.R = Math.max(0.5, R + dR * h); pop.F = Math.max(Number(v.foxes) ? 0.3 : 0, F + dF * h);
        hist.push([pop.R, pop.F]); if (hist.length > 380) hist.shift();
      }
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 330, W, 170);
      ctx.strokeStyle = "#ddd"; ctx.lineWidth = 1; ctx.strokeRect(20, 345, 760, 140);
      var maxV = 10; hist.forEach(function (p) { maxV = Math.max(maxV, p[0], p[1]); });
      function line(idx, col) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); hist.forEach(function (p, i) { var x = 20 + i * 2, y = 485 - p[idx] / maxV * 130; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); }
      line(0, "#8d6e63"); line(1, "#ff7a1a");
      label(ctx, "Rabbits", 30, 365, "#8d6e63", 15); label(ctx, "Foxes", 110, 365, "#ff7a1a", 15);
      label(ctx, "Population over time (simple model)", 480, 365, "#555", 14);
    });
    return { update: update, destroy: stop, fit: c.fit };
  };

  /* ---------- Robotics: rover with distance sensor ---------- */
  sims.robotics = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, rocks = [], rover, bumps = 0, flash = 0, turning = 0, dir = 1;
    function update(m) {
      model = m; bumps = 0;
      var n = Number(m.vals.rocks) || 0; rocks = [];
      var spots = [[250, 150], [560, 330], [420, 220], [180, 360], [620, 140]];
      for (var i = 0; i < n; i++) rocks.push({ x: spots[i][0], y: spots[i][1], r: 34 });
      rover = { x: 90, y: 250, a: 0 };
    }
    function distAhead(maxD) {
      for (var d = 0; d <= maxD; d += 4) {
        var x = rover.x + Math.cos(rover.a) * (d + 16), y = rover.y + Math.sin(rover.a) * (d + 16);
        if (x < 10 || x > W - 10 || y < 10 || y > H - 10) return d;
        for (var i = 0; i < rocks.length; i++) if (Math.hypot(x - rocks[i].x, y - rocks[i].y) < rocks[i].r) return d;
      }
      return Infinity;
    }
    var stop = loop(function (dt, t) {
      if (!model) return;
      var v = model.vals, vis = model.visual;
      var reach = (Number(v.sensorReach) || 5) * 16, speed = (Number(v.roverSpeed) || 4) * 32;
      ctx.fillStyle = "#e9d7b7"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#8a6d45"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
      rocks.forEach(function (r) { ctx.fillStyle = "#7d7368"; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.fill(); ctx.fillStyle = "#968b7f"; ctx.beginPath(); ctx.arc(r.x - 8, r.y - 8, r.r * 0.4, 0, 7); ctx.fill(); });
      if (vis.roverState === "frozen") {
        rover.a += Math.sin(t * 6) * dt * 4;
      } else {
        var d = distAhead(reach);
        if (d < reach || turning > 0) {
          if (turning <= 0) { turning = 0.6; dir = Math.random() < 0.5 ? 1 : -1; }
          turning -= dt; rover.a += dir * 2.6 * dt;
        }
        /* rover keeps rolling while it reacts: fast rovers with short sensors can bump */
        var nx = rover.x + Math.cos(rover.a) * speed * dt * 0.6, ny = rover.y + Math.sin(rover.a) * speed * dt * 0.6;
        var hit = nx < 18 || nx > W - 18 || ny < 18 || ny > H - 18 || rocks.some(function (r) { return Math.hypot(nx - r.x, ny - r.y) < r.r + 16; });
        if (hit) { bumps++; flash = 0.3; rover.a += Math.PI * 0.8; } else { rover.x = nx; rover.y = ny; }
      }
      /* sensor beam */
      ctx.fillStyle = "rgba(61,66,168,.18)"; ctx.beginPath(); ctx.moveTo(rover.x, rover.y);
      ctx.arc(rover.x, rover.y, reach + 16, rover.a - 0.25, rover.a + 0.25); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(rover.x, rover.y); ctx.rotate(rover.a);
      ctx.fillStyle = flash > 0 ? "#ff5a5f" : "#2b2f77"; ctx.fillRect(-16, -12, 32, 24);
      ctx.fillStyle = "#ffc83d"; ctx.fillRect(10, -5, 8, 10);
      ctx.fillStyle = "#111"; ctx.fillRect(-14, -16, 10, 4); ctx.fillRect(4, -16, 10, 4); ctx.fillRect(-14, 12, 10, 4); ctx.fillRect(4, 12, 10, 4);
      ctx.restore();
      flash -= dt;
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(14, 14, 230, 40);
      label(ctx, "Bumps: " + bumps + "   IF rock close THEN turn", 24, 40, "#fff", 15);
    });
    return { update: update, destroy: stop, fit: c.fit };
  };

  /* ---------- Oceans: depth, pressure, light ---------- */
  sims.oceans = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, subY = 0, snow = [];
    for (var i = 0; i < 60; i++) snow.push({ x: Math.random() * 560, y: Math.random() * H });
    var ZONES = [{ to: 200, name: "Sunlight", col: "#2fa4e7" }, { to: 1000, name: "Twilight", col: "#1c5f9e" }, { to: 4000, name: "Midnight", col: "#0d2550" }, { to: 6000, name: "Abyss", col: "#050b1d" }];
    var CREATURES = { Sunlight: ["\uD83D\uDC20", "\uD83D\uDC22", "\uD83D\uDC2C"], Twilight: ["\uD83E\uDD91", "\uD83E\uDEBC"], Midnight: ["\uD83D\uDC19", "\uD83E\uDEBC"], Abyss: ["\uD83E\uDD80", "\uD83E\uDD90"] };
    function zoneOf(d) { for (var i = 0; i < ZONES.length; i++) if (d <= ZONES[i].to) return ZONES[i]; return ZONES[3]; }
    var stop = loop(function (dt, t) {
      if (!model) return;
      var v = model.vals, vis = model.visual, depth = Number(v.depth) || 0, lamp = Number(v.lampPower) || 3;
      var target = vis.subState === "auto_lift" ? Math.max(0, Number(model.scope.safeDepth) || 0) : depth;
      subY += (target - subY) * Math.min(1, dt * 2);
      var z = zoneOf(subY);
      var light = Math.max(0, 1 - subY / 1000);
      ctx.fillStyle = z.col; ctx.fillRect(0, 0, 580, H);
      ctx.fillStyle = "rgba(255,255,255," + (0.35 * light) + ")"; ctx.fillRect(0, 0, 580, H);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      snow.forEach(function (s) { s.y += 10 * dt; if (s.y > H) s.y = 0; ctx.fillRect(s.x, s.y, 2, 2); });
      /* lamp cone */
      var cone = 60 + lamp * 45;
      var g = ctx.createRadialGradient(330, 250, 10, 330, 250, cone * 1.6);
      g.addColorStop(0, "rgba(255,240,180," + (0.25 + lamp * 0.08) + ")"); g.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(300, 250); ctx.arc(300, 250, cone * 1.6, -0.45, 0.45); ctx.closePath(); ctx.fill();
      ctx.font = "34px system-ui, sans-serif";
      var list = CREATURES[z.name];
      list.forEach(function (e, i) { var x = 380 + ((t * 30 + i * 120) % 200), y = 170 + i * 110; var seen = light > 0.2 || Math.abs(y - 250) < cone; if (seen) ctx.fillText(e, x, y); });
      /* sub */
      ctx.save(); ctx.translate(220, 250 + Math.sin(t * 2) * 4);
      ctx.fillStyle = "#ffc83d"; ctx.beginPath(); ctx.ellipse(0, 0, 70, 30, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#7fd6ff"; ctx.beginPath(); ctx.arc(30, -4, 12, 0, 7); ctx.fill();
      ctx.fillStyle = vis.warningLight === "on" && Math.sin(t * 10) > 0 ? "#ff3b3b" : "#555"; ctx.beginPath(); ctx.arc(-10, -34, 7, 0, 7); ctx.fill();
      ctx.restore();
      label(ctx, z.name + " Zone", 20, 36, "#fff", 22);
      label(ctx, Math.round(subY) + " m deep", 20, 62, "#e0f0ff", 16);
      /* depth gauge */
      ctx.fillStyle = "#0b0f2e"; ctx.fillRect(580, 0, 220, H);
      var top = 30, bot = 470;
      ZONES.reduce(function (prev, zz) { var y0 = top + prev / 6000 * (bot - top), y1 = top + zz.to / 6000 * (bot - top); ctx.fillStyle = zz.col; ctx.fillRect(610, y0, 40, y1 - y0); label(ctx, zz.name, 660, (y0 + y1) / 2 + 5, "#cfd3ff", 13); return zz.to; }, 0);
      var safeY = top + Math.min(6000, Number(model.scope.safeDepth) || 0) / 6000 * (bot - top);
      ctx.strokeStyle = "#ff8a8f"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(600, safeY); ctx.lineTo(660, safeY); ctx.stroke(); ctx.setLineDash([]);
      var sy = top + subY / 6000 * (bot - top);
      ctx.fillStyle = "#ffc83d"; ctx.beginPath(); ctx.moveTo(598, sy); ctx.lineTo(610, sy - 7); ctx.lineTo(610, sy + 7); ctx.fill();
      label(ctx, "Depth", 610, 20, "#fff", 13);
      if (vis.subState === "auto_lift") label(ctx, "Too deep! Lifting up", 20, 470, "#ffb3b5", 18);
    });
    return { update: function (m) { model = m; }, destroy: stop, fit: c.fit };
  };

  /* Generic fallback for any future lab id: shows the values as bars. */
  sims.generic = function (canvas) {
    var c = setup(canvas), ctx = c.ctx, model = null, lab = null;
    var stop = loop(function () {
      if (!model) return;
      ctx.fillStyle = "#0b0f2e"; ctx.fillRect(0, 0, W, H);
      var vars = (lab && lab.simulation.variables) || [];
      vars.forEach(function (v, i) {
        var val = Number(model.vals[v.id]), pct = (val - v.min) / ((v.max - v.min) || 1);
        label(ctx, v.label + ": " + val, 40, 80 + i * 90, "#fff", 18);
        ctx.fillStyle = "#2b2f77"; ctx.fillRect(40, 92 + i * 90, 700, 24); ctx.fillStyle = "#ffc83d"; ctx.fillRect(40, 92 + i * 90, 700 * pct, 24);
      });
    });
    return { update: function (m, l) { model = m; lab = l; }, destroy: stop, fit: c.fit };
  };
})();
