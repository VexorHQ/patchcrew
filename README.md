# PatchCrew

Evidence-gated multi-agent patch pipeline for the Zyrelyx Global AI Hackathon.
A public GitHub issue enters; five agents (Planner, Investigator, Implementer,
Verifier, Reporter) exchange typed artifacts — not chat. No claim renders
without evidence. The Verifier can veto and open one bounded repair loop.
A human exports the PR pack and merges. PatchCrew never auto-merges.

## Run
Static site, no build step: open `site/index.html` or serve `site/`.
Live mode fetches public issues from the GitHub public API (no key).
Seeded demo and deterministic mode are labelled in the UI.

## Architecture
Orchestrator state machine → 5 agents with typed JSON artifacts →
evidence index + hash-chained ledger → PR-pack export.
Guardrails: issue text is untrusted data, diff caps, allowlisted checks,
no default-branch writes, no secrets in client.

## Honesty
Seeded demo data is labelled; deterministic fallback is labelled;
confidence always ships with uncertainty. Video/submit pending owner ACC.
