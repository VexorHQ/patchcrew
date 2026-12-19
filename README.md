# PatchCrew

Evidence-gated multi-agent patch pipeline for the Zyrelyx Global AI Hackathon.
A public GitHub issue enters; five agents (Planner, Investigator, Implementer,
Verifier, Reporter) exchange typed artifacts — not chat. No claim renders
without evidence. The Verifier can veto and open one bounded repair loop.
A human exports the PR pack and merges. PatchCrew never auto-merges.

## Run
Static site, no build step: open `site/index.html` or serve `site/`.
Live mode fetches a public issue and the real repo tree from the GitHub
public API (no key), cites candidate files, and — because deterministic
mode executes no reproduction and proposes no diff — the Verifier vetoes
any fix claim and exports a labelled triage pack, never an invented patch.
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
