# Design PRD — PatchCrew (Zyrelyx Global AI Hackathon)

Status: awaiting Junes ACC. No build/deploy/submit before ACC.
Companion docs: `PRD.md` (product), `FEATURE-PRD.md` (5 locked features), `BLUEPRINT.md` (architecture).
Deadline: 31 Dec 2026 22:15 WIB. Rubric: Architecture 35, Innovation 25, Utility 25, Demo 15.
Language: English UI throughout (international judges).

## 1. Design intent — what judges must see in 10 seconds
PatchCrew is not a chat. It is an evidence-gated patch pipeline: a GitHub issue enters left/top, five agents exchange typed artifacts, every claim carries a source, the Verifier can visibly veto, and a human exports the PR pack. The first screen must show the pipeline, the current verdict state, and one primary action — never a hero/marketing page, never a chat box as the main surface.

Design answers three questions above the fold:
1. What run is this and what state is it in? (issue title, repo, status pill, elapsed time)
2. Which agent is acting and what artifact did it produce? (pipeline rail with per-agent state)
3. Is the evidence trustworthy yet? (verdict banner: Pending / Vetoed / Verified, confidence + uncertainty)

## 2. Identity — fresh, not recycled
- Name: PatchCrew. Logo: proper inline SVG — five interlocking patch/stitch nodes forming a chevron; small, proportional, never emoji, never a generic robot/sparkle.
- Mood: precision engineering console, like a CI control room crossed with a diff review tool. Dense but calm; evidence first, decoration last.
- Forbidden defaults: cream/beige/terracotta palettes, purple-blue AI gradients, glassmorphism hero, floating orbs, generic three-card feature rows, stock illustration, emoji icons, oversized rounded "AI SaaS" cards.
- Signature element: the evidence thread — a vertical stitch line connecting agent artifacts; each claim node on the thread opens its source (file:line, command output, diff hunk). The stitch motif (dashed connector + node) repeats in logo, pipeline rail, and ledger timeline, so the identity is structural, not decorative.

## 3. Color system (dark console, one accent family)
- Background: near-black blue-charcoal `#0B0F14`; panel `#11181F`; panel-raised `#161F28`; hairline border `#22303C`.
- Text: primary `#E8EEF2`; secondary `#9FB0BC`; muted `#647684`. All body text ≥ 4.5:1 on its panel.
- Accent (primary actions, active agent, links): signal lime `#B7E332` with dark text `#10160A` on filled buttons. Lime is rationed: primary CTA, active pipeline node, verified state only.
- Semantic: verified/pass `#3FB97C`; veto/fail `#E5484D`; warning/uncertainty `#E8A13A`; info/running `#4C9AFF`. Semantic colors always paired with icon + label text, never color alone.
- Diff: added line bg `#123524` text `#7EE2A8`; removed bg `#3A1719` text `#FF9D9D`; hunk header `#1B2833`.
- No gradients except a subtle top hairline glow on the verdict banner; no neon glow shadows.

## 4. Typography
- UI/display: "Archivo" or "Space Grotesk" (one family, weights 500/700/800) — technical, not generic Inter-everywhere.
- Mono for code, diffs, commands, hashes, file paths: "IBM Plex Mono" or "JetBrains Mono", 12.5–13px, line-height 1.55.
- Scale: page title 20–24px; section 15px semibold; body 14px; meta/labels 12px uppercase tracking-wide for eyebrows only. Numbers tabular.
- Hierarchy is differentiated on purpose: verdict and primary action largest; agent names medium; evidence meta smallest. Never flatten everything to one size.

## 5. Layout shell
- Desktop ≥1024px: fixed left sidebar 232px (logo, run switcher, nav: Run / Pipeline / Evidence / Ledger / Export, mode badge Demo/Live, GitHub rate-limit meter), main column max 1180px, optional right evidence drawer 380px that overlays content (does not reflow the pipeline).
- Mobile <1024px: top bar (logo, status pill, mode badge), bottom nav with 5 icon+label tabs, safe-area padding, content single column. No horizontal scroll at 320/360/390/430px; diff and code blocks scroll internally with visible affordance.
- Tap targets ≥44px; nav never floats or tilts; sidebar/drawer transitions 160–220ms ease-out, respect `prefers-reduced-motion`.
- One primary action per screen, filled lime; secondary actions outlined; destructive/veto actions red outline. Primary > secondary hierarchy is never equalized.

## 6. Pages (locked to FEATURE-PRD, no extra pages)
### 6.1 Run (intake + Planner)
- Issue URL input + paste-issue textarea (toggle), validation inline at the field, injection warning banner when issue text contains instruction-like content ("Treated as untrusted data").
- Seeded demo issue card labelled "Seeded demo — real public issue" with one-tap load.
- Planner output: acceptance criteria checklist, bounded plan steps, task bounds chips (max files/lines/time), each criterion linked to issue text span.
- Primary CTA: "Run pipeline". Disabled state explains why (invalid URL / empty paste).

### 6.2 Pipeline (the core screen)
- Five-agent rail: Planner → Investigator → Implementer → Verifier → Reporter. Each node: SVG role icon, name, state (queued/running/pass/veto/error), elapsed time, artifact type chip (e.g. `PlanArtifact`, `DiffArtifact`).
- Artifact cards under the rail in run order, connected by the evidence thread. Each card: claim summary, evidence links (file:line, command, output excerpt), confidence meter, uncertainty note. No claim renders without at least one evidence link or an explicit "No evidence — claim blocked" state.
- Verifier veto is a first-class visual event: red banner, veto reason, failed check output, and the single bounded repair loop shown as a loop-back connector to Implementer with attempt counter (1/1). Pass state turns the thread segment green.
- Live progress: running agent pulses subtly (opacity, not glow); elapsed timers tick; skeleton rows for pending artifacts, never spinners alone.
- Diff viewer inside Implementer card: unified diff, syntax tint, per-hunk rationale toggle, changed-files list with +/- counts, cap indicator (files/lines vs limit).

### 6.3 Evidence
- Filterable evidence index: All / Files / Commands / Checks / Claims. Each row: type icon, source (path:line or command), excerpt, which agent cited it, open-in-drawer action.
- Evidence drawer: full file excerpt with line highlight, command + full output, copy button, external GitHub link. Drawer is where proof lives; cards only summarize.

### 6.4 Ledger
- Replayable timeline of typed artifacts and state transitions with timestamps, per-agent duration and estimated cost, hash chain snippet per entry (mono, truncated, copyable).
- Replay control: step forward/back through the run; pipeline rail reflects the replayed state. Export ledger JSON.

### 6.5 Export
- PR pack preview (rendered markdown): plan, diff summary, commands + results, uncertainty, confidence, human-merge notice ("PatchCrew never merges — review before applying").
- Actions: Copy markdown, Download .md, Download ledger JSON. Share link for saved run.
- Export is blocked with explanation if Verifier vetoed and repair loop exhausted — export then contains the veto report instead, labelled as such.

## 7. Components (build once, reuse everywhere)
StatusPill, AgentNode, ArtifactCard, EvidenceLink, ConfidenceMeter, VerdictBanner, DiffViewer, CodeBlock (copy + wrap toggle), Drawer, BottomNav, Sidebar, SkeletonRow, EmptyState, ErrorState (with retry), RateLimitMeter, ModeBadge (Demo/Live), Toast (action confirmations only).
Icons: one inline SVG set, 1.5px stroke, consistent 20px grid — plan, search, patch, shield-check, report, file, terminal, link, copy, download, alert, veto (octagon), replay. No emoji anywhere in UI.

## 8. States — every feature, no dead ends
Each of the 5 features defines: empty, loading/skeleton, running, pass, veto/fail, error (network/GitHub rate limit with reset time), and demo-mode labelling. Errors appear next to their source with a retry action; a failed agent never blanks the whole run — prior artifacts stay visible. Rate-limited state shows the reset countdown and offers the seeded demo run.

## 9. Motion
Purposeful only: pipeline node state transitions, artifact card enter (fade+4px rise, staggered ≤60ms), drawer slide, verdict banner color settle, replay stepping. No parallax, no 3D, no ambient animation. All motion disabled under `prefers-reduced-motion`. Motion must never move layout (no CLS): reserve space for timers, pills, and banners.

## 10. Accessibility
Semantic landmarks, labelled nav, focus-visible rings in lime, full keyboard path (run → pipeline → drawer → export), aria-live for agent state changes and verdict, alt text/labels on all icon buttons, contrast checked per §3, diff meaning not color-only (+/− markers retained).

## 11. Demo & honesty rules
Seeded run labelled "Seeded demo" everywhere it appears; live GitHub mode labelled "Live — public API". Deterministic fallback (no LLM key) labelled "Deterministic mode" with what it cannot do. Confidence and uncertainty always shown together. No simulated data presented as real; no fake latency/cost numbers — measured or omitted.

## 12. Acceptance checklist (design done = all true)
- [ ] First screen shows pipeline + verdict + one primary CTA without scroll on 390px and desktop.
- [ ] Overflow 0 at 320/360/390/430px and desktop; diff/code scroll internally only.
- [ ] Every claim card has ≥1 evidence link or explicit blocked state; veto + repair loop demonstrable in seeded run.
- [ ] Screenshot audit (mobile + desktop, all 5 pages, veto state, drawer open) reviewed before any upload/deploy claim.
- [ ] No emoji icons, no cream/beige, no AI gradient; logo SVG proportional.
- [ ] Tap targets ≥44px; focus visible; reduced-motion honored; contrast ≥4.5:1 body text.
- [ ] Demo/Live/Deterministic labels visible; export blocked-or-veto-report behavior correct.
- [ ] Video walkthrough can show: intake → pipeline → veto → repair → verified → export, each step legible at 1080p.

## 13. JarvisAI input → what changed
JarvisAI `gpt-6.1-sol` was consulted for this design PRD (layout, identity, components, states, motion, accessibility, anti-generic rules). Adopted into the lock above: evidence-thread as the structural identity motif, verdict banner as the above-the-fold trust signal, veto as a first-class visual event with loop-back connector, drawer-over-reflow for evidence, and the no-claim-without-evidence rendering rule. Adapted: no GitHub App surface, no chat surface, no 3D/parallax — kept the console dense and demo-legible for the 15% demo rubric and 35% architecture rubric.

Skill → Perubahan: prd-before-build (design locked against the 5 features + blueprint before code, so build is one pass), ui-ux-pro-max principles (44px targets, bottom nav mobile, errors at source, differentiated hierarchy).
