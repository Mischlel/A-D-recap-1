# A&D Recap Hub

An animated, interactive study app for the ETH **Algorithmen und Datenstrukturen** (HS 26) mock exam.
Five hubs, 38 modules, one exam-style master quiz per hub.

| Hub | Modules |
| --- | --- |
| Asymptotics & Sorting | growth & O-notation · runtime & recurrences · max subarray sum · searching · bubble/selection/insertion · MergeSort · QuickSort · HeapSort · lower bound & BucketSort |
| Invariants & Induction | induction · recurrences & strong induction · star search · loop invariants · sorting invariants · correctness of recursive algorithms & DP |
| Data Structures | ADTs & lists · stacks & queues · priority queues · BSTs · 2-3 trees insert · 2-3 trees delete |
| Dynamic Programming | memoization · Jump Game · LCS · edit distance · subset sum · knapsack · LIS · matrix chain |
| Graphs | Euler & degrees · representations · DFS · topological sort · BFS · Dijkstra · Bellman-Ford · modelling · MST |

## How a module works

* **Learn steps** – one stage stays mounted for the whole module; every step morphs the same tiles
  (arrays, trees, graphs, DP tables) instead of redrawing them. Use `←` / `→`, the step pills or the
  milestone chips. Steps with a ▶ player have frames: `Space` plays, `,` / `.` step through frames.
* **Right column** – summary text, a live token bar that re-arranges the formula of the current step,
  and pseudocode/derivations with a sliding highlight.
* **Quick checks** (optional) – a wrong answer gives a hint and must be retried; the solution only
  unlocks after two misses.
* **Recap quiz** at the end of each module (same retry rule). It counts a module as done once every question is answered.
* **Prep mode** (switch in the top bar, on by default): when on, every recap question must be answered
  before `Next` / `→` moves on. When off, recap quizzes are optional: `Next` / `→` skip straight to the
  next module, and unanswered questions can be passed over.
* **Master quiz** per hub: exam-style exercises with automatic correction, points (full on the first
  try, half on the second) and worked solutions. Proof/modelling parts use a model answer + checklist.
* **Formula sheet** button on each hub page.
* **Final quiz** (home page, `#/f`): 4 versions × 15 questions, three from every hub, with a 40-minute
  guideline timer and a per-topic breakdown that links to the modules to revise. Do it right before the
  mock exam.
* **Navigation menu** (burger button, or press `Esc` anywhere): every hub folds open to its modules,
  every module to its steps and recap quiz, plus links to the master quiz and formula sheet.
  It opens unfolded at your current position; `Esc` closes it again.
  **Search**: press `F` (or click the search field) to look up keywords, algorithms or theorems ("master theorem", "heap", "Dijkstra"); matching modules and steps are listed with highlighted snippets, `Enter` opens the first hit.

Progress is stored in the browser (`localStorage`). Prep mode, theme (auto/light/dark) and animation level can be
toggled in the top bar.

## Running it

No build step, no dependencies. Either

* open `index.html` directly in a browser, or
* serve the folder, e.g. `python -m http.server 5173` and open <http://localhost:5173>, or
* enable GitHub Pages for the repository (root folder).

Fonts load from Google Fonts when online and fall back to system fonts offline.

## Installing it as an app

The hub is a Progressive Web App (manifest + service worker + icons). Installing needs the hosted
**https** version (GitHub Pages) – opening `index.html` as a file cannot be installed.

* **Desktop (Chrome / Edge):** open the Pages URL, click **Install app** in the top bar (or the install
  icon in the address bar). It opens in its own window and appears in the Start menu.
* **iPad / iPhone (Safari):** Share → **Add to Home Screen** → Add. The **Install app** button in the
  top bar shows these steps.
* **Android tablet (Chrome):** **Install app** button, or menu → *Install app*.

After the first visit everything (all modules, quizzes, icons, fonts once loaded) is cached, so the
installed app also works offline. When online it always loads the newest version.

## Code structure

```
index.html            app shell + script list
css/                  tokens (palette, dark mode) · layout (hub pages) · player · quiz
js/core/
  util.js             AD namespace, math formatter ($…$), storage, shapes, confetti, registry, progress
  stage.js            keyed morphing stage (HTML tiles + tweened SVG lines/curves) in a 100×62 box
  kit.js              builders: array cells, bars, graphs, trees, DP tables, plots
  quiz.js             question engine: mc · multi · num · text · order · cells · self
  player.js           module player: steps, sims, token morph bar (FLIP), ladder, recap quiz
  master.js           exam-style quiz runner (hub master quizzes and the final quiz) with scoring
  hub.js              routing (#/s/…, #/m/…, #/x/…), home, hub pages, formula sheets
js/content/<hub>/     00-hub.js (meta + formula sheet), one file per module, master.js
js/content/final.js   the 4 final-quiz versions
  ds/tree23.js        2-3 tree with insert/split/delete/adopt/merge recording animation frames
  graph/galgo.js      DFS/BFS/Dijkstra/Bellman-Ford/Euler/Kruskal/Prim recording frames
tools/sweep.js        dev helper: clicks through every step/frame/control and reports errors
```

Adding a module: create a file that calls `AD.module('<hub>', { id, title, steps: [...], recap: [...] })`
and add it to `index.html`. A step is `{ t, b, v(state) → items, tok?, lad?, ctl?, sim?, check? }`.

Content is based on the course script (Lengler, Püschel, Steurer, HS 26), the lecture notes and the
exercise sheets 1–10.
