# RUN-LOG

**The 17:00 routine run of 2026-12-07**, led by the lead (Opus) in the main tree. The hour (D79) starts at **17:16**, the first builder's dispatch; it ends at 18:16 and no job starts after 18:01. The verify's minutes are outside it. Josh's extended sitting of today is in git at `f6b7860` (`git show f6b7860:RUN-LOG.md`); its 16:04 close is what this run picks up.

**Picked up from** (that close):
- **No gate** (P33 (5)): the tip was verified at `798d109` and only record commits sit on top (`git diff --stat 798d109..HEAD -- src scripts tests index.html package*.json` is empty, tree clean).
- `job/R14` `f962fc4`: proved and smoked at its own tip, ready to land.
- R10b: the real plant page holds its main thread in warm-up, 5 of the last 7 real plant runs, cause unknown. A probe, not a suite.
- `job/R12` `ffd0849`: on Josh's yes to its new hang frames. **No yes has come in, so R12 stays blocked and is not picked** (a scheduled run never waits on him, D84).

**Plan.** Land R14 (its smoke stands: the merged tip's code is byte-identical to `f962fc4`'s). R10b's warm-up probe to one builder; H98 (the tail hygiene job, P1 - every other Block R job is blocked) to another. One verify over the run, starting when both are landed or stopped, by 18:45 at the latest.

- 17:13 **R14 landed** by cherry-pick: `4c0fc02` `47dd57a` `6d8ace5` `e11cbba` `db6d785` on `f6b7860`. `git diff f962fc4 HEAD -- src scripts tests index.html package*.json` is empty, so the 15:26 smoke is this tip's smoke (P30.2) and no second smoke is spent. Diff reviewed: the dim clones are taken inside `toReal`, which runs only once the textures have loaded, so a clone cannot wear an undressed material; `toClassic` gives the mesh's own material back.
