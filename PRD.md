# PRD — PatchCrew (Zyrelyx Global AI Hackathon)

Status: awaiting Junes ACC. No build/deploy/submit yet.
Deadline: 31 Dec 2026 10:15 EST = 22:15 WIB. Prize $15,000 ($7k/$5k/$3k).
Rubric: Architecture 35, Innovation 25, Utility 25, Demo 15.
Required: live working build, repo, technical walkthrough video, architecture/setup summary. English.

## Product
PatchCrew turns a public GitHub issue into an evidence-gated patch plan: five agents (Planner, Investigator, Implementer, Verifier, Reporter) exchange typed artifacts, not chat. No agent may claim reproduction/fix/test success without attached evidence (file refs, commands, outputs). Verifier can veto. Human merges; PatchCrew never writes default branch or auto-merges.

Users: OSS maintainers, small engineering teams.
Wedge vs coding chatbots: evidence-gated autonomy + replayable task ledger + adversarial verification.

## MVP scope (locked, max 5)
1. Issue intake: public GitHub issue URL or pasted issue; Planner emits acceptance criteria + bounded plan.
2. Investigation: GitHub API repo tree/search/commits; Investigator cites exact files/lines.
3. Patch proposal: Implementer emits unified diff + rationale, diff-size capped.
4. Verification: Verifier runs allowlisted checks (repro script in sandbox for JS/TS snippets, lint/test commands recorded), can reject -> one bounded repair loop.
5. Evidence PR pack: Reporter exports PR-ready markdown (plan, diff, commands, results, uncertainty, confidence) + ledger replay.

Out: GitHub App install, auto-PR creation, private repos, auto-merge, multi-language execution beyond JS/TS sandbox, billing.
Demo mode: seeded real public issue, labelled; live mode uses public GitHub API, no key required. Optional BYO LLM key server-side only; deterministic fallback labelled honestly.

## Personas / stories
Maintainer triaging bug backlog; contributor wanting bounded task.
Stories: submit issue; see criteria; inspect cited files; review diff; see verifier veto/pass; export PR pack; replay ledger; see cost/time per agent.

## Acceptance
End-to-end run <3 min on seeded issue; every claim links evidence; verifier veto demonstrable; ledger export; mobile overflow 0; no secrets in client/repo; video shows real run incl. one rejection loop.
Risks: organizer credibility lower; GitHub rate limits; LLM hallucinated diffs -> evidence gate + uncertainty label; prompt injection in issue text treated as untrusted data.
