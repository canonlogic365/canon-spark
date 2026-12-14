/* Canon Spark Open Build preview runner. Loaded by preview.html inside a sandbox="allow-scripts" iframe (opaque origin).
   The app sends kid code by postMessage with a per-run token (the token is in this page's URL hash). This page puts the code in a
   nested sandboxed srcdoc frame, so kid code never sees the token. It relays errors, loop stops, and heartbeats back to the app.
   This page does nothing unless the Canon Spark app itself loaded it: it must be framed, it must be sandboxed (opaque origin), the
   framing page must be this same site when the browser tells us, and the URL must carry a token that looks like one the app makes.
   Then it only listens to its parent window. */
(function () {
  "use strict";
  var ALLOW = "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; fullscreen 'none'; autoplay 'none'; payment 'none'; usb 'none'; display-capture 'none'";
  var MAX_DOC = 200000;
  var token = String(location.hash || "").replace(/^#/, "").slice(0, 80);
  var kid = null, started = false, sent = 0, lastS = 0;
  var host = window.parent;
  if (host === window) return; /* opened by itself: do nothing */
  if (!/^sb-[a-z0-9]{6,40}$/.test(token)) return; /* not a token the app makes: do nothing */
  if (self.origin !== "null") return; /* not sandboxed, so framed by someone else without the lock: do nothing */
  try { var ao = location.ancestorOrigins; if (ao && ao.length && ao[0] !== location.origin) return; } catch (e) { return; } /* framed by another site: do nothing */

  function up(type, msg, line) {
    var now = Date.now();
    if (now - lastS > 1000) { lastS = now; sent = 0; }
    if (type !== "ready" && ++sent > 30) return;
    try { host.postMessage({ sb: token, type: type, msg: String(msg || "").slice(0, 300), line: line | 0 }, "*"); } catch (e) { /* ignore */ }
  }
  function mount(doc) {
    var f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-scripts");
    f.setAttribute("allow", ALLOW);
    f.setAttribute("referrerpolicy", "no-referrer");
    f.setAttribute("title", "Your project preview");
    f.className = "kid";
    f.srcdoc = doc;
    document.body.appendChild(f);
    var n = document.getElementById("note"); if (n) n.hidden = true;
    kid = f;
  }
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (e.source === host) {
      if (!d || typeof d !== "object" || d.sb !== token) return;
      if (d.type === "run" && !started && typeof d.doc === "string" && d.doc.length <= MAX_DOC) { started = true; mount(d.doc); }
      else if (d.type === "ping" && kid) { try { kid.contentWindow.postMessage({ sbk: 1, type: "ping" }, "*"); } catch (x) { /* ignore */ } }
      return;
    }
    if (kid && e.source === kid.contentWindow) {
      if (!d || typeof d !== "object" || d.sbk !== 1) return;
      if (["error", "loop", "csp", "pong", "regex", "docwrite"].indexOf(d.type) < 0) return;
      up(d.type, typeof d.msg === "string" ? d.msg : "", typeof d.line === "number" ? d.line : 0);
    }
  });
  up("ready", "", 0);
})();
