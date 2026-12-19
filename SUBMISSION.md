# PatchCrew — Zyrelyx submission draft (submit only on owner ACC)

## Title
PatchCrew — evidence-gated multi-agent patch pipeline

## What it does
A public GitHub issue enters; five agents (Planner, Investigator,
Implementer, Verifier, Reporter) exchange typed artifacts, not chat.
Every claim carries typed evidence (EV-ids, fact vs hypothesis, source,
capture time). The Verifier renders explicit gates and can veto; one
bounded repair loop is allowed. A human exports the pack and merges —
PatchCrew never auto-merges and never invents a patch.

## Architecture (35%)
Orchestrator state machine -> 5 agents with typed JSON artifacts ->
shared typed evidence index -> hash-chained ledger (each entry hashes
the previous) -> PR-pack / triage-pack export. Static site, GitHub
public API only, no key in client, issue text treated as untrusted
data (HTML-escaped everywhere; injection warning on intake).

## Innovation (25%)
Evidence-gated autonomy: claims without executed evidence are blocked
by design, veto is a first-class visual event with repair loop, and
the export includes the veto history — reviewers see what was rejected.
The Patch Atlas provenance map (Issue, Evidence, Patch, Verification,
Handoff) makes every node and connection inspectable with gaps kept
explicit, and ships as atlas.json in the handoff. A six-stage Mission
flight recorder records each stage with a hash-chained checksum and
replays the whole run offline from its bundle, highlighting Atlas nodes.

## Utility (25%)
Seeded demo executes real repro/checks in the browser (veto, repair,
verified). Live mode fetches a real issue, pins the base SHA, reads the
repo tree and candidate files with file:line citations, scans similar
issues, and auto-generates a candidate patch with 12 deterministic
rules or the user's own model key (memory only). The Proof Room shows
six independent proof states; a verification handoff ZIP carries the
exact candidate.patch, SHA-256 fingerprint manifest, VERIFY.md,
results template, pack, evidence and ledger. Matching maintainer
results can be imported back, labelled externally reported.

## Demo (15%)
Live: https://vexorhq.github.io/patchcrew/
Repo: https://github.com/VexorHQ/patchcrew
Video walkthrough: pending owner ACC (script in VIDEO-SCRIPT.md).

## Honesty
Live candidates are labelled "not validated": PatchCrew runs no repo
tests or install scripts, so reproduction and repository tests remain
visibly unproven until a maintainer runs the handoff and imports
matching results. Seeded demo is synthetic and labelled; its checks
genuinely execute in the browser. No external suite is claimed as
PatchCrew-executed.
