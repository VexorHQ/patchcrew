# PatchCrew walkthrough script (record only on owner ACC, ~2 min)

Updated 19 Dec 2026 after the Mission flight recorder, deep functional
audit, and security audit. The previous script predated the recorder,
which is now the first screen, so its opening no longer matched the site.

1. (0:00) Run page opens on the Mission flight recorder, six stages
   empty. "PatchCrew. Five agents work a GitHub issue, every stage is
   recorded, and no claim renders without evidence."
2. (0:12) Load the seeded demo and run it. Planner sets criteria,
   Investigator executes the reproduction in the browser — point at the
   real check output, not a canned log.
3. (0:35) Attempt 1: Verifier VETO. Show the failed gate and the one
   bounded repair loop opening. "A veto is a first-class event here,
   not an error state."
4. (0:55) Attempt 2 verified. Open Evidence: Proof Room master list,
   six independent proof states. "Syntax passing never masquerades as
   a proven fix — behaviour and repository tests stay visibly unproven
   until they actually run."
5. (1:15) Live mode: paste a real public issue. Base SHA pinned, repo
   tree and candidate files read at that SHA, file:line citations,
   auto-generated candidate patch from the deterministic rules.
   Verdict reads "Patch candidate — not validated". Say that label out
   loud; it is the honesty pitch.
6. (1:40) Export page: verification handoff ZIP — candidate.patch,
   SHA-256 fingerprint manifest, VERIFY.md, results template. "A
   maintainer runs it in a disposable environment and imports the
   results back, labelled external. PatchCrew never auto-merges."
7. (1:50) Back on Run: press Replay mission. The six stages replay
   offline from the run record. "The whole mission replays from its
   bundle — what changed, whether it applied exactly, and what proved
   it. Reviewers see what was rejected, not only what passed."

Recording notes: seeded demo first (deterministic, no network risk),
live issue second with a pre-checked public issue so the GitHub API
quota cannot stall the take. No claim in narration beyond what is on
screen at that second.

## Recorded v2 (19 Dec 2026, after smooth-animation fix)
66s, 1920x1080, Kokoro af_heart narration, burned-in + soft captions,
title/end cards, loudness-normalized. Segments: Atlas, seeded run,
Verifier veto -> repair, Dissent Ledger + Claim Contract, Proof Room,
verification handoff, mission replay. Live-issue segment still not
recorded: GitHub API quota was exhausted and the VM browser cannot
reach api.github.com; narration makes no live-run claim.
