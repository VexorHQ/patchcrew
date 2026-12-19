# PatchCrew

Evidence-gated multi-agent patch pipeline for the Zyrelyx Global AI Hackathon.
A public GitHub issue enters; five agents (Planner, Investigator, Implementer,
Verifier, Reporter) exchange typed artifacts — not chat. No claim renders
without evidence. The Verifier can veto and open one bounded repair loop.
A human exports the PR pack and merges. PatchCrew never auto-merges.

## Run
Static site, no build step: open `site/index.html` or serve `site/`.
Live mode fetches a public issue, pins the repo base SHA, reads the real
repo tree and candidate file contents with file:line citations at that
SHA, and recent commits touching the top candidate (GitHub public API,
no key). The Implementer then **auto-generates a candidate patch**:
deterministic rules with exact preconditions (split/slice row-drop,
loop off-by-one, parseInt radix, loose equality, numeric sort,
innerHTML XSS, Math.random ids, getYear, missing await), or an
AI-generated diff from the user's own OpenAI-compatible model key
(memory only, sent only to the endpoint the user sets — no key is ever
embedded in this static page). A human-pasted diff overrides both.
Every diff, whatever its provenance, must pass the same Verifier gates:
caps (<=3 files, <=120 lines), protected-path/traversal rejection,
exact-context apply against the pinned base, and JS syntax parse.
Because browser mode executes no reproduction and runs no repo tests,
a passing diff is labelled **"Patch candidate — not validated"**, never
a proven fix; if no rule matches and no model key is supplied, the
Verifier vetoes and exports a labelled triage pack instead of
inventing a patch. Evidence is typed (EV-ids,
fact vs hypothesis); saved runs persist locally; issue text is
HTML-escaped and treated as untrusted data.
The seeded demo is a synthetic CSV issue whose repro and checks actually
execute in the browser during the run; evidence text is generated from
those executions. No external test suite is claimed.

## Architecture
Orchestrator state machine → 5 agents with typed JSON artifacts →
evidence index + hash-chained ledger (each entry hashes the previous
entry's hash with its own contents) → PR-pack / triage-pack export.
Guardrails: issue text is untrusted data, diff caps, allowlisted checks,
no default-branch writes, no secrets in client.

## Honesty
Seeded demo data is labelled; deterministic fallback is labelled;
confidence always ships with uncertainty. Video/submit pending owner ACC.

## Verify
`node --check app.js` and `PYTHONNOUSERSITE=0 python3 tests/smoke.py`
(headless: seeded run, gates, saved runs, XSS guard, overflow, errors).
