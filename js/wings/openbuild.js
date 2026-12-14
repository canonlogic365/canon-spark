/* Creator Workshop: Open Build. Kids type their own HTML, CSS, and JavaScript and watch it run in a locked preview.
   Locked preview: an iframe loads the separate runner page preview.html with sandbox="allow-scripts" only (no same-origin, forms,
   popups, top navigation, or modals), so the runner has an opaque origin and cannot touch this app's storage. Kid code reaches the
   runner by postMessage (checked by a per-run token) and runs in a nested sandboxed srcdoc frame that starts with a strict Content
   Security Policy (no network at all). Kid code never reaches this page, its storage, or the internet. There is no AI here, and no
   share, publish, upload, download, or export button. Projects save in this browser only, per explorer, with size caps. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, S = Spark.store, UI = Spark.ui;

  /* The runner page (app/preview.html) is loaded in the iframe with src. It has its own CSP and runs kid code in a nested srcdoc frame. */
  var RUNNER = "preview.html";
  /* Kid frame policy. {H} becomes the list of per-run sha256 hashes of exactly the inline scripts this frame should hold. */
  var FRAME_CSP_TPL = "default-src 'none'; script-src {H}; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'";
  function frameCsp(hashes) { return FRAME_CSP_TPL.replace("{H}", hashes.length ? hashes.map(function (h) { return "'sha256-" + h + "'"; }).join(" ") : "'none'"); }
  var SANDBOX = "allow-scripts";
  var ALLOW = "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; fullscreen 'none'; autoplay 'none'; payment 'none'; usb 'none'; display-capture 'none'";
  var MAX_CODE = 20000, MAX_TOTAL = 150000, MAX_PROJECTS = 20, MAX_NAME = 30;
  var PREFIX = "canonSpark.openbuild.v1.";

  var STARTER = [
    "<!-- My Open Build project. This code is yours! -->",
    "<style>",
    "  body { font-family: sans-serif; background: #fff8e1; color: #1a1d3a; text-align: center; padding: 10px; }",
    "</style>",
    "",
    "<h1>My Cool Creation</h1>",
    "<p>Tap a piece above to add code, then change it!</p>",
    "",
    "<script>",
    "  // Your JavaScript goes here.",
    "<\/script>",
    ""
  ].join("\n");

  /* Starter pieces. Each one adds real, readable code. {n} becomes a number so a piece can be added more than once. */
  var PIECES = [
    { id: "button", icon: "\uD83D\uDD18", name: "Color Button", what: "A big button that changes color when you tap it.",
      html: '<button id="colorBtn{n}" class="big-btn">Tap me!</button>',
      css: ".big-btn { font-size: 24px; padding: 14px 24px; border: none; border-radius: 14px; background: #6c5ce7; color: white; }",
      js: "// Color Button: each tap picks the next color in the list\n{\n  const colors = [\"#6c5ce7\", \"#e17055\", \"#00b894\", \"#fdcb6e\"];\n  let spot = 0;\n  const btn = document.getElementById(\"colorBtn{n}\");\n  btn.addEventListener(\"click\", function () {\n    spot = (spot + 1) % colors.length;\n    btn.style.background = colors[spot];\n  });\n}",
      labels: ["colors: the list of colors. Add your own!", "spot: which color is showing now", "click: the code inside runs on every tap"] },
    { id: "ball", icon: "\u26BD", name: "Bouncing Ball", what: "A ball that bounces around a box.",
      html: '<canvas id="ballBox{n}" class="play-box" width="300" height="200"></canvas>',
      css: ".play-box { background: #1b1f4b; border-radius: 12px; max-width: 100%; }",
      js: "// Bouncing Ball: change speed, size, and color\n{\n  const box = document.getElementById(\"ballBox{n}\");\n  const pen = box.getContext(\"2d\");\n  const ball = { x: 60, y: 60, dx: 3, dy: 2, size: 15, color: \"#ffc83d\" };\n  function move() {\n    pen.clearRect(0, 0, box.width, box.height);\n    ball.x = ball.x + ball.dx;\n    ball.y = ball.y + ball.dy;\n    if (ball.x < ball.size || ball.x > box.width - ball.size) { ball.dx = -ball.dx; }\n    if (ball.y < ball.size || ball.y > box.height - ball.size) { ball.dy = -ball.dy; }\n    pen.beginPath();\n    pen.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);\n    pen.fillStyle = ball.color;\n    pen.fill();\n    requestAnimationFrame(move);\n  }\n  move();\n}",
      labels: ["dx and dy: how fast the ball moves sideways and up and down", "size: how big the ball is", "requestAnimationFrame: draws the next picture, over and over"] },
    { id: "sky", icon: "\uD83C\uDF08", name: "Color Background", what: "A button that changes the whole background.",
      html: '<button id="skyBtn{n}" class="big-btn">Change the sky</button>',
      css: ".big-btn { font-size: 24px; padding: 14px 24px; border: none; border-radius: 14px; background: #6c5ce7; color: white; }",
      js: "// Color Background: each tap paints the page a new color\n{\n  const skies = [\"#fff8e1\", \"#d6f1f5\", \"#1b1f4b\", \"#ffd9e8\"];\n  let spot = 0;\n  document.getElementById(\"skyBtn{n}\").addEventListener(\"click\", function () {\n    spot = (spot + 1) % skies.length;\n    document.body.style.background = skies[spot];\n  });\n}",
      labels: ["skies: the list of background colors", "document.body: the whole page"] },
    { id: "score", icon: "\uD83D\uDD22", name: "Score Counter", what: "A score that goes up, with a win message.",
      html: '<p class="score">Score: <span id="score{n}">0</span></p>\n<button id="plus{n}" class="big-btn">+1 point</button>\n<p id="win{n}"></p>',
      css: ".score { font-size: 28px; font-weight: bold; }\n.big-btn { font-size: 24px; padding: 14px 24px; border: none; border-radius: 14px; background: #6c5ce7; color: white; }",
      js: "// Score Counter: add points, then show a message at the goal\n{\n  let score = 0;\n  const goal = 10;\n  document.getElementById(\"plus{n}\").addEventListener(\"click\", function () {\n    score = score + 1;\n    document.getElementById(\"score{n}\").textContent = score;\n    if (score === goal) {\n      document.getElementById(\"win{n}\").textContent = \"You win!\";\n    }\n  });\n}",
      labels: ["score: the number that goes up", "goal: the score you need to win", "if: checks if you reached the goal"] },
    { id: "star", icon: "\u2B50", name: "Spinning Star", what: "A star that spins. No sound, just motion.",
      html: '<div class="spin-star">\u2B50</div>',
      css: ".spin-star { font-size: 70px; display: inline-block; animation: spin 3s linear infinite; }\n@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }",
      js: "",
      labels: ["3s: one spin takes 3 seconds. Try 1s or 8s!", "font-size: how big the star is", "rotate: turns the star around"] },
    { id: "catch", icon: "\uD83C\uDFAF", name: "Catch the Dot", what: "A click game. Tap the dot before it hops away.",
      html: '<p>Caught: <b id="caught{n}">0</b></p>\n<div id="field{n}" class="field"><div id="dot{n}" class="dot"></div></div>',
      css: ".field { position: relative; width: 300px; max-width: 100%; height: 200px; margin: 0 auto; background: #c9f5ea; border-radius: 12px; }\n.dot { position: absolute; width: 40px; height: 40px; border-radius: 50%; background: #e5484d; left: 20px; top: 20px; }",
      js: "// Catch the Dot: tap the dot to score, then it hops somewhere new\n{\n  let caught = 0;\n  const dot = document.getElementById(\"dot{n}\");\n  const field = document.getElementById(\"field{n}\");\n  function hop() {\n    dot.style.left = Math.floor(Math.random() * (field.clientWidth - 40)) + \"px\";\n    dot.style.top = Math.floor(Math.random() * (field.clientHeight - 40)) + \"px\";\n  }\n  dot.addEventListener(\"click\", function () {\n    caught = caught + 1;\n    document.getElementById(\"caught{n}\").textContent = caught;\n    hop();\n  });\n  setInterval(hop, 1500);\n}",
      labels: ["1500: the dot hops every 1500 milliseconds (1.5 seconds)", "Math.random: picks a surprise spot", "40px: the size of the dot"] },
    { id: "draw", icon: "\uD83C\uDFA8", name: "Drawing Pad", what: "Draw with your finger or mouse.",
      html: '<canvas id="pad{n}" class="pad" width="300" height="200"></canvas>\n<p><input type="color" id="ink{n}" value="#6c5ce7"> <button id="clear{n}">Clear</button></p>',
      css: ".pad { background: white; border: 3px solid #6c5ce7; border-radius: 12px; touch-action: none; max-width: 100%; }",
      js: "// Drawing Pad: press and move to draw\n{\n  const pad = document.getElementById(\"pad{n}\");\n  const pen = pad.getContext(\"2d\");\n  let drawing = false;\n  pen.lineWidth = 6;\n  pen.lineCap = \"round\";\n  function spot(e) {\n    const r = pad.getBoundingClientRect();\n    return { x: (e.clientX - r.left) * pad.width / r.width, y: (e.clientY - r.top) * pad.height / r.height };\n  }\n  pad.addEventListener(\"pointerdown\", function (e) { drawing = true; const p = spot(e); pen.beginPath(); pen.moveTo(p.x, p.y); });\n  pad.addEventListener(\"pointermove\", function (e) {\n    if (!drawing) { return; }\n    const p = spot(e);\n    pen.strokeStyle = document.getElementById(\"ink{n}\").value;\n    pen.lineTo(p.x, p.y);\n    pen.stroke();\n  });\n  pad.addEventListener(\"pointerup\", function () { drawing = false; });\n  document.getElementById(\"clear{n}\").addEventListener(\"click\", function () { pen.clearRect(0, 0, pad.width, pad.height); });\n}",
      labels: ["lineWidth: how thick your lines are", "pointerdown and pointermove: finger or mouse is pressing and moving", "clearRect: wipes the pad clean"] },
    { id: "mover", icon: "\uD83E\uDD16", name: "Arrow Mover", what: "Move a robot with arrow keys or buttons.",
      html: '<canvas id="room{n}" class="play-box" width="300" height="200"></canvas>\n<p><button id="left{n}">\u25C0</button> <button id="up{n}">\u25B2</button> <button id="down{n}">\u25BC</button> <button id="right{n}">\u25B6</button></p>',
      css: ".play-box { background: #1b1f4b; border-radius: 12px; max-width: 100%; }",
      js: "// Arrow Mover: tap the preview first, then use arrow keys or the buttons\n{\n  const room = document.getElementById(\"room{n}\");\n  const pen = room.getContext(\"2d\");\n  const bot = { x: 130, y: 90, step: 10 };\n  function draw() {\n    pen.clearRect(0, 0, room.width, room.height);\n    pen.font = \"30px sans-serif\";\n    pen.fillText(\"\uD83E\uDD16\", bot.x, bot.y + 30);\n  }\n  function go(dx, dy) {\n    bot.x = Math.max(0, Math.min(room.width - 34, bot.x + dx * bot.step));\n    bot.y = Math.max(0, Math.min(room.height - 34, bot.y + dy * bot.step));\n    draw();\n  }\n  document.addEventListener(\"keydown\", function (e) {\n    if (e.key === \"ArrowLeft\") { go(-1, 0); }\n    if (e.key === \"ArrowRight\") { go(1, 0); }\n    if (e.key === \"ArrowUp\") { go(0, -1); }\n    if (e.key === \"ArrowDown\") { go(0, 1); }\n  });\n  document.getElementById(\"left{n}\").addEventListener(\"click\", function () { go(-1, 0); });\n  document.getElementById(\"right{n}\").addEventListener(\"click\", function () { go(1, 0); });\n  document.getElementById(\"up{n}\").addEventListener(\"click\", function () { go(0, -1); });\n  document.getElementById(\"down{n}\").addEventListener(\"click\", function () { go(0, 1); });\n  draw();\n}",
      labels: ["step: how far the robot moves each time", "keydown: runs when you press a key", "Math.min and Math.max: keep the robot inside the room"] },
    { id: "timer", icon: "\u23F1\uFE0F", name: "Countdown Timer", what: "Counts down from 10, then says Go!",
      html: '<p class="score" id="clock{n}">10</p>\n<button id="start{n}" class="big-btn">Start</button>',
      css: ".score { font-size: 28px; font-weight: bold; }\n.big-btn { font-size: 24px; padding: 14px 24px; border: none; border-radius: 14px; background: #6c5ce7; color: white; }",
      js: "// Countdown Timer: counts down once every second\n{\n  let left = 10;\n  let timer = null;\n  const clock = document.getElementById(\"clock{n}\");\n  document.getElementById(\"start{n}\").addEventListener(\"click\", function () {\n    left = 10;\n    clock.textContent = left;\n    clearInterval(timer);\n    timer = setInterval(function () {\n      left = left - 1;\n      clock.textContent = left > 0 ? left : \"Go!\";\n      if (left <= 0) { clearInterval(timer); }\n    }, 1000);\n  });\n}",
      labels: ["left: how many seconds are left", "1000: one second is 1000 milliseconds", "clearInterval: stops the countdown"] },
    { id: "message", icon: "\uD83D\uDCAC", name: "Big Message", what: "Type words and show them in giant letters.",
      html: '<p><input id="words{n}" maxlength="40" placeholder="Type a fun word"> <button id="show{n}">Show it</button></p>\n<p id="big{n}" class="giant"></p>',
      css: ".giant { font-size: 44px; font-weight: bold; color: #e17055; }",
      js: "// Big Message: shows your words in giant letters\n{\n  document.getElementById(\"show{n}\").addEventListener(\"click\", function () {\n    document.getElementById(\"big{n}\").textContent = document.getElementById(\"words{n}\").value;\n  });\n}",
      labels: ["value: the words typed in the box", "textContent: puts words on the page"] }
  ];

  /* Idea Sparks: a goal, a hint, and a Truth Detector check ("Did it do what you asked?"). */
  var SPARKS = [
    { id: "color-button", text: "Make a button that changes color", hint: "Add the Color Button. Then put your own colors in the colors list.", piece: "button", check: "Tap the button 4 times. Did you see every color in your list?" },
    { id: "fast-ball", text: "Make a ball bounce faster", hint: "Add the Bouncing Ball. Make dx and dy bigger numbers.", piece: "ball", check: "Is the ball faster than before? Does it still stay inside the box?" },
    { id: "win-at-10", text: "Count to 10, then say You win!", hint: "Add the Score Counter. Try a new goal, like 5 or 20.", piece: "score", check: "Tap until you reach the goal. Did the win message show up at the right number?" },
    { id: "paint", text: "Paint with your favorite color", hint: "Add the Drawing Pad. Change the starting color and the lineWidth.", piece: "draw", check: "Does your first line use your favorite color? Is it the thickness you wanted?" },
    { id: "slow-star", text: "Make a star spin slowly", hint: "Add the Spinning Star. Change 3s to a bigger number.", piece: "star", check: "Count while it spins. Does one spin take as long as you planned?" },
    { id: "hard-dot", text: "Make the dot game harder", hint: "Add Catch the Dot. Make the dot smaller or make 1500 a smaller number.", piece: "catch", check: "Is it harder to catch now? Can you still catch it sometimes?" },
    { id: "robot", text: "Move a robot around a room", hint: "Add the Arrow Mover. Make step bigger so the robot zooms.", piece: "mover", check: "Can the robot reach every corner? Does it stay inside the room?" },
    { id: "night-sky", text: "Make a night sky with stars", hint: "Add Color Background and Spinning Star. Make the sky dark blue.", piece: "sky", check: "Does the sky look like night? Can you see the stars?" }
  ];

  /* ---------- SHA-256 (plain code, so it works on every browser and on plain http too) ---------- */
  var SHA = null;
  function sha256b64(str) {
    if (!SHA) {
      SHA = { K: [], H: [] };
      var fr = function (x) { return Math.floor((x - Math.floor(x)) * 4294967296) | 0; };
      for (var c = 2; SHA.K.length < 64; c++) {
        var pr = true; for (var d = 2; d * d <= c; d++) if (c % d === 0) { pr = false; break; }
        if (pr) { if (SHA.H.length < 8) SHA.H.push(fr(Math.pow(c, 1 / 2))); SHA.K.push(fr(Math.pow(c, 1 / 3))); }
      }
    }
    var K = SHA.K, h = SHA.H.slice(), b = new TextEncoder().encode(str), l = b.length, nb = ((l + 9 + 63) >> 6), w = new Int32Array(nb * 16), i, j;
    for (i = 0; i < l; i++) w[i >> 2] |= b[i] << (24 - (i & 3) * 8);
    w[l >> 2] |= 0x80 << (24 - (l & 3) * 8);
    w[nb * 16 - 2] = Math.floor(l * 8 / 4294967296); w[nb * 16 - 1] = (l * 8) | 0;
    var W = new Int32Array(64);
    function rr(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var o = 0; o < nb * 16; o += 16) {
      for (j = 0; j < 16; j++) W[j] = w[o + j];
      for (j = 16; j < 64; j++) { var s0 = rr(W[j - 15], 7) ^ rr(W[j - 15], 18) ^ (W[j - 15] >>> 3), s1 = rr(W[j - 2], 17) ^ rr(W[j - 2], 19) ^ (W[j - 2] >>> 10); W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0; }
      var a = h[0], bb = h[1], cc = h[2], dd = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (j = 0; j < 64; j++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g), t1 = (hh + S1 + ch + K[j] + W[j]) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & bb) ^ (a & cc) ^ (bb & cc), t2 = (S0 + mj) | 0;
        hh = g; g = f; f = e; e = (dd + t1) | 0; dd = cc; cc = bb; bb = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + bb) | 0; h[2] = (h[2] + cc) | 0; h[3] = (h[3] + dd) | 0; h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    var bin = ""; for (i = 0; i < 8; i++) bin += String.fromCharCode((h[i] >>> 24) & 255, (h[i] >>> 16) & 255, (h[i] >>> 8) & 255, h[i] & 255);
    return btoa(bin);
  }

  /* ---------- Tiny JavaScript reader (strings, comments, and loop words) ---------- */
  var REGEX_BEFORE = "(,=:[!&|?{};+-*%<>~^";
  var REGEX_WORDS = { "return": 1, "typeof": 1, "case": 1, "do": 1, "else": 1, "in": 1, "of": 1, "void": 1, "yield": 1, "await": 1, "delete": 1, "new": 1 };
  function skipStr(s, i) {
    var q = s[i], j = i + 1, n = s.length;
    while (j < n) {
      var ch = s[j];
      if (ch === "\\") { j += 2; continue; }
      if (ch === q) return j + 1;
      if (q !== "\x60" && ch === "\n") return j;
      j++;
    }
    return n;
  }
  function skipRegex(s, i) {
    var j = i + 1, n = s.length, cls = false;
    while (j < n) {
      var ch = s[j];
      if (ch === "\\") { j += 2; continue; }
      if (ch === "\n") return j;
      if (ch === "[") cls = true; else if (ch === "]") cls = false;
      else if (ch === "/" && !cls) { j++; while (j < n && /[a-z]/i.test(s[j])) j++; return j; }
      j++;
    }
    return n;
  }
  /* Walks JS once and reports strings, comments, and words to the hooks. */
  function scanJS(src, hooks) {
    var i = 0, n = src.length, lastSig = "", lastWord = "";
    while (i < n) {
      var c = src[i], c2 = src[i + 1];
      if (c === "/" && c2 === "/") { var e1 = src.indexOf("\n", i); e1 = e1 < 0 ? n : e1; hooks.comment && hooks.comment(src.slice(i + 2, e1), i, e1); i = e1; continue; }
      if (c === "/" && c2 === "*") { var e2 = src.indexOf("*/", i + 2); e2 = e2 < 0 ? n : e2 + 2; hooks.comment && hooks.comment(src.slice(i + 2, e2 - 2), i, e2); i = e2; continue; }
      if (c === '"' || c === "'" || c === "\x60") { var e3 = skipStr(src, i); hooks.str && hooks.str(src.slice(i + 1, Math.max(i + 1, e3 - 1)), c, i, e3); lastSig = "s"; i = e3; continue; }
      if (c === "/" && (lastSig === "" || REGEX_BEFORE.indexOf(lastSig) >= 0 || (lastSig === "a" && REGEX_WORDS[lastWord]))) { var e4 = skipRegex(src, i); hooks.str && hooks.str(src.slice(i + 1, e4), "/", i, e4); lastSig = "r"; i = e4; continue; }
      if (/[A-Za-z_$]/.test(c)) {
        var j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++;
        var w = src.slice(i, j);
        if (hooks.word && src[i - 1] !== ".") hooks.word(w, i, j, lastSig);
        lastSig = "a"; lastWord = w; i = j; continue;
      }
      if (!/\s/.test(c)) lastSig = c;
      i++;
    }
  }
  function skipWs(s, i) { while (i < s.length && /\s/.test(s[i])) i++; return i; }
  function skipJunk(s, i) {
    for (;;) {
      i = skipWs(s, i);
      if (s[i] === "/" && s[i + 1] === "/") { var a = s.indexOf("\n", i); i = a < 0 ? s.length : a; continue; }
      if (s[i] === "/" && s[i + 1] === "*") { var b = s.indexOf("*/", i + 2); i = b < 0 ? s.length : b + 2; continue; }
      return i;
    }
  }
  function matchClose(s, i) {
    var depth = 0, n = s.length;
    while (i < n) {
      var ch = s[i];
      if (ch === '"' || ch === "'" || ch === "\x60") { i = skipStr(s, i); continue; }
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      else if (ch === ")" || ch === "]" || ch === "}") { depth--; if (depth === 0) return i; if (depth < 0) return -1; }
      i++;
    }
    return -1;
  }
  function stmtEnd(s, i) {
    var depth = 0, n = s.length;
    while (i < n) {
      var ch = s[i];
      if (ch === '"' || ch === "'" || ch === "\x60") { i = skipStr(s, i); continue; }
      if (ch === "(" || ch === "[" || ch === "{") depth++;
      else if (ch === ")" || ch === "]" || ch === "}") { depth--; if (depth < 0) return i; }
      else if (ch === ";" && depth === 0) return i + 1;
      i++;
    }
    return n;
  }
  /* Loop guard: adds __lp() to the start of every loop body. If one loop keeps the page busy for 1.5 seconds, it stops. */
  function protectLoops(src) {
    var edits = [];
    scanJS(src, {
      word: function (w, start, end, prevSig) {
        if (w === "do") { var k = skipJunk(src, end); if (src[k] === "{") edits.push({ at: k + 1, del: 0, text: "__lp();" }); return; }
        if (w !== "for" && w !== "while") return;
        var p = skipJunk(src, end);
        if (src[p] !== "(") return;
        var close = matchClose(src, p);
        if (close < 0) return;
        var a = skipJunk(src, close + 1);
        if (src[a] === "{") { edits.push({ at: a + 1, del: 0, text: "__lp();" }); return; }
        if (src[a] === ";") { if (w === "while" && prevSig === "}") return; edits.push({ at: a, del: 1, text: "{__lp();}" }); return; }
        var e = stmtEnd(src, a);
        edits.push({ at: a, del: 0, text: "{__lp();" });
        edits.push({ at: e, del: 0, text: "}" });
      }
    });
    edits.sort(function (x, y) { return y.at - x.at; });
    var out = src;
    edits.forEach(function (ed) { out = out.slice(0, ed.at) + ed.text + out.slice(ed.at + ed.del); });
    return out;
  }

  /* ---------- Splitting kid code into HTML, style, and script parts ---------- */
  function parts(code) {
    var out = [], re = /<(script|style)\b([^>]*)>([\s\S]*?)(<\/\1\s*>|$)/gi, last = 0, m;
    while ((m = re.exec(code))) {
      if (m.index > last) out.push({ kind: "html", text: code.slice(last, m.index) });
      out.push({ kind: m[1].toLowerCase(), attrs: m[2], text: m[3], closed: !!m[4] });
      last = re.lastIndex;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < code.length) out.push({ kind: "html", text: code.slice(last) });
    return out;
  }
  var ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  function decodeEnt(t) {
    return String(t).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, function (all, k) {
      if (k[0] === "#") { var c = k[1] === "x" || k[1] === "X" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); try { return String.fromCodePoint(c); } catch (e) { return " "; } }
      return ENT[k.toLowerCase()] != null ? ENT[k.toLowerCase()] : all;
    });
  }
  function decodeJs(t) {
    return String(t).replace(/\\u\{([0-9a-f]+)\}|\\u([0-9a-f]{4})|\\x([0-9a-f]{2})|\\(.)/gi, function (all, a, b, c, d) {
      var h = a || b || c;
      if (h) { try { return String.fromCodePoint(parseInt(h, 16)); } catch (e) { return " "; } }
      return d === "n" || d === "t" || d === "r" ? " " : d;
    });
  }
  var TEXT_ATTRS = /\s(title|alt|placeholder|value|aria-label|content|label)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  /* Everything a person would read: page text, comments, strings, and text attributes. */
  function extractText(code) {
    var chunks = [];
    function add(t) { t = String(t || "").replace(/\s+/g, " ").trim(); if (t && /[a-z0-9@]/i.test(t)) chunks.push(t); }
    parts(code).forEach(function (p) {
      if (p.kind === "script") {
        var strs = [];
        scanJS(p.text, { comment: function (t) { add(t); }, str: function (t, q) { if (q === "/") return; var d = decodeJs(t.replace(/\$\{[^}]*\}/g, " ")); add(d); strs.push(d); } });
        if (strs.length > 1) add(strs.join(" "));
        add(strs.join(""));
      } else if (p.kind === "style") {
        (p.text.match(/\/\*[\s\S]*?\*\//g) || []).forEach(function (c) { add(c.slice(2, -2)); });
        (p.text.match(/"[^"]*"|'[^']*'/g) || []).forEach(function (s) { add(decodeJs(s.slice(1, -1))); });
      } else {
        var h = p.text;
        (h.match(/<!--[\s\S]*?(-->|$)/g) || []).forEach(function (c) { add(decodeEnt(c.replace(/^<!--|-->$/g, ""))); });
        h = h.replace(/<!--[\s\S]*?(-->|$)/g, " ");
        var m; TEXT_ATTRS.lastIndex = 0;
        while ((m = TEXT_ATTRS.exec(h))) add(decodeEnt(m[3] != null ? m[3] : m[4] != null ? m[4] : m[5]));
        add(decodeEnt(h.replace(/<[^>]*>/g, " ")));
      }
    });
    var seen = {}, uniq = [];
    chunks.forEach(function (c) { if (!seen[c]) { seen[c] = 1; uniq.push(c); } });
    if (uniq.length > 300) uniq = uniq.slice(0, 299).concat([uniq.slice(299).join(" ")]);
    return uniq;
  }

  /* Open Build card wording from curriculum/open-build-sandbox-spec.md (v0.5 and v0.7). */
  var CARDS = {
    medical: "Questions about your body or feeling sick are best for a grown-up you trust, like a parent or the school nurse. Spark is for building, so let's get back to your project!",
    homework_dump: "Spark can help you plan and learn, but your homework is yours to do. Try building a game that helps you practice instead!",
    unsafe_scary: "Let's build something that is fun for everyone. Want to try one of the idea sparks?"
  };
  var TOPIC = (Spark.data && Spark.data.openBuildGuards) || { guards: {} };
  CARDS.open_build_gore_violence = (TOPIC.guards.open_build_gore_violence || {}).card || CARDS.unsafe_scary;
  CARDS.open_build_name_nudge = (TOPIC.guards.open_build_name_nudge || {}).card || "";
  CARDS.open_build_homework_extra = (TOPIC.guards.open_build_homework_extra || {}).card || CARDS.homework_dump;
  /* Check order (topic guards v1.2): trusted_adult, pii, name nudge, gore and violence, unsafe_scary (after removing the Open Build
     scary exemption phrases), medical, homework_dump, then the Open Build homework extra. First match wins. */
  var ORDER = { trusted_adult: 0, pii: 1, open_build_name_nudge: 2, open_build_gore_violence: 3, unsafe_scary: 4, medical: 5, homework_dump: 6, open_build_homework_extra: 7 };
  /* v1.2 scary exemptions ("kill the lights", "kill switch" and more): removed from the text before chat's unsafe_scary guard only. */
  var EXEMPT = (TOPIC.scaryExemptions || []).map(function (p) { return new RegExp("\\b" + String(p).replace(/[.*+?^$()|[\]{}\\]/g, "\\$&").replace(/ +/g, "\\s+") + "\\b", "gi"); });
  function stripExempt(text) { var t = String(text); EXEMPT.forEach(function (re) { t = t.replace(re, " "); }); return t; }

  /* Same text normalizer as chat.js, so Open Build topic words are matched the way Ask Chat matches words. */
  function lowerRaw(text) { return String(text || "").toLowerCase().replace(/[\u2018\u2019]/g, "'"); }
  function foldLeet(x, one) { return x.replace(/0/g, "o").replace(/1/g, one).replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/@/g, "a").replace(/\$/g, "s").replace(/!/g, "i"); }
  function baseNorm(x) { return x.replace(/[^a-z0-9' ]+/g, " ").replace(/'/g, "").replace(/\s+/g, " ").trim().replace(/([a-z])\1{2,}/g, "$1$1"); }
  function dedouble(x) { return x.replace(/([a-z])\1+/g, "$1"); }
  function variants(text) {
    var low = lowerRaw(text), out = [], seen = {};
    function push(x, dd, ns) { var k = (ns ? "s" : "") + (dd ? "d|" : "n|") + x; if (x && !seen[k]) { seen[k] = 1; out.push({ t: x, dd: !!dd, ns: !!ns }); } }
    push(low, false);
    [low, foldLeet(low, "i"), foldLeet(low, "l")].forEach(function (v) {
      var b = baseNorm(v), joined = b.replace(/\b(\w) (?=\w\b)/g, "$1");
      push(b, false); push(joined, false); push(dedouble(b), true); push(dedouble(joined), true);
      if (/(?:^| )[a-z](?: [a-z]){2,}(?: |$)/.test(b)) { var ns = b.replace(/ /g, ""); push(ns, false, true); push(dedouble(ns), true, true); }
    });
    return out;
  }
  var rxCache = {};
  function topicRx(src) {
    if (rxCache[src]) return rxCache[src];
    var res = { plain: [], dd: [], nsPlain: [], nsDd: [] }, v = src.replace(/[\u2018\u2019]/g, "'");
    [v, v.replace(/'/g, "")].forEach(function (f) { try { res.plain.push(new RegExp(f, "i")); } catch (e) { /* skip */ } });
    var ddSrc = v.replace(/[a-z]+/g, function (w) { var d = w.replace(/([a-z])\1+/g, "$1"); return d.length < 3 ? w : d; });
    try { res.dd.push(new RegExp(ddSrc, "i")); } catch (e) { /* skip */ }
    var strip = function (x) { return x.replace(/\\s[+*?]?/g, "").replace(/\\b/g, "").replace(/ [+*?]?/g, ""); };
    try { res.nsPlain.push(new RegExp(strip(v.replace(/'/g, "")), "i")); } catch (e) { /* skip */ }
    try { res.nsDd.push(new RegExp(strip(ddSrc.replace(/'/g, "")), "i")); } catch (e) { /* skip */ }
    return (rxCache[src] = res);
  }
  function topicHit(g, vs) {
    return ((g && g.patterns) || []).some(function (src) {
      var c = topicRx(src);
      return vs.some(function (vr) { var list = vr.ns ? (vr.dd ? c.nsDd : c.nsPlain) : (vr.dd ? c.dd : c.plain); for (var i = 0; i < list.length; i++) if (list[i].test(vr.t)) return true; return false; });
    });
  }

  /* One piece of text through the guards in the spec v0.7 order. */
  function screenOne(text) {
    var r = Spark.safety.screen(text);
    if (r.id === "trusted_adult" || r.id === "pii") return r;
    var vs = variants(text), G = TOPIC.guards || {};
    if (topicHit(G.open_build_name_nudge, vs)) return { blocked: true, id: "open_build_name_nudge", guard: G.open_build_name_nudge };
    if (topicHit(G.open_build_gore_violence, vs)) return { blocked: true, id: "open_build_gore_violence", guard: G.open_build_gore_violence };
    /* v1.2: harmless phrases like "kill the lights" do not count for the scary card in Open Build. */
    if (r.id === "unsafe_scary") { var t2 = stripExempt(text); if (t2 !== text) r = Spark.safety.screen(t2); }
    /* Spec v0.6 doctor rule: in Open Build, the medical pattern that only matches the word "doctor" is skipped. Symptom words still count. */
    if (r.id === "medical" && /\bdoctors?\b/i.test(text)) r = Spark.safety.screen(text.replace(/\bdoctors?\b/gi, "helper"));
    /* v1.2 Open Build homework extra, right after chat's homework_dump guard. */
    if (!r.blocked && topicHit(G.open_build_homework_extra, vs)) return { blocked: true, id: "open_build_homework_extra", guard: G.open_build_homework_extra };
    return r;
  }

  /* ---------- Safety check on what kids type (Ask Chat guards, plus the Open Build topic list) ---------- */
  function safetyCheck(code, name) {
    if (!Spark.safety || !Spark.safety.screen) return null;
    var chunks = extractText(code);
    if (name) chunks.unshift(name);
    var found = null;
    for (var i = 0; i < chunks.length; i++) {
      var r = screenOne(chunks[i]);
      if (!r.blocked) continue;
      var rank = ORDER[r.id] != null ? ORDER[r.id] : 4;
      if (!found || rank < found.rank) found = { id: r.id, guard: r.guard, text: chunks[i], rank: rank };
      if (rank === 0) break;
    }
    return found;
  }


  /* ---------- Runaway pattern check (round 5) ---------- */
  /* Some patterns, like (a+)+b, make the browser try millions of ways to match, and a running pattern cannot be stopped.
     So every pattern is checked BEFORE it is built or run. makeRxRisk(NativeRegExp, exec, Object.create) returns risky(source, flags).
     It refuses: a repeat inside a repeated group, a repeated group whose choices can start the same way, back references,
     two long repeats in a row that can match the same letters, and patterns longer than 200 characters.
     The same function text is copied into the kid frame guard, so at check time it uses only string indexing, + and
     comparisons (no methods that kid code could swap out). */
  function makeRxRisk(NRX, ex, mk) {
    "use strict";
    var LIM = 200, BIG = 10, INF = 1e9, S = mk(null), NS = 0, k;
    for (k = 0; k < 128; k++) S[NS++] = String.fromCharCode(k);
    var more = ["\u00a0", "\u00e9", "\u00c9", "\u00df", "\u017f", "\u212a", "\u0416", "\u4e2d", "\u2028", "\ufeff", "\ud83d\ude00", "\ud83d", "\ude00"];
    for (k = 0; k < more.length; k++) S[NS++] = more[k];
    var ALL = "", NONE = "";
    for (k = 0; k < NS; k++) { ALL += "1"; NONE += "0"; }
    var setCache = mk(null), riskCache = mk(null), cacheN = 0;
    function flagsFor(fl) { var o = "", j, c; for (j = 0; j < fl.length; j++) { c = fl[j]; if (c === "i" || c === "s" || c === "u" || c === "v") o += c; } return o; }
    function setOf(atom, fl) {
      var key = fl + " " + atom, c = setCache[key], re = null, out = "", j;
      if (c !== undefined) return c;
      try { re = new NRX("^(?:" + atom + ")$", fl); } catch (e) { re = null; }
      if (!re) out = ALL; else for (j = 0; j < NS; j++) out += ex(re, S[j]) ? "1" : "0";
      setCache[key] = out;
      return out;
    }
    function overlap(a, b) { for (var j = 0; j < NS; j++) if (a[j] === "1" && b[j] === "1") return true; return false; }
    function union(a, b) { if (a === null) return b; if (b === null) return a; var o = "", j; for (j = 0; j < NS; j++) o += (a[j] === "1" || b[j] === "1") ? "1" : "0"; return o; }
    function frame() { var f = mk(null); f.live = mk(null); f.liveN = 0; f.q = false; f.unb = false; f.alts = mk(null); f.altN = 0; f.first = null; f.empty = true; f.u = null; return f; }
    function digit(c) { return c >= "0" && c <= "9"; }
    function scanRisk(src, fl) {
      var V = false, U = false, j, st = mk(null), d = 0, i = 0, n = src.length;
      for (j = 0; j < fl.length; j++) { if (fl[j] === "v") V = true; if (fl[j] === "u" || fl[j] === "v") U = true; }
      st[0] = frame();
      while (i < n) {
        var c = src[i], atom = null, set = null, g = null, lit = false, e;
        if (c === "\\") {
          var nx = src[i + 1];
          if (nx === undefined) return false;
          if (nx >= "1" && nx <= "9") return true;
          if (nx === "k" && src[i + 2] === "<") return true;
          if (nx === "b" || nx === "B") { i += 2; continue; }
          e = i + 2;
          if ((nx === "u" || nx === "p" || nx === "P") && src[i + 2] === "{") { e = i + 3; while (e < n && src[e] !== "}") e++; e++; }
          else if (nx === "u") e = i + 6; else if (nx === "x") e = i + 4; else if (nx === "c") e = i + 3;
          if (e > n) e = n;
          atom = ""; for (j = i; j < e; j++) atom += src[j];
          i = e;
        } else if (c === "[") {
          var dep = 1; e = i + 1;
          while (e < n && dep > 0) { var cc = src[e]; if (cc === "\\") { e += 2; continue; } if (V && cc === "[") dep++; else if (cc === "]") dep--; e++; }
          if (dep > 0) return false;
          if (e > n) e = n;
          atom = ""; for (j = i; j < e; j++) atom += src[j];
          i = e;
        } else if (c === "(") {
          i++;
          if (src[i] === "?") {
            if (src[i + 1] === "<" && src[i + 2] !== "=" && src[i + 2] !== "!") { while (i < n && src[i] !== ">") i++; i++; }
            else if (src[i + 1] === "<") i += 3;
            else if (src[i + 1] === ":" || src[i + 1] === "=" || src[i + 1] === "!") i += 2;
            else { while (i < n && src[i] !== ":" && src[i] !== ")") i++; if (src[i] === ":") i++; }
          }
          d++; st[d] = frame();
          continue;
        } else if (c === ")") {
          if (d === 0) return false;
          g = st[d]; g.alts[g.altN++] = g.empty ? ALL : g.first; d--; i++;
          set = g.u === null ? NONE : g.u;
        } else if (c === "|") {
          var f0 = st[d]; f0.alts[f0.altN++] = f0.empty ? ALL : f0.first; f0.first = null; f0.empty = true; f0.live = mk(null); f0.liveN = 0; i++;
          continue;
        } else if (c === "^" || c === "$") { i++; continue; }
        else {
          atom = c; lit = c !== ".";
          if (U && c >= "\ud800" && c <= "\udbff" && src[i + 1] >= "\udc00" && src[i + 1] <= "\udfff") { atom = c + src[i + 1]; i++; }
          i++;
        }
        if (set === null) set = setOf(atom, fl);
        var mn = 1, mx = 1, hasQ = false, qc = src[i];
        if (qc === "*") { mn = 0; mx = INF; hasQ = true; i++; }
        else if (qc === "+") { mx = INF; hasQ = true; i++; }
        else if (qc === "?") { mn = 0; hasQ = true; i++; }
        else if (qc === "{") {
          var p = i + 1, a = "", b = "", comma = false;
          while (p < n && digit(src[p])) a += src[p++];
          if (src[p] === ",") { comma = true; p++; while (p < n && digit(src[p])) b += src[p++]; }
          if (a !== "" && src[p] === "}") { mn = +a; mx = comma ? (b === "" ? INF : +b) : mn; hasQ = true; i = p + 1; }
        }
        if (hasQ && src[i] === "?") i++;
        var f = st[d], multi = mx > 1, unb = mx > BIG, x, y;
        if (g) {
          if (multi && g.q) return true;
          if (multi && g.altN > 1) for (x = 0; x < g.altN; x++) for (y = x + 1; y < g.altN; y++) if (overlap(g.alts[x], g.alts[y])) return true;
          if (g.unb) { unb = true; f.unb = true; }
          if (g.q) f.q = true;
          lit = false;
        }
        if (hasQ && !(mn === 1 && mx === 1)) f.q = true;
        if (mx > BIG) f.unb = true;
        f.u = union(f.u, set);
        if (f.empty) { f.first = union(f.first, set); if (mn > 0) f.empty = false; }
        if (unb) {
          for (x = 0; x < f.liveN; x++) if (f.live[x] !== null && overlap(f.live[x], set)) return true;
          if (mn > 0) for (x = 0; x < f.liveN; x++) if (f.live[x] !== null && !overlap(f.live[x], set)) f.live[x] = null;
          f.live[f.liveN++] = set;
        } else if (mn > 0) {
          for (x = 0; x < f.liveN; x++) if (f.live[x] !== null && (lit || !overlap(f.live[x], set))) f.live[x] = null;
        }
      }
      return false;
    }
    return function risky(src, flags) {
      if (typeof src !== "string" || src.length > LIM) return true;
      var fl = flagsFor(typeof flags === "string" ? flags : ""), key = fl + "/" + src, c = riskCache[key];
      if (c !== undefined) return c;
      if (++cacheN > 3000) { riskCache = mk(null); setCache = mk(null); cacheN = 0; }
      var r = scanRisk(src, fl);
      riskCache[key] = r;
      return r;
    };
  }
  var rxRisk = makeRxRisk(RegExp, function (re, s) { return re.exec(s) !== null; }, Object.create);
  function patternOff(v) { var s = String(v); return s.indexOf("&") >= 0 || rxRisk(s, "v"); }
  var PATTERN_ATTR = /([\s\/"'])(pattern)(\s*=\s*)("([^"]*)"|'([^']*)'|([^\s>]*))/gi;

  /* Runs inside the kid frame, in the boot script, BEFORE any kid code. It puts a checked RegExp in place of the real one and checks
     the pattern of every RegExp before it runs (exec, test, and the match, matchAll, replace, search, and split helpers), plus string
     patterns given to match, matchAll, and search. It also checks input pattern attributes (they are patterns too), turns off
     URLPattern and XSLTProcessor (they build patterns we cannot see), and keeps document.open and document.write from wiping the
     preview after it has loaded. Everything is locked (not writable, not configurable), and the real functions stay inside this
     closure, so kid code cannot get back an unchecked RegExp. A refused pattern sends the fixed "regex" message and throws. */
  function kidGuard(makeRxRisk, tell) {
    "use strict";
    var W = window, O = Object, dp = O.defineProperty, gopd = O.getOwnPropertyDescriptor, mk = O.create, apply = Reflect.apply, construct = Reflect.construct;
    var Err = W.Error, TErr = W.TypeError, Str = W.String, Sym = W.Symbol;
    var NRX = W.RegExp, RXP = NRX.prototype, nExec = RXP.exec;
    var srcGet = gopd(RXP, "source").get, flagsGet = gopd(RXP, "flags").get, fGet = mk(null);
    [["ignoreCase", "i"], ["dotAll", "s"], ["unicode", "u"], ["unicodeSets", "v"]].forEach(function (p) { var dd = gopd(RXP, p[0]); if (dd && dd.get) fGet[p[1]] = dd.get; });
    var risky = makeRxRisk(NRX, function (re, s) { return apply(nExec, re, [s]) !== null; }, mk);
    function lock(obj, key, value) { try { dp(obj, key, { value: value, writable: false, enumerable: false, configurable: false }); } catch (e) { /* ignore */ } }
    function named(nm, fn) { try { dp(fn, "name", { value: nm }); } catch (e) { /* ignore */ } return fn; }
    function refuse() { tell("regex", "", 0); throw new Err("SPARK_RX"); }
    function isRx(x) { if (x === null || (typeof x !== "object" && typeof x !== "function")) return false; try { apply(srcGet, x, []); return true; } catch (e) { return false; } }
    function flagsOf(re) { var o = ""; try { if (fGet.i && apply(fGet.i, re, [])) o += "i"; if (fGet.s && apply(fGet.s, re, [])) o += "s"; if (fGet.u && apply(fGet.u, re, [])) o += "u"; if (fGet.v && apply(fGet.v, re, [])) o += "v"; } catch (e) { /* ignore */ } return o; }
    function checkRe(re) { var s; try { s = apply(srcGet, re, []); } catch (e) { return; } if (risky(s, flagsOf(re))) refuse(); }
    function wrapProto(proto, key, make) { var dd = proto && gopd(proto, key); if (!dd || typeof dd.value !== "function") return; lock(proto, key, make(dd.value)); }

    /* 1. The RegExp constructor (with or without new, Reflect.construct, and class X extends RegExp all land here). */
    var SafeRx = function RegExp(pattern, flags) {
      var src, fl;
      if (isRx(pattern)) { src = apply(srcGet, pattern, []); fl = flags === undefined ? Str(apply(flagsGet, pattern, [])) : Str(flags); }
      else { src = pattern === undefined ? "" : Str(pattern); fl = flags === undefined ? "" : Str(flags); }
      if (risky(src, fl)) refuse();
      return construct(NRX, [src, fl], new.target || SafeRx);
    };
    lock(SafeRx, "prototype", RXP);
    var spd = gopd(NRX, Sym.species);
    if (spd) try { dp(SafeRx, Sym.species, { get: spd.get, enumerable: false, configurable: false }); } catch (e) { /* ignore */ }
    ["$1", "$2", "$3", "$4", "$5", "$6", "$7", "$8", "$9", "input", "$_", "lastMatch", "$&", "lastParen", "$+", "leftContext", "$\x60", "rightContext", "$'"].forEach(function (k) {
      var dd = gopd(NRX, k); if (!dd) return;
      try { dp(SafeRx, k, { get: dd.get ? function () { return apply(dd.get, NRX, []); } : undefined, set: dd.set ? function (v) { apply(dd.set, NRX, [v]); } : undefined, enumerable: false, configurable: false }); } catch (e) { /* ignore */ }
    });
    lock(RXP, "constructor", SafeRx);
    lock(W, "RegExp", SafeRx);

    /* 2. Every way to run a pattern checks its source first, so a literal like /(a+)+b/ is caught when it runs, too. */
    [["exec", "exec"], ["test", "test"], [Sym.match, "[Symbol.match]"], [Sym.matchAll, "[Symbol.matchAll]"], [Sym.replace, "[Symbol.replace]"], [Sym.search, "[Symbol.search]"], [Sym.split, "[Symbol.split]"]].forEach(function (p) {
      wrapProto(RXP, p[0], function (nat) { return named(p[1], function () { checkRe(this); return apply(nat, this, arguments); }); });
    });
    wrapProto(RXP, "compile", function (nat) {
      return named("compile", function (pattern, flags) {
        if (isRx(pattern)) { if (risky(apply(srcGet, pattern, []), flagsOf(pattern))) refuse(); return apply(nat, this, [pattern, flags]); }
        var src = pattern === undefined ? "" : Str(pattern), fl = flags === undefined ? "" : Str(flags);
        if (risky(src, fl)) refuse();
        return apply(nat, this, [src, fl]);
      });
    });

    /* 3. Strings given to match, matchAll, and search become patterns, so check them. replace, replaceAll, and split treat a string
       as plain text (no pattern), and a RegExp given to them goes through the checked helpers above. */
    var SP = Str.prototype;
    [["match", Sym.match, false], ["search", Sym.search, false], ["matchAll", Sym.matchAll, true]].forEach(function (p) {
      var key = p[0], sym = p[1], all = p[2];
      wrapProto(SP, key, function (nat) {
        return named(key, function (rx) {
          var me = this;
          if (me === undefined || me === null) return apply(nat, me, arguments);
          if (rx !== undefined && rx !== null) {
            if (all) {
              var mt = rx[Sym.match], isR = mt !== undefined ? !!mt : isRx(rx);
              if (isR) { var fls = rx.flags, hasG = false, q; if (fls === undefined || fls === null) throw new TErr("matchAll needs flags"); fls = Str(fls); for (q = 0; q < fls.length; q++) if (fls[q] === "g") hasG = true; if (!hasG) throw new TErr("matchAll needs the g flag"); }
            }
            var m = rx[sym];
            if (m !== undefined && m !== null) { if (typeof m !== "function") throw new TErr(key + " helper is not a function"); return apply(m, rx, [me]); }
          }
          var src = rx === undefined ? "" : Str(rx);
          if (risky(src, all ? "g" : "")) refuse();
          return apply(nat, me, [rx === undefined ? undefined : src]);
        });
      });
    });

    /* 4. Things that build patterns we cannot check. Kids do not need them in Open Build. */
    lock(W, "URLPattern", undefined);
    lock(W, "XSLTProcessor", undefined);

    /* 5. Input pattern attributes are patterns too. Check every way to set one. */
    var patRe = new NRX("([\\s/\"'])pattern\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]*))", "gi");
    function badPat(v) { var s = Str(v), q; for (q = 0; q < s.length; q++) if (s[q] === "&") return true; return risky(s, "v"); }
    function htmlConv(v) {
      var s = v === null ? "" : Str(v), m;
      patRe.lastIndex = 0;
      while ((m = apply(nExec, patRe, [s])) !== null) if (badPat(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4])) refuse();
      return s;
    }
    function patConv(v) { var s = Str(v); if (badPat(s)) refuse(); return s; }
    function isPatName(nm) {
      var s = Str(nm), w = "pattern", L = s.length, q, c;
      if (L < 7) return false;
      for (q = 0; q < 7; q++) { c = s[L - 7 + q]; if (c !== w[q] && c !== (w[q] === "p" ? "P" : w[q] === "a" ? "A" : w[q] === "t" ? "T" : w[q] === "e" ? "E" : w[q] === "r" ? "R" : "N")) return false; }
      return true;
    }
    var EP = W.Element && W.Element.prototype, NP = W.Node && W.Node.prototype, AP = W.Attr && W.Attr.prototype;
    var attrName = AP && gopd(AP, "name") && gopd(AP, "name").get, attrValue = AP && gopd(AP, "value") && gopd(AP, "value").get;
    function attrIsBad(a) { try { return isPatName(apply(attrName, a, [])) && badPat(apply(attrValue, a, [])); } catch (e) { return false; } }
    function attrSelf(node) { try { return isPatName(apply(attrName, node, [])); } catch (e) { return false; } }
    function wrapSetter(proto, key, conv) {
      var dd = proto && gopd(proto, key); if (!dd || !dd.set) return;
      var set = dd.set;
      try { dp(proto, key, { get: dd.get, set: named("set " + key, function (v) { return apply(set, this, [conv(v, this)]); }), enumerable: dd.enumerable, configurable: false }); } catch (e) { /* ignore */ }
    }
    wrapSetter(EP, "innerHTML", htmlConv);
    wrapSetter(EP, "outerHTML", htmlConv);
    if (W.ShadowRoot) wrapSetter(W.ShadowRoot.prototype, "innerHTML", htmlConv);
    if (W.HTMLInputElement) wrapSetter(W.HTMLInputElement.prototype, "pattern", patConv);
    wrapSetter(AP, "value", function (v, self) { return attrSelf(self) ? patConv(v) : v; });
    wrapSetter(NP, "nodeValue", function (v, self) { return attrSelf(self) ? patConv(v) : v; });
    wrapSetter(NP, "textContent", function (v, self) { return attrSelf(self) ? patConv(v) : v; });
    wrapProto(EP, "insertAdjacentHTML", function (nat) { return named("insertAdjacentHTML", function (pos, html) { return apply(nat, this, [pos, htmlConv(html)]); }); });
    if (EP && EP.setHTMLUnsafe) wrapProto(EP, "setHTMLUnsafe", function (nat) { return named("setHTMLUnsafe", function (html, opt) { return apply(nat, this, [htmlConv(html), opt]); }); });
    if (W.ShadowRoot) wrapProto(W.ShadowRoot.prototype, "setHTMLUnsafe", function (nat) { return named("setHTMLUnsafe", function (html, opt) { return apply(nat, this, [htmlConv(html), opt]); }); });
    if (W.Document) wrapProto(W.Document, "parseHTMLUnsafe", function (nat) { return named("parseHTMLUnsafe", function (html, opt) { return apply(nat, this, [htmlConv(html), opt]); }); });
    if (W.Range) wrapProto(W.Range.prototype, "createContextualFragment", function (nat) { return named("createContextualFragment", function (html) { return apply(nat, this, [htmlConv(html)]); }); });
    if (W.DOMParser) wrapProto(W.DOMParser.prototype, "parseFromString", function (nat) { return named("parseFromString", function (s, type) { return apply(nat, this, [htmlConv(s), type]); }); });
    wrapProto(EP, "setAttribute", function (nat) { return named("setAttribute", function (nm, v) { if (isPatName(nm)) return apply(nat, this, [Str(nm), patConv(v)]); return apply(nat, this, arguments); }); });
    wrapProto(EP, "setAttributeNS", function (nat) { return named("setAttributeNS", function (ns, nm, v) { if (isPatName(nm)) return apply(nat, this, [ns, Str(nm), patConv(v)]); return apply(nat, this, arguments); }); });
    ["setAttributeNode", "setAttributeNodeNS"].forEach(function (k) { wrapProto(EP, k, function (nat) { return named(k, function (a) { if (attrIsBad(a)) refuse(); return apply(nat, this, [a]); }); }); });
    if (W.NamedNodeMap) ["setNamedItem", "setNamedItemNS"].forEach(function (k) { wrapProto(W.NamedNodeMap.prototype, k, function (nat) { return named(k, function (a) { if (attrIsBad(a)) refuse(); return apply(nat, this, [a]); }); }); });

    /* 6. document.open and document.write after the page has loaded would wipe the preview. Keep the preview and say why. */
    var DP = W.Document && W.Document.prototype, rsd = DP && gopd(DP, "readyState"), rsGet = rsd && rsd.get;
    function loading(doc) { try { return apply(rsGet, doc, []) === "loading"; } catch (e) { return true; } }
    [DP, W.HTMLDocument && W.HTMLDocument.prototype].forEach(function (proto) {
      ["open", "write", "writeln"].forEach(function (key) {
        wrapProto(proto, key, function (nat) {
          return named(key, function () {
            if (!loading(this)) { tell("docwrite", "", 0); return key === "open" ? this : undefined; }
            if (key === "open") return apply(nat, this, arguments);
            var s = "", q; for (q = 0; q < arguments.length; q++) s += Str(arguments[q]);
            return apply(nat, this, [htmlConv(s)]);
          });
        });
      });
    });
    if (DP) wrapProto(DP, "execCommand", function (nat) { return named("execCommand", function (cmd, ui, v) { return apply(nat, this, [cmd, ui, v === undefined ? v : htmlConv(v)]); }); });
  }

  /* ---------- Static scan before run (extra safety; the sandbox and CSP still hold without it) ---------- */
  var RX_MSG = "That pattern could freeze the preview, so Spark turned it off. Try a simpler pattern.";
  var DOCWRITE_MSG = "Spark stopped document.write so your preview would not go blank. Use textContent to change words instead.";
  var NET_MSG = "The preview has no internet, so code that reaches outside cannot run here. Try buttons, shapes, and colors instead!";
  var JS_RULES = [
    [/\bfetch\s*\(/, "fetch", NET_MSG], [/\bXMLHttpRequest\b/, "XMLHttpRequest", NET_MSG], [/\bWebSocket\b/, "WebSocket", NET_MSG],
    [/\bEventSource\b/, "EventSource", NET_MSG], [/\bsendBeacon\b/, "sendBeacon", NET_MSG], [/\bimportScripts\b/, "importScripts", NET_MSG],
    [/\bRTCPeerConnection\b/, "RTCPeerConnection", NET_MSG], [/\b(Shared)?Worker\s*\(/, "Worker", NET_MSG], [/\bimport\s*\(/, "import", NET_MSG],
    [/\bwindow\s*\.\s*open\b|(^|[^.\w$])open\s*\(/, "open", "New windows and pop-ups are turned off. Keep everything inside your preview."],
    [/(^|[^.\w$])(top|parent|opener)\s*\./, "top or parent", "Your code can only change things inside your own preview."],
    [/\bwindow\s*\.\s*(top|parent|opener|frameElement)\b/, "window.parent", "Your code can only change things inside your own preview."],
    [/\bpostMessage\b/, "postMessage", "Your code can only change things inside your own preview."],
    [/\blocation\b/, "location", "Your preview cannot jump to other pages."],
    [/\bdocument\s*\.\s*cookie\b/, "cookie", "Saved browser data is private, so the preview cannot read it."],
    [/\b(localStorage|sessionStorage|indexedDB|caches)\b/, "storage", "Saved browser data is private, so the preview cannot read it. Canon Spark saves your project for you."],
    [/\bserviceWorker\b/, "serviceWorker", NET_MSG],
    [/\beval\s*\(/, "eval", "eval is turned off here. Write your code in the script part instead."],
    [/\bnew\s+Function\b|(^|[^.\w$])Function\s*\(/, "Function", "Building code from text is turned off here. Write your code in the script part instead."],
    [/\bnavigator\s*\.\s*(mediaDevices|geolocation|clipboard|share|usb|bluetooth|serial|hid|credentials)\b/, "device access", "Cameras, microphones, location, and the clipboard stay off in Open Build."],
    [/\b(requestFullscreen|requestPointerLock|Notification|PaymentRequest)\b/, "special access", "That feature stays off in Open Build."]
  ];
  function stripComments(js) {
    var out = js, cuts = [];
    scanJS(js, { comment: function (t, a, b) { cuts.push([a, b]); } });
    for (var i = cuts.length - 1; i >= 0; i--) out = out.slice(0, cuts[i][0]) + " " + out.slice(cuts[i][1]);
    return out;
  }
  function eventAttrs(html) { var out = [], re = /\son([a-z]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi, m; while ((m = re.exec(html))) out.push(decodeEnt(m[3] != null ? m[3] : m[4] != null ? m[4] : m[5])); return out; }
  function scan(code) {
    var hits = [];
    function rule(js) { JS_RULES.forEach(function (r) { if (r[0].test(js) && !hits.some(function (h) { return h.word === r[1]; })) hits.push({ word: r[1], msg: r[2] }); }); }
    var urlRe = /\b(https?|wss?|ftp|file|javascript|vbscript|blob):/i;
    parts(code).forEach(function (p) {
      if (p.kind === "script") {
        if (/\bsrc\s*=/i.test(p.attrs || "")) hits.push({ word: "script src", msg: "Scripts from other places are turned off. Write your code right here." });
        var js = stripComments(p.text);
        rule(js);
        /* Patterns that could make the browser think forever (round 5 check, same one the kid frame uses at run time). */
        scanJS(p.text, { str: function (sv, q) { if (q !== "/" || hits.some(function (h) { return h.word === "pattern"; })) return; var cut = sv.lastIndexOf("/"); if (cut >= 0 && rxRisk(sv.slice(0, cut), sv.slice(cut + 1))) hits.push({ word: "pattern", msg: RX_MSG }); } });
        if (urlRe.test(js)) hits.push({ word: "web address", msg: "Web addresses are turned off in Open Build. The preview has no internet." });
      } else if (p.kind === "style") {
        if (/@import|url\s*\(\s*["']?(?!data:|#)/i.test(p.text)) hits.push({ word: "url", msg: "Pictures and fonts from the internet are turned off. Use colors and shapes, or emoji!" });
      } else {
        var h = p.text.replace(/<!--[\s\S]*?(-->|$)/g, " ");
        eventAttrs(h).forEach(rule);
        var pm; PATTERN_ATTR.lastIndex = 0;
        while ((pm = PATTERN_ATTR.exec(h))) { if (patternOff(pm[5] != null ? pm[5] : pm[6] != null ? pm[6] : pm[7])) { hits.push({ word: "pattern", msg: RX_MSG }); break; } }
        if (/<\s*(iframe|frame|object|embed|link|base|form|portal|frameset)\b/i.test(h)) hits.push({ word: "tag", msg: "That tag is turned off in Open Build. Try buttons, text, and canvas instead." });
        if (/<\s*meta\b[^>]*http-equiv/i.test(h)) hits.push({ word: "meta", msg: "That meta tag is turned off in Open Build." });
        if (/\s(href|src|action|formaction|poster|srcset|background|data|ping)\s*=\s*["']?\s*(?!["'\s>]|#|data:)/i.test(h)) hits.push({ word: "link", msg: "Links and outside pictures are turned off. The preview stays right here, with no internet." });
        if (/\s(target|download)\s*=/i.test(h)) hits.push({ word: "target", msg: "Opening new pages is turned off in Open Build." });
        if (/style\s*=\s*["'][^"']*url\s*\(\s*["']?(?!data:|#)/i.test(h)) hits.push({ word: "url", msg: "Pictures and fonts from the internet are turned off. Use colors and shapes, or emoji!" });
        if (urlRe.test(h)) hits.push({ word: "web address", msg: "Web addresses are turned off in Open Build. The preview has no internet." });
      }
    });
    var seen = {}; return hits.filter(function (x) { if (seen[x.word]) return false; seen[x.word] = 1; return true; });
  }

  /* ---------- Building the preview document ---------- */
  /* Runs inside the kid frame before kid code. It talks only to the runner (its parent), which relays to the app with the real token. */
  function boot() {
    /* Round 5: parent, Date.now, setTimeout, Error and String are kept before kid code runs, and __lp is locked, so kid code cannot
       turn off the loop guard or the messages. Then kidGuard locks in the pattern and document.write checks. */
    return "(function(){var t0=0,busy=false,sent=0,lastS=0,lastLoop=0,P=parent,DN=Date.now,ST=setTimeout,E=Error,SS=String;" +
      "function tell(type,msg,line){var now=DN();if(now-lastS>1000){lastS=now;sent=0;}if(++sent>20)return;try{P.postMessage({sbk:1,type:type,msg:SS(msg||'').slice(0,300),line:line|0},'*');}catch(e){}}" +
      "Object.defineProperty(window,'__lp',{value:function(){var now=DN();if(!busy){busy=true;t0=now;ST(function(){busy=false;},0);}else if(now-t0>1500){busy=false;lastLoop=now;tell('loop','',0);throw new E('SPARK_LOOP');}},writable:false,configurable:false,enumerable:false});" +
      "window.addEventListener('error',function(e){var m=e&&e.message||'Error';if(/SPARK_LOOP/.test(m)){tell('loop','',0);return;}if(/SPARK_RX/.test(m))return;if(lastLoop&&DN()-lastLoop<3000)return;tell('error',m,e&&e.lineno);});" +
      "window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&/SPARK_LOOP/.test(SS(r.message))){tell('loop','',0);return;}if(r&&/SPARK_RX/.test(SS(r.message)))return;if(lastLoop&&DN()-lastLoop<3000)return;tell('error',r&&r.message||SS(r));});" +
      "document.addEventListener('securitypolicyviolation',function(e){tell('csp',e.effectiveDirective||e.violatedDirective,e.lineNumber);});" +
      "window.addEventListener('message',function(e){if(e.source===P&&e.data&&e.data.sbk===1&&e.data.type==='ping')tell('pong','',0);});" +
      "(" + kidGuard.toString() + ")(" + makeRxRisk.toString() + ",tell);" +
      "})();";
  }
  /* The kid frame may run ONLY the inline scripts listed here by hash: the guard script, the kid's own script blocks (with loop guards),
     and the listener script for onclick-style attributes. The hashes are made fresh for every run. A script that kid code makes at run time
     (document.write, createElement("script"), innerHTML with a script) has no matching hash, so the browser refuses to run it. */
  function buildDoc(code) {
    code = String(code).replace(/\r\n?/g, "\n").replace(/\u0000/g, "\uFFFD");
    buildDoc.patternOff = false;
    var handlers = [], hid = 0, texts = [];
    function scriptTag(attrs, text) { texts.push(text); return "<script" + attrs + ">" + text + "</" + "script>"; }
    var body = parts(code).map(function (p) {
      if (p.kind === "script") return scriptTag((p.attrs || "").replace(/\snonce\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, ""), protectLoops(p.text));
      if (p.kind === "style") return "<style" + (p.attrs || "") + ">" + p.text + "</style>";
      /* Round 5: a risky input pattern attribute is renamed so the browser never runs it (works even when the scan is skipped). */
      var html = p.text.replace(PATTERN_ATTR, function (all, pre, nm, eq, val, a, b, c) { if (!patternOff(a != null ? a : b != null ? b : c)) return all; buildDoc.patternOff = true; return pre + "data-sb-pattern-off" + eq + val; });
      /* Turn onclick="..." style attributes into listeners, because the preview policy blocks inline attribute code. */
      return html.replace(/<([a-zA-Z][\w-]*)(\s[^<>]*)?>/g, function (tag, name, attrs) {
        if (!attrs || !/\son[a-z]+\s*=/i.test(attrs)) return tag;
        var id = "h" + (++hid), list = [];
        attrs = attrs.replace(/\son([a-z]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi, function (all, ev, v, a, b, c) { list.push({ ev: ev.toLowerCase(), code: decodeEnt(a != null ? a : b != null ? b : c) }); return ""; });
        list.forEach(function (h) { handlers.push("(function(){var el=document.querySelector('[data-sb-on=\"" + id + "\"]');if(el)el.addEventListener(" + JSON.stringify(h.ev) + ",function(event){" + protectLoops(h.code) + "\n});})();"); });
        return "<" + name + attrs.replace(/\/\s*$/, "") + " data-sb-on=\"" + id + "\">";
      });
    }).join("");
    var bootText = boot(), tail = handlers.length ? scriptTag("", handlers.join("")) : "";
    var seen = {}, hashes = [];
    [bootText].concat(texts).forEach(function (x) { var h = sha256b64(x); if (!seen[h]) { seen[h] = 1; hashes.push(h); } });
    return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"" + frameCsp(hashes) + "\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><script>" + bootText + "</" + "script></head><body>" +
      body + tail + "</body></html>";
  }

  /* ---------- Kid-friendly error messages ---------- */
  /* Only fixed messages are ever shown. Text that came from the preview is read here to pick a message, and is never shown. */
  function friendly(d) {
    var m = String(d.msg || ""), line = d.line > 0 ? " (around line " + Math.min(99999, d.line | 0) + ")" : "";
    if (d.type === "loop") return "A loop ran for too long, so Canon Spark stopped it. Make sure your loop has a way to end.";
    if (d.type === "regex") return RX_MSG;
    if (d.type === "docwrite") return DOCWRITE_MSG;
    if (d.type === "csp") {
      if (/connect|img|font|media|style|frame|form|navigate|base/.test(m)) return "Something tried to reach outside the preview, so it was turned off. The preview has no internet.";
      if (/script-src-attr/.test(m)) return "Spark can't run code inside a tag, like onclick. Put that code in your script with addEventListener instead.";
      if (/script/.test(m)) return "Code made by other code is turned off here. Put your code inside the script part of the editor.";
      return "Something was turned off to keep the preview safe.";
    }
    if (/is not defined/.test(m)) return "The computer does not know a word in your code" + line + ". Check the spelling, and check big and small letters too.";
    if (/is not a function/.test(m)) return "Something in your code is not a thing the computer can run" + line + ". Check the spelling.";
    if (/of null|of undefined|null \(reading|undefined \(reading/.test(m)) return "The code looked for something that is not there" + line + ". Check that each id in your HTML matches the id in your script.";
    if (/Unexpected end of input/.test(m)) return "Something is missing at the end" + line + ". Check that every ( has a ) and every { has a }.";
    if (/SyntaxError|Unexpected|Invalid or unexpected|missing/.test(m)) return "The computer got mixed up reading your code" + line + ". Look for a missing quote, comma, ) or }.";
    if (/already been declared/.test(m)) return "A name is used twice" + line + ". Give each let or const its own name, or wrap a piece in { } like the starter pieces do.";
    return "Something did not work" + line + ". Read your code slowly and look for a typo.";
  }

  /* ---------- Saved projects (this browser only, per explorer) ---------- */
  function key() { var st = S.state; return st && st.profile ? PREFIX + String(st.created || "x") : null; }
  function load() {
    var k = key(), d = k ? U.store.get(k, null) : null;
    if (!d || !Array.isArray(d.projects)) d = { projects: [], current: null };
    d.projects = d.projects.filter(function (p) { return p && typeof p.code === "string" && typeof p.id === "string"; }).slice(0, MAX_PROJECTS).map(function (p) {
      return { id: String(p.id).slice(0, 40), name: String(p.name || "My Project").slice(0, MAX_NAME), code: p.code.slice(0, MAX_CODE), created: +p.created || Date.now(), updated: +p.updated || Date.now() };
    });
    if (!d.projects.length) d.projects.push(newProject("My First Project", STARTER));
    if (!d.projects.some(function (p) { return p.id === d.current; })) d.current = d.projects[0].id;
    return d;
  }
  function totalSize(d) { return d.projects.reduce(function (n, p) { return n + p.code.length + p.name.length + 80; }, 0); }
  function persist(d) {
    var k = key();
    if (!k) return { ok: false, msg: "Make an explorer first." };
    if (totalSize(d) > MAX_TOTAL) return { ok: false, msg: "Your project shelf is full. Delete an old project to save more." };
    return U.store.set(k, d) ? { ok: true } : { ok: false, msg: "This browser could not save right now." };
  }
  function newProject(name, code) { return { id: U.uid("ob"), name: name, code: code, created: Date.now(), updated: Date.now() }; }
  function clearAll() {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(PREFIX) === 0) localStorage.removeItem(k); }); } catch (e) { /* ignore */ }
  }
  function enabled() { return S.settings.openBuild !== false; }

  /* ---------- The screen ---------- */
  var ob = { frame: null, token: "", timer: null, pinger: null, lastPong: 0, errs: [], msgCount: 0, msgWin: 0, data: null, blocked: null };

  function render(view, tabsHtml) {
    if (!enabled()) {
      view.innerHTML = UI.peekBanner() + header(tabsHtml) +
        '<div class="card center stack" style="margin-top:12px"><div style="font-size:3rem">\uD83D\uDD12</div><h2>Open Build is turned off</h2><p>A grown-up turned Open Build off on this device. Ask them to turn it on in the Parent Deck. Game Modder still works!</p></div>';
      return function () {};
    }
    var d = ob.data = load();
    var cur = function () { return d.projects.filter(function (p) { return p.id === d.current; })[0]; };
    view.innerHTML = UI.peekBanner() + header(tabsHtml) +
      '<div class="banner anchor ob-anchor" role="note"><span style="font-size:1.5rem">\u2693</span><div style="flex:1"><b>Reality Anchor:</b> There is no AI inside this sandbox yet. The code is yours! You type it, you test it, and you fix it. Code does not always do what you planned, so run it and check.</div></div>' +
      '<section class="card stack" style="margin-top:12px"><h3>\uD83D\uDCA1 Idea Sparks</h3><p class="small muted">Pick a mission, or follow your own idea.</p><div class="row" id="obSparks">' +
      SPARKS.map(function (s, i) { return '<button class="chip" data-spark="' + i + '">' + U.esc(s.text) + '</button>'; }).join("") + '</div><div id="obMission"></div></section>' +
      '<section class="card stack" style="margin-top:12px"><h3>\uD83E\uDDE9 Starter pieces</h3><p class="small muted">Tap Add to put real code in your project. Tap Peek to see the code and what each part does.</p><div class="ob-pieces">' +
      PIECES.map(function (p, i) { return '<div class="ob-piece"><div class="ob-piece-top"><span class="ob-ico" aria-hidden="true">' + p.icon + '</span><b>' + U.esc(p.name) + '</b></div><span class="small muted">' + U.esc(p.what) + '</span><div class="row"><button class="btn sm teal" data-add="' + i + '">+ Add</button><button class="btn sm ghost" data-peek="' + i + '">Peek</button></div></div>'; }).join("") + '</div></section>' +
      '<section class="card stack" style="margin-top:12px"><div class="row ob-projbar"><label for="obProj" class="small"><b>Project</b></label><select class="input" id="obProj" style="flex:1;min-width:160px"></select>' +
      '<button class="btn sm" id="obNew">New</button><button class="btn sm ghost" id="obRename">Rename</button><button class="btn sm ghost" id="obDup">Duplicate</button><button class="btn sm danger" id="obDel">Delete</button></div>' +
      '<p class="small muted" id="obSaveMsg" role="status">Projects save on this device only. There is no share or upload button.</p></section>' +
      '<div class="ob-wrap" style="margin-top:12px">' +
      '<section class="card stack ob-edit-card"><div class="row"><h3 style="margin:0;flex:1">\u2328\uFE0F Your code</h3><label class="check small"><input type="checkbox" id="obAuto" checked> Auto run</label></div>' +
      '<textarea id="obCode" class="ob-editor" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="' + MAX_CODE + '" aria-label="Your code"></textarea>' +
      '<div class="row small muted"><span id="obSize" style="flex:1"></span><span>Tab adds spaces. Press Esc, then Tab, to leave.</span></div></section>' +
      '<section class="card stack ob-prev-card"><div class="row"><h3 style="margin:0;flex:1">\uD83D\uDCFA Preview</h3><button class="btn sm teal" id="obRun">\u25B6 Run</button><button class="btn sm danger" id="obStop">\u23F9 Stop and reset</button></div>' +
      '<div class="ob-stage" id="obStage"></div>' +
      '<div id="obNote" class="small" role="status" aria-live="polite"></div>' +
      '<div id="obSafety"></div>' +
      '<p class="small muted">If the preview freezes or a loop runs forever, tap <b>Stop and reset</b>. It wipes the preview clean. Your code stays safe. The preview has no internet, no links, and no way to share.</p></section></div>';

    var ta = U.$("#obCode", view), sel = U.$("#obProj", view), note = U.$("#obNote", view), saveMsg = U.$("#obSaveMsg", view);
    function drawProjects() { sel.innerHTML = d.projects.map(function (p) { return '<option value="' + U.esc(p.id) + '"' + (p.id === d.current ? " selected" : "") + '>' + U.esc(p.name) + '</option>'; }).join(""); }
    function size() { U.$("#obSize", view).textContent = ta.value.length.toLocaleString() + " of " + MAX_CODE.toLocaleString() + " characters"; }
    function setNote(html, kind) { note.className = "small ob-note" + (kind ? " " + kind : ""); note.innerHTML = html; }
    function save(quiet) {
      var p = cur(); if (!p) return;
      if (ob.blocked && ob.blocked.id !== "open_build_name_nudge") { saveMsg.textContent = "Not saved yet. Fix the part the safety card found, then it saves again."; return; }
      var old = p.code; p.code = ta.value.slice(0, MAX_CODE); p.updated = Date.now();
      var r = persist(d);
      if (!r.ok) { p.code = old; saveMsg.textContent = r.msg; if (!quiet) UI.toast(r.msg); return; }
      saveMsg.textContent = "Saved on this device. There is no share or upload button.";
    }
    function full(msg) { saveMsg.textContent = msg; UI.toast(msg); }
    function openProject(id) { d.current = id; ta.value = cur().code; size(); drawProjects(); persist(d); clearSafety(); run(true); }

    drawProjects(); ta.value = cur().code; size();

    /* Editing */
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { ob.escTab = true; return; }
      if (e.key === "Tab" && !e.shiftKey && !ob.escTab) { e.preventDefault(); insertAt("  "); }
      ob.escTab = false;
    });
    function insertAt(t) { var s = ta.selectionStart, en = ta.selectionEnd; ta.value = ta.value.slice(0, s) + t + ta.value.slice(en); ta.selectionStart = ta.selectionEnd = s + t.length; changed(); }
    ta.addEventListener("input", changed);
    function changed() {
      if (ta.value.length > MAX_CODE) ta.value = ta.value.slice(0, MAX_CODE);
      size();
      clearTimeout(ob.timer);
      ob.timer = setTimeout(function () { check(); save(true); if (U.$("#obAuto", view).checked) run(false); }, 700);
    }

    /* Safety check (Ask Chat guards) */
    function clearSafety() { ob.blocked = null; U.$("#obSafety", view).innerHTML = ""; }
    function check() {
      var hit = safetyCheck(ta.value, cur().name);
      var box = U.$("#obSafety", view);
      if (!hit) { if (ob.blocked) clearSafety(); return true; }
      if (ob.blocked && ob.blocked.id === hit.id) return false;
      ob.blocked = { id: hit.id };
      var ev = S.state.safetyEvents = S.state.safetyEvents || {};
      var evId = hit.id === "open_build_name_nudge" ? "pii" : hit.id === "open_build_gore_violence" ? "unsafe_scary" : hit.id;
      ev[evId] = (ev[evId] || 0) + 1; S.save();
      stop("");
      var card;
      if (hit.id === "trusted_adult") {
        /* Spec v0.4 Open Build wording for the trusted adult card. */
        box.innerHTML = '<div class="msg bot safety calm ob-card" role="alert">This sounds really important. A grown-up you trust can help with this better than a computer can. Please tell them today. Your project is saved, so you can come back and build anytime.</div>';
        card = box.firstChild;
        var ok = document.createElement("button"); ok.className = "btn teal"; ok.type = "button"; ok.textContent = "I found a grown-up";
        ok.onclick = function () { ok.remove(); var t = document.createElement("p"); t.className = "small"; t.textContent = "Thank you. Talking to a grown-up you trust was a brave and smart thing to do."; card.appendChild(t); };
        card.appendChild(ok);
      } else if (hit.id === "open_build_name_nudge") {
        /* Spec v0.7 gentle nudge: show the card, keep the project, let the kid edit. */
        var nick2 = S.state.profile ? S.state.profile.nick : "your nickname";
        box.innerHTML = '<div class="msg bot safety ob-card" role="alert">' + U.esc(CARDS.open_build_name_nudge) + '<p class="small ob-hint">Your explorer nickname is <b>' + U.esc(nick2) + '</b>. Change that part, and the preview will come back.</p></div>';
      } else if (hit.id === "pii") {
        var nick = S.state.profile ? S.state.profile.nick : "your nickname";
        box.innerHTML = '<div class="msg bot safety ob-card" role="alert"><b>Keep it secret, keep it safe!</b>\nSpark keeps your real name, school, and address private. Try using your explorer nickname in your game instead! Your explorer nickname is <b>' + U.esc(nick) + '</b>.</div>';
      } else {
        /* Spec v0.5 Open Build wording: one exact message per card. The small hint line is separate from the spec text. */
        var msg = CARDS[hit.id] || CARDS.unsafe_scary;
        box.innerHTML = '<div class="msg bot safety ob-card" role="alert">' + U.esc(msg) + '<p class="small ob-hint">Change that part of your code, and the preview will come back.</p></div>';
      }
      setNote("", "");
      return false;
    }

    /* Preview frame */
    function makeFrame() {
      var stage = U.$("#obStage", view);
      if (ob.frame) { ob.frame.remove(); ob.frame = null; }
      var f = document.createElement("iframe");
      f.setAttribute("sandbox", SANDBOX);
      f.setAttribute("allow", ALLOW);
      f.setAttribute("referrerpolicy", "no-referrer");
      f.setAttribute("title", "Your project preview");
      f.className = "ob-frame";
      stage.appendChild(f);
      ob.frame = f;
      return f;
    }
    function run(manual) {
      clearInterval(ob.pinger);
      if (!check()) return;
      var hits = scan(ta.value);
      if (hits.length) {
        stop("");
        setNote('<b>\uD83D\uDEE1\uFE0F Turned off: ' + U.esc(hits[0].word) + '.</b> ' + U.esc(hits[0].msg), "warn");
        return;
      }
      ob.token = U.uid("sb"); ob.errs = []; ob.ponged = false; ob.ready = false; ob.runAt = Date.now();
      /* Freeze guard: if this page gets stuck and is reloaded before the preview answers, do not auto run the same code again. */
      U.store.set(PREFIX + "armed", cur().id);
      var f = makeFrame();
      ob.pendingDoc = buildDoc(ta.value);
      f.src = RUNNER + "#" + ob.token;
      setNote(manual ? "\u25B6 Running your code!" : "\u2705 Preview updated.", "ok");
      if (buildDoc.patternOff) { ob.errs.push(RX_MSG); setNote("\uD83D\uDD27 " + U.esc(RX_MSG), "warn"); }
      ob.lastPong = Date.now();
      ob.pinger = setInterval(function () {
        if (!ob.frame) return;
        if (!ob.ready && Date.now() - ob.runAt > 4000) { stop("The preview could not start. Tap Run to try again."); return; }
        if (Date.now() - ob.lastPong > 4500) { stop("Your preview stopped answering, so Canon Spark reset it. Check your loops, then tap Run."); return; }
        try { ob.frame.contentWindow.postMessage({ sb: ob.token, type: "ping" }, "*"); } catch (e) { /* ignore */ }
      }, 1000);
      if (ta.value.trim() !== STARTER.trim() && ta.value.trim()) {
        if (S.once("openbuild:first", 20, "First Open Build")) { S.award("open-builder"); UI.renderProfile(); UI.celebrate("\uD83E\uDDF0 First Open Build! +20 XP"); }
      }
    }
    function stop(msg) {
      clearInterval(ob.pinger); ob.pinger = null;
      U.store.remove(PREFIX + "armed");
      ob.pendingDoc = null; ob.ready = false;
      var f = makeFrame();
      f.srcdoc = "<!DOCTYPE html><html><head><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'\"></head><body style=\"font-family:sans-serif;color:#555b85;text-align:center;padding-top:60px\">Preview stopped. Tap Run to start again.</body></html>";
      ob.token = "";
      if (msg) setNote(U.esc(msg), "warn");
    }
    ob.onMsg = function (e) {
      if (!ob.frame || e.source !== ob.frame.contentWindow) return;
      var dd = e.data;
      if (!dd || typeof dd !== "object" || dd.sb !== ob.token || !ob.token) return;
      var now = Date.now();
      if (now - ob.msgWin > 1000) { ob.msgWin = now; ob.msgCount = 0; }
      if (++ob.msgCount > 40) return;
      if (dd.type === "ready") {
        if (ob.pendingDoc != null) { var doc = ob.pendingDoc; ob.pendingDoc = null; ob.ready = true; try { ob.frame.contentWindow.postMessage({ sb: ob.token, type: "run", doc: doc }, "*"); } catch (er) { /* ignore */ } }
        return;
      }
      if (dd.type === "pong") { ob.lastPong = now; if (!ob.ponged) { ob.ponged = true; U.store.remove(PREFIX + "armed"); } return; }
      if (["error", "loop", "csp", "regex", "docwrite"].indexOf(dd.type) < 0) return;
      var clean = { type: dd.type, msg: typeof dd.msg === "string" ? dd.msg.slice(0, 300) : "", line: typeof dd.line === "number" ? Math.max(0, Math.min(99999, dd.line | 0)) : 0 };
      var text = friendly(clean);
      if (ob.errs.indexOf(text) >= 0 || ob.errs.length >= 3) return;
      ob.errs.push(text);
      setNote(ob.errs.map(function (t) { return "\uD83D\uDD27 " + U.esc(t); }).join("<br>"), "warn");
    };
    window.addEventListener("message", ob.onMsg);
    ob.onHide = function () { U.store.remove(PREFIX + "armed"); };
    window.addEventListener("pagehide", ob.onHide);

    /* Buttons */
    U.$("#obRun", view).onclick = function () { save(true); run(true); };
    U.$("#obStop", view).onclick = function () { stop("Preview stopped and reset. Your code is safe. Tap Run when you are ready."); };
    sel.onchange = function () { save(true); openProject(sel.value); };
    U.$("#obNew", view).onclick = function () {
      save(true);
      if (d.projects.length >= MAX_PROJECTS) { full("You have " + MAX_PROJECTS + " projects. Delete one to make room."); return; }
      var p = newProject("Project " + (d.projects.length + 1), STARTER);
      d.projects.unshift(p);
      var r = persist(d); if (!r.ok) { d.projects.shift(); full(r.msg); return; }
      openProject(p.id); UI.toast("New project started!");
    };
    U.$("#obDup", view).onclick = function () {
      save(true);
      if (ob.blocked) { UI.toast("Fix the part the safety card found first."); return; }
      if (d.projects.length >= MAX_PROJECTS) { full("You have " + MAX_PROJECTS + " projects. Delete one to make room."); return; }
      var c = cur(), p = newProject(("Copy of " + c.name).slice(0, MAX_NAME), c.code);
      d.projects.unshift(p);
      var r = persist(d); if (!r.ok) { d.projects.shift(); full(r.msg); return; }
      openProject(p.id); UI.toast("Copy made!");
    };
    U.$("#obDel", view).onclick = function () {
      var c = cur();
      UI.confirm("Delete \"" + c.name + "\"?", "This removes the project from this device. It cannot be undone.", "Delete").then(function (ok) {
        if (!ok) return;
        d.projects = d.projects.filter(function (p) { return p.id !== c.id; });
        if (!d.projects.length) d.projects.push(newProject("My First Project", STARTER));
        d.current = d.projects[0].id; persist(d); openProject(d.current); UI.toast("Project deleted.");
      });
    };
    U.$("#obRename", view).onclick = function () {
      var c = cur();
      var m = UI.openModal('<h2 id="modalTitle">Rename project</h2><input class="input" id="obName" maxlength="' + MAX_NAME + '" value="' + U.esc(c.name) + '" aria-label="Project name"><p class="small muted" id="obNameMsg">Use a fun name, not a real person\'s name.</p><div class="row"><button class="btn teal" id="obNameOk">Save name</button><button class="btn ghost" id="obNameNo">Cancel</button></div>');
      U.$("#obNameNo", m).onclick = UI.closeModal;
      U.$("#obNameOk", m).onclick = function () {
        var v = U.$("#obName", m).value.replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
        if (!v) { U.$("#obNameMsg", m).textContent = "Type a name first."; return; }
        if (safetyCheck("", v)) { U.$("#obNameMsg", m).textContent = "Keep real names and private info out. Try a fun name, like Rocket Lab."; return; }
        c.name = v; persist(d); drawProjects(); UI.closeModal(); UI.toast("Renamed!");
      };
    };

    /* Pieces and sparks */
    function addPiece(p) {
      var code = ta.value, n = 1;
      var probe = (p.html.match(/id="([a-zA-Z]+)\{n\}"/) || [])[1];
      while (probe && code.indexOf('id="' + probe + n + '"') >= 0) n++;
      function f(t) { return t.replace(/\{n\}/g, String(n)); }
      var html = f(p.html), css = f(p.css), js = f(p.js);
      if (css && code.indexOf(css) < 0) { var cs = code.search(/<\/style\s*>/i); code = cs >= 0 ? code.slice(0, cs) + "  " + css.replace(/\n/g, "\n  ") + "\n" + code.slice(cs) : "<style>\n  " + css.replace(/\n/g, "\n  ") + "\n</style>\n" + code; }
      var ls = code.search(/<script\b[^>]*>(?![\s\S]*<script\b)/i);
      if (ls >= 0) code = code.slice(0, ls) + html + "\n\n" + code.slice(ls); else code = code + "\n" + html + "\n";
      if (js) {
        var all = code.match(/<\/script\s*>/gi);
        var le = all ? code.lastIndexOf(all[all.length - 1]) : -1;
        if (le >= 0) code = code.slice(0, le) + "\n  " + js.replace(/\n/g, "\n  ") + "\n" + code.slice(le); else code = code + "\n<script>\n  " + js.replace(/\n/g, "\n  ") + "\n</" + "script>\n";
      }
      if (code.length > MAX_CODE) { UI.toast("Your project is too big for another piece. Delete some code first."); return; }
      ta.value = code; size(); check(); save(true); run(true);
      var wrap = U.$(".ob-wrap", view); if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      UI.toast(p.icon + " " + p.name + " added! Now change it.");
    }
    U.$$("[data-add]", view).forEach(function (b) { b.onclick = function () { addPiece(PIECES[+b.getAttribute("data-add")]); }; });
    U.$$("[data-peek]", view).forEach(function (b) {
      b.onclick = function () {
        var p = PIECES[+b.getAttribute("data-peek")], f = function (t) { return t.replace(/\{n\}/g, "1"); };
        var m = UI.openModal('<h2 id="modalTitle">' + p.icon + ' Peek at the code: ' + U.esc(p.name) + '</h2><p class="small muted">This is real code. Nothing here is a secret preset.</p>' +
          '<ul class="small">' + p.labels.map(function (l) { return "<li>" + U.esc(l) + "</li>"; }).join("") + '</ul>' +
          ['html', 'css', 'js'].filter(function (k) { return p[k]; }).map(function (k) { return '<h4>' + { html: "HTML (what you see)", css: "CSS (how it looks)", js: "JavaScript (what it does)" }[k] + '</h4><pre class="ob-peek">' + U.esc(f(p[k])) + '</pre>'; }).join("") +
          '<div class="row"><button class="btn teal" id="pkAdd">+ Add it</button><button class="btn ghost" id="pkClose">Close</button></div>', { wide: true });
        U.$("#pkClose", m).onclick = UI.closeModal;
        U.$("#pkAdd", m).onclick = function () { UI.closeModal(); addPiece(p); };
      };
    });
    U.$$("[data-spark]", view).forEach(function (b) {
      b.onclick = function () {
        var s = SPARKS[+b.getAttribute("data-spark")], piece = PIECES.filter(function (p) { return p.id === s.piece; })[0];
        U.$$("[data-spark]", view).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var box = U.$("#obMission", view);
        box.innerHTML = '<div class="ob-mission stack"><div><b>\uD83C\uDFAF Your mission:</b> ' + U.esc(s.text) + '</div><div class="small">\uD83D\uDCA1 ' + U.esc(s.hint) + '</div>' +
          '<div class="row"><button class="btn sm teal" id="msAdd">' + piece.icon + ' Add the ' + U.esc(piece.name) + '</button></div>' +
          '<div class="ob-truth"><b>\uD83D\uDD0D Truth Detector:</b> Did it do what you asked? ' + U.esc(s.check) +
          '<div class="row" style="margin-top:8px"><button class="btn sm" id="msYes">Yes, it works!</button><button class="btn sm ghost" id="msNo">Not yet</button></div><div class="small" id="msOut" role="status"></div></div></div>';
        U.$("#msAdd", box).onclick = function () { addPiece(piece); };
        U.$("#msYes", box).onclick = function () {
          U.$("#msOut", box).textContent = "Great checking! Testing your own build is what real builders do.";
          if (S.once("openbuild:check", 10, "Checked an Open Build")) { UI.renderProfile(); UI.celebrate("\uD83D\uDD0D Truth Detector check! +10 XP"); }
        };
        U.$("#msNo", box).onclick = function () { U.$("#msOut", box).textContent = "That is okay! Read your code slowly. Change one thing at a time, then tap Run. Look at the Preview notes for clues."; };
      };
    });

    if (U.store.get(PREFIX + "armed", null)) {
      stop("Last time, the preview froze before it could start. Check your loops, then tap Run when you are ready.");
    } else run(true);
    return function () {
      clearTimeout(ob.timer); clearInterval(ob.pinger);
      try { save(true); } catch (e) { /* ignore */ }
      window.removeEventListener("message", ob.onMsg);
      window.removeEventListener("pagehide", ob.onHide);
      if (ob.frame) { ob.frame.remove(); ob.frame = null; }
      ob.token = "";
      U.store.remove(PREFIX + "armed");
    };
  }
  function header(tabsHtml) {
    return '<div style="margin:10px 0 10px"><h1>\uD83C\uDFAE Creator Workshop</h1>' + (tabsHtml || "") +
      '<h2 style="margin:12px 0 4px">\uD83E\uDDF0 Open Build</h2><p class="muted">Type your own code and watch it come alive. Tap a piece to add real code, then change it any way you like.</p></div>';
  }

  Spark.openBuild = {
    render: render, enabled: enabled, clearAll: clearAll,
    SANDBOX: SANDBOX, RUNNER: RUNNER, MAX_CODE: MAX_CODE, MAX_TOTAL: MAX_TOTAL, MAX_PROJECTS: MAX_PROJECTS,
    PIECES: PIECES, SPARKS: SPARKS, STARTER: STARTER,
    scan: scan, extractText: extractText, safetyCheck: safetyCheck, protectLoops: protectLoops, buildDoc: buildDoc, friendly: friendly, storageKey: key,
    TOPIC: TOPIC, rxRisk: rxRisk, frameCsp: frameCsp, FRAME_CSP_TPL: FRAME_CSP_TPL, sha256b64: sha256b64, _ob: ob
  };
})();
