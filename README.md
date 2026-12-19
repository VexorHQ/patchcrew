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
inventing a patch. The Proof Room shows six independent proof states (source identity, apply, policy, syntax, behaviour, repository tests) so a syntax pass never masquerades as a proven fix. A one-click verification handoff ZIP contains the exact candidate.patch, SHA-256 patch fingerprint manifest, VERIFY.md with disposable-environment safety steps, a results template, pack, evidence and ledger; matching maintainer-reported results can be imported back and are labelled external, never as PatchCrew-executed. Test commands are suggested only when discovered from repository configuration at the pinned base. Evidence is typed (EV-ids,
fact vs hypothesis); saved runs persist locally; issue text is
HTML-escaped and treated as untrusted data.
Supporting features: issue triage brief (labels, readiness, missing
report detail), patch impact preview (files, +/- lines, symbols,
nearby tests, size-risk heuristic), rule transparency panel (every
deterministic rule shows matched / keywords-only / absent after a
run), configurable verifier gates (max files/lines, syntax and
citation requirements — protected paths can never be relaxed),
pack completeness check (missing sections and unsupported claims
flagged before sharing), saved-run comparison, evidence search,
share links (?issue=…), GitHub API quota check, and .patch download
with a copyable git-apply command. More supporting features:
"try to break the verifier" playground (synthetic fixtures through the
actual verifier functions), claim-to-evidence-to-ledger basis tracing,
agent handoff/disagreement cards, per-file human review inclusion for
the .patch download, base-drift check against the pinned SHA,
maintainer reply draft that never overclaims, portable run-bundle
JSON export/import, similar/duplicate issue scan, 12 deterministic
rules, and keyboard shortcuts (1-5 switch pages).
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

## Mission flight recorder + deep audit (19 Dec 2026, with JarvisAI)
One big visible leap instead of incremental features: the Run page now
opens with a six-stage Mission flight recorder — Input frozen, Agents
complete, Patch selected, Apply verified, Browser proof, Handoff ready.
Each stage records status, detail, time and a hash-chained checksum as
the run happens; "Replay mission" steps through the recorded stages
offline (including from an imported bundle) without claiming any
re-execution. The recorder answers the three judge questions on the
first screen: what changed, did it apply exactly, what proves it.

Deep functional + security audit in the same pass (smoke 61/61):
candidate verdict now requires every pre-reproduction gate to pass
(syntax is checked for every JS file in the diff, not just the first);
stale live snapshots are invalidated when the input is edited; the
pipeline can no longer wedge in a running state; issue URLs must be
exactly github.com; model endpoints must be HTTPS (localhost excepted)
with a warning that issue text and file excerpts are sent there;
imported bundles/results are type-sanitized and size-capped, drawer
links only open github.com, results cannot be imported without an
exact candidate fingerprint match, protected paths now include .env,
credentials, keys and .github/, backslash traversal and duplicate
diff sections are rejected, and a CSP blocks inline/external scripts
('unsafe-eval' is present only so the syntax gate can parse patched JS
with the Function constructor — the code is compiled, never executed).

## Total redesign (19 Dec 2026, with JarvisAI)
Graphite change-control console: one page, one job. The stacked proof deck above
every page was dismantled — Run holds the decision (verdict + candidate identity +
intake), Evidence holds the Proof Room (six independent proof states as a flat
master list), Export holds the handoff. Flat surfaces (#101418/#181E24), hairline
borders, 8pt spacing, lime #C7F464 rationed to primary actions and selected nav,
Space Grotesk display + Inter body + IBM Plex Mono. No gradients, no glow.

## Patch Atlas + modern refresh (19 Dec 2026, with JarvisAI)
JarvisAI's direction for the next big leap: stop adding small features;
make the provenance relationships themselves the product. The Run page now
opens with the **Patch Atlas** — one connected, animated map
Issue → Evidence → Patch → Verification → Handoff, built only from
artifacts the run actually produced. Every node opens its underlying
artifact (issue text, EV items, exact diff, verifier gates, fingerprint);
every connection ("grounded in", "supports", "checked by", "included in")
is inspectable and shows its basis. A patch without a cited source, an
unrun check, or a missing handoff renders as an explicit gap — never
painted as a pass. The same graph ships as `atlas.json` in the
verification handoff ZIP and inside the run bundle/manifest, and mission
replay highlights the Atlas nodes stage by stage. Design refresh in the
same pass: deeper graphite canvas with subtle ambient light, glass top
bar, 20px radii, pill actions, staggered node entrances and flowing
connector pulses (all disabled under prefers-reduced-motion).

## More features + modern motion (19 Dec 2026, JarvisAI-ranked)
JarvisAI ranked the next features by judge impact; the top five shipped:
**Dissent Ledger** (vetoes, blocked gates and unproven proof states as
explicit disagreements a human resolves — recorded consensus, not
correctness), **Claim Contract Compiler** (invariants, non-goals,
ambiguities and required evidence compiled from the issue; unconfirmed
items block "ready"; interpretation, maintainer confirmation required),
**Counterfactual Compare** (candidate vs minimal-scope vs no-change,
static comparison with no behavioural claim), **Adversarial Scenario
Matrix** (seeded scenarios carry executed results; live scenarios stay
UNRUN until a human marks evidence), and **Local Evidence Kit**
(copy-ready commands, expected evidence files, exact fingerprint and
contract checklist; run requested externally — the browser did not
execute repository code). All five write into the pack, bundle, manifest
and handoff ZIP (LOCAL-EVIDENCE-KIT.md, contract-and-dissent.json).

Animation modernized with the animation skills (animate,
emil-design-eng, animation-performance): the heavy slab/bolt/slug
hardware language is retired for spring-eased glass — UI durations
under 300ms, transform/opacity only, hover gated to hover-capable
devices, press feedback scale(.97), keyboard page switches never
animate, entrances do not replay on re-render, reduced-motion off.
Nav bars animated: bottom bar and sidebar get a springing active pill,
growing indicator line and lifting icon; the journey stepper's current
step scales up. Interruptible transitions, not keyframes.
Form animation perfected in the same pass (not basic): focus lifts the
field and its label, placeholder slides/fades, live format validation
(GitHub issue URL, HTTPS model endpoint, diff header) paints valid/
invalid states with a drawn check, URL errors shake the field once,
textareas get a fading character counter, checkboxes are custom spring
checks, accordions open/close with WAAPI height+opacity and a rotating
chevron, disabled actions carry a loading sweep — all reduced-motion
safe and keyboard-focus visible.

## Graphite Vector motion — all simple animations redone (19 Dec 2026)

JarvisAI (`gpt-6.1-sol`) directed a weighted motion language, built with
the animate / emil-design-eng / animation-performance skills: no basic
fades remain. Pages travel on a shared axis (direction-aware) with a
leading-edge clip reveal and staggered shaped children; cards, artifacts,
evidence/ledger/proof rows, gates and feature cards enter with cut-corner
clip reveals, perspective tilt, overshoot and settle; Atlas nodes are
cut-corner shaped with a capsule slug (squash-and-stretch) that stalls
mid-wire on gaps; verdict changes stamp in; journey steps are hexagons
with a flowing connector; buttons carry a sheen sweep and weighted
press; drawer and toast spring in shaped; form labels sweep an underline;
the logo stroke draws itself. Transform/opacity/clip-path lead,
keyboard page switches stay instant, and everything dies under
prefers-reduced-motion. Assets cache-busted as `?v=vector1`.
