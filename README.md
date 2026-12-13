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
7. Parent Deck: PIN gate (default 2468), progress, links, optional Live AI, backup, reset.

## Curriculum updates

1. Edit files in `../curriculum/`.
2. Run `python3 app/tools/sync_curriculum.py` from the canon-spark folder.
3. The app loads the files listed in `data/curriculum-manifest.json` first. Built-in content in `js/data/` stays as the fallback.

Lab formulas run through a small safe parser in `js/data/adapter.js`. Nothing is ever passed to eval.

## Storage

Everything lives in this browser's localStorage under keys starting with `canonSpark.`. Backup codes leave out the Parent PIN and any Live AI key.
