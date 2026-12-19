# Blueprint — PatchCrew
Architecture: static web app + serverless API routes (Vercel) -> orchestrator state machine -> 5 agents typed JSON artifacts -> GitHub public API tools -> sandbox verifier (allowlisted JS) -> ledger (local + export JSON).
Design: fresh identity, dark engineering console, sidebar desktop/bottom nav mobile, agent pipeline visual, evidence drawer, diff viewer, proper SVG icons, no emoji, no cream/beige default, audit screenshot before upload.
Pages: Run, Pipeline, Evidence, Ledger, Export.
Data: runs(id,issue_url,status,created), artifacts(run_id,agent,type,payload,evidence), checks(run_id,command,output,pass).
Guardrails: untrusted issue text, path/command allowlist, timeouts, diff caps, secrets server-only, no default-branch writes.
Build order one pass: shell+design, intake/planner, investigator, implementer, verifier+repair loop, reporter/ledger, seed demo, tests, deploy, repo, video, submission pack. Submit only Junes ACC.
JarvisAI gpt-6.1-sol advised: evidence-gated autonomy, verifier veto, typed artifacts, ledger. Adapted: no GitHub App (too heavy), public API + export pack instead.
Skill -> Perubahan: prd-before-build locked 5 features/out-of-scope before code.
