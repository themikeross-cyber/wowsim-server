# Value Memo

## Time

Course 2 build (Cadence Mobile): roughly 17-20 hours, recorded in my Week 8 baseline note (an honest estimate with no timestamps). Course 3 rebuild (WoWsim99): roughly 28-32 hours across Weeks 8-10 (also an estimate across evening and weekend sessions, not a stopwatch log). Total hours went up rather than down, because WoWsim99 is a much larger live full-stack system rather than a second pass on the same small app.

## Friction (against my three Week 8 baseline points)

1. Tweaking features and breaking working parts: dramatically better. Switching to one-feature-at-a-time Cursor prompts with diff review, 132 automated tests, a practiced rollback, and the Week 9 golden-set gate (moving retrieval from 6/8 to 7/8 and answers from 8/10 to 9/10) stopped silent cascading breaks.
2. Building features then ripping them out for quality/curriculum checks: better. Writing docs/decision-doc.md up front and checking each piece against the rubric before prompting meant almost nothing had to be thrown away.
3. Running out of time: mixed, then flipped. As my Week 9 progress note recorded, real proof (evals, forced-failure tests, live MCP knocks) takes real time and I kept adding scope - yet the cleaner workflow still let me finish 5 days ahead of schedule instead of hitting a deadline wall.

## Quality

- Better: WoWsim99 is live at https://www.wowsim99.app and https://api.wowsim99.app with grounded RAG answers and citations over 3,766 chunks, honest refusals, Dockerized SimulationCraft and wowsims/forever sims, a governed cleanup chore with an audit logbook, and a live Bearer-locked, owner-scoped MCP door at https://api.wowsim99.app/mcp.
- Worse: Operational weight and cleanup noise are heavier. WoWsim99 now carries a $25/month Render host, two Neon Postgres branches, local disk logs that still need database persistence before scheduled runs, 433 noisy duplicate flags across distinct Midnight armor slots, and no admin panel yet for viewing signup counts.

## The claim

17-20 estimated hours in Course 2 versus 28-32 estimated hours in Course 3 for a far larger production system finished 5 days ahead of schedule. Four confounds besides my new workflow could explain that gap: the two apps are not the same scope, both hour figures are estimates rather than logged timers, the underlying AI models and Cursor tools improved between courses, and my day-job cybersecurity and infrastructure background helped with locking, logging, and deployment. Being generous to all four confounds, what survives is the drop in breakage and throwaway rework: avoiding the cascading regressions from Course 2 saved roughly 8 to 12 hours of debugging and rebuild loops, backed by 132 passing tests, a 9/10 grounded-answer gate, and a live MCP door that passed all four production knocks on the first try. What would settle it next time: logging wall-clock hours per feature on my next WoWsim99 addition (the owner-only admin signup panel) from first prompt to verified production deploy, tracking build time and regression-fix time separately.
