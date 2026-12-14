# Canon Spark Stage 1 App

A kid-safe, offline-first learning playground for Grades 3, 4, and 5, with a K to 5 shell (K, 1, and 2 show a Sneak Peek of Grade 3).
Plain HTML, CSS, and JavaScript. No build step, no accounts, no trackers, no outside scripts or fonts.

## Run it

- Local: from the canon-spark folder run `python3 -m http.server 8000` and open `/app/index.html`.
- GitHub Pages: publish the `app` folder (or the repo root). All paths are relative, so a subpath works.
- Opening index.html straight from disk also works, using the built-in content only.

## Wings

1. Explorer Base: nickname, avatar, grade, XP, ranks, badges, backup code.
2. AI Gym: 5 muscles with curriculum missions plus built-in bonus missions.
3. Science Labs: 6 live simulations with Sharp Question, Test and Observe, and Myth vs. Fact.
4. Home Learning: Math Studio, Science Studio, Learning Library, and warm-ups.
5. Creator Workshop: Game Modder (Space Arena, Maze Runner, Boss Quiz, live Builder Prompts, and exports) and Open Build (kids type their own code).
6. Ask Chat: offline answers, Prompt Power Meter, and safety guards.
7. Parent Deck: grown-up check, then a Parent PIN you create (no default), progress, links, backup, reset.

## Curriculum updates

1. Edit files in `../curriculum/`.
2. Run `python3 app/tools/sync_curriculum.py` from the canon-spark folder.
3. The app loads the files listed in `data/curriculum-manifest.json` first. Built-in content in `js/data/` stays as the fallback.

Lab formulas run through a small safe parser in `js/data/adapter.js`. Nothing is ever passed to eval.

## Storage

Everything lives in this browser's localStorage under keys starting with `canonSpark.`. Backup codes leave out the Parent PIN.

## Parent PIN (first run)

There is no default PIN and none is ever shown on screen.

1. A grown-up taps Parent Deck and answers a quick multi-step math check.
2. They create a 4-digit PIN and type it twice. Easy PINs like 1111 or 1234 are refused.
3. Only a salted SHA-256 hash is saved in this browser. The PIN is never in backup codes.
4. After that, the PIN is required. Five wrong tries pause the keypad for 30 seconds.
5. **Forgot PIN?** offers one thing: a full reset of explorer data and Parent settings (after another grown-up check and a confirmation). It never opens the deck.

This is a family gate for a shared device, not strong security. Someone who knows how to use browser tools can clear it.

## Safety

- Nicknames: letters and numbers only, 3 to 16 characters, no spaces, no phone-like digit runs, no address words, emails, links, or first-plus-last-name looks. Backup codes are checked the same way on import, and numbers are clamped.
- Ask Chat guards run in this order: trusted grown-up (self-harm, abuse, secrets, bullying, grown-up topics), private info, unsafe topics, health questions, homework shortcuts. The built-in guards are generated from the curriculum guards by the sync tool, and curriculum guards are merged with them (union), so data can only add protection.
- The trusted grown-up card is calm: no XP, no badge, no meter score, and the message is never sent anywhere.
- Home Learning links: a relative path on this site, or an https address whose host a grown-up approved in the Parent Deck. Plain http and other schemes are refused.

## No live AI in Stage 1

Ask Chat answers fully offline from the built-in notebook and the curriculum file. Stage 1 has no live AI mode, no endpoint setting, and no API key field, so no chat text ever leaves the device. The page's security policy (`connect-src 'self'`) only lets it load its own curriculum file. Settings saved by older builds are wiped on load.


## Open Build (Creator Workshop, Phase 1)

Kids type their own HTML, CSS, and JavaScript and watch it run. Starter pieces add real, readable code. Idea Sparks give a mission and a Truth Detector check ("Did it do what you asked?"). There is no AI inside, and no share, publish, upload, download, or export button.

- Code: `js/wings/openbuild.js`. Test: `/workspace/spark-app-builder-tests/openbuild-test.mjs` (covers every Phase 1 test in qa/09). Round 5 tests: `/workspace/spark-app-builder-tests/r5/round5-test.mjs` (Chromium and WebKit) and `r5/rxrisk-unit.mjs`.
- Runner page: the preview is an iframe with `src="preview.html#<token>"` and `sandbox="allow-scripts"` only (no allow-same-origin). That gives it an opaque origin ("null"), so it cannot read app storage, cookies, or the page around it. The `allow` attribute turns off camera, microphone, location, clipboard, fullscreen, autoplay, payment, USB, and screen capture. `preview.html` and `js/preview-runner.js` are plain static files, so GitHub Pages serves them as they are.
- Runner policy (meta tag in `preview.html`): `default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'`. The runner needs `script-src 'self'` for its own file, and `'unsafe-inline'` because the nested kid frame inherits the runner policy.
- Kid code: the app sends it to the runner with postMessage, and the runner checks the per-run token. The runner builds a nested `srcdoc` frame (also `sandbox="allow-scripts"`) whose first tag is this policy: `default-src 'none'; script-src 'sha256-<one hash per inline script, made fresh on every run>'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'`.
- Hashed scripts (the freeze fix): the kid frame may run only the inline scripts the app put there, named by their sha256 hash, which the app works out again on every run. Those are the small guard script, each script block the kid wrote (with loop guards added), and one listener script for onclick-style attributes. A script that kid code makes while it runs (document.write, createElement("script"), a blob or data script, setTimeout or eval of text) has no hash, so the browser refuses it. That keeps the loop guard in charge and keeps Stop working. The hashing is plain JavaScript in `openbuild.js` (no crypto.subtle needed), so it works in Chrome, Safari, Edge, and Firefox, and on plain http.
- Why the runner still lists 'unsafe-inline': the nested kid frame inherits the runner's policy, and a frame must pass both policies. If the runner allowed only 'self', the kid's hashed scripts could not run (tested). The runner has no inline scripts of its own, and no kid text ever goes into the runner page itself, so this adds no room for kid code.
- Runner only works for the app: `preview.html` and `js/preview-runner.js` do nothing unless the page is framed, is sandboxed (opaque origin), is framed by the same site when the browser says so, and has a token that looks like one the app makes. It only listens to its parent window. A meta tag cannot set frame-ancestors, so these checks are what protect it.
- Note bar: errors from the preview are only used to pick one of the app's own fixed messages. Nothing the preview sends is ever shown on screen.
- Open Build topic list: `js/data/open-build-guards.js` is made by `tools/build_open_build_guards.py` from `curriculum/open-build-topic-guards.json` (v1.2; the bundle says version 1.2). It holds a gore and violence guard, a real-name or school nudge, an Open Build homework extra, and the Open Build scary exemptions. They run in Open Build only, in this order: trusted_adult, pii, name nudge, gore and violence, unsafe_scary, medical, homework_dump, homework extra. Before unsafe_scary, harmless phrases like "kill the lights", "kill switch", "kill the music" and "kill the power" are taken out of the text (other guards still see the full text). The doctor rule (spec v0.6): the medical pattern that only matches the word "doctor" is skipped in Open Build, so a Doctor Bot game works. Health words like pill or fever still show the health card. Ask Chat is unchanged. After Curriculum updates the JSON, run `python3 app/tools/build_open_build_guards.py`.
- Runaway patterns (round 5): a pattern like (a+)+b can make a browser think for minutes, and a running pattern cannot be stopped, so every pattern is checked before it is built or run. One check (`makeRxRisk` in openbuild.js) refuses a repeat inside a repeated group, a repeated group whose choices can start the same way, back references, two long repeats in a row that can match the same letters, and patterns over 200 characters. The static scan uses it on every regex literal and every input pattern attribute. The kid frame guard script uses the same check at run time, before kid code starts: it replaces RegExp (new, without new, Reflect.construct, subclasses, /x/.constructor and RegExp.prototype.constructor all reach the checked one), wraps exec, test, compile and the Symbol.match, matchAll, replace, search and split helpers (so literals are checked when they run), checks strings given to match, matchAll and search, checks input pattern attributes on every setter and HTML string path, and turns off URLPattern and XSLTProcessor. Everything is locked (not writable, not configurable), and the real functions stay in a closure. A refused pattern shows "That pattern could freeze the preview, so Spark turned it off. Try a simpler pattern." The guard also locks the loop guard, so kid code cannot switch it off. String replace, replaceAll and split treat a string as plain text, so they never build a pattern. New frames cannot help: frame-src is none and a blank iframe has its own locked origin. The scan cannot be switched off in the app. The tests switch it off only through their own test web server.
- document.open and document.write after the page has loaded are refused, so the preview is not wiped, and the note bar says "Spark stopped document.write so your preview would not go blank. Use textContent to change words instead." document.write while the page is still loading works as before.
- App page policy: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`. There is no nonce. `frame-src 'self'` is only so the runner page can load.
- Needs http or https hosting (GitHub Pages or a local server). Opening the app straight from a file:// path may not start the preview.
- Exports: kids have no export, download, or copy-to-Codex/Claude Code buttons anywhere. Game Modder exports (JSON, playable HTML, Markdown, Builder Prompt) live in the Parent Deck, behind the PIN, under "Co-build export". A parent picks one of the explorer's saved Game Modder builds. Open Build projects cannot be exported in Phase 1.
- Before a run: the Ask Chat guards check comments, strings, page text, and the project name. A trusted grown-up match shows the same calm card as Ask Chat. Private info shows a "use your nickname" card. Either one stops the preview and pauses saving. A static scan then turns off network, storage, pop-up, navigation, and eval words with a kid message. The sandbox and policy still hold with the scan off.
- Loops get a guard that stops one busy stretch after 1.5 seconds. Stop and reset rebuilds the frame. A heartbeat resets a preview that stops answering for 4.5 seconds, and a reload after a freeze does not auto run the same code.
- Storage: `canonSpark.openbuild.v1.<explorer id>`. Caps: 20,000 characters per project, 150,000 in total, 20 projects. Reset clears it. Backup codes do not include Open Build projects.
- Parent Deck: "Let explorers use Open Build" (on by default in Phase 1, since nothing leaves the device).
