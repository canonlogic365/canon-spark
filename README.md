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
5. Creator Workshop: Space Arena, Maze Runner, Boss Quiz, live Builder Prompts, and exports.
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

