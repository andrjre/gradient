# Gradient

A self-paced maths course that runs in the browser, from GCSE up to postgraduate level. It is modelled on a skill tree: every topic is a node with prerequisites, and you climb toward the next one you're ready for.

- **219 topics across 20 courses** in five stages: GCSE, A-level, Further Maths, Undergraduate and Postgraduate (real analysis, abstract algebra, complex analysis, topology, measure theory, optimisation, robotics and control).
- **Problems are generated in code, with the answer computed alongside**, so practice is unlimited and marking is exact. Answers are checked numerically with math.js, so equivalent forms (`2(x+1)` and `2x+2`) are both accepted.
- **Spaced repetition with FSRS.** Reviews are scheduled per topic, and practising a topic gives partial review credit to its prerequisites (each edge in the graph passes on half), so you don't redo the basics separately.
- **Placement, a daily XP goal and a planner** that picks the next best task from what's due and what's unlocked.
- **Proof practice** with a model proof and a marking rubric. When it runs as a Claude artifact, Claude can mark a written proof; anywhere else you mark it yourself against the rubric.
- Maths is rendered with KaTeX. Light and dark themes.

## Run

No build step and no dependencies to install. Serve the folder and open it:

    python3 -m http.server 8000
    # then open http://localhost:8000

Or enable GitHub Pages on this repo (Settings > Pages > Deploy from branch > `main` / root).

Progress is saved in the browser's local storage.

## Layout

    index.html     page shell and styles
    engine.js      answer checking, FSRS scheduling, implicit repetition, planning, placement
    app.js         views: Learn, Skill tree, Progress, Library, Method, Settings
    topics*.js     the topic graph and a problem generator for each topic

## Licence

GPL-3.0
