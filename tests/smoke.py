"""Headless smoke: seeded run, live-triage with mocked GitHub API, XSS guard, overflow."""
import io, json, pathlib, sys, zipfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
fails = []
def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond: fails.append(name)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={"width":390,"height":844})
    errors=[]; pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL)
    check("run decision visible", "Verify this exact patch" in pg.inner_text("[data-page='run']"))
    pg.click("#bottomNav [data-go='evidence']"); pg.wait_for_timeout(200)
    check("proof room visible", pg.locator(".proofrow").count() == 6 and "Six independent proof states" in pg.inner_text("[data-page='evidence']"))
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(200)
    # seeded run
    pg.click("#seedBtn"); pg.wait_for_timeout(7000)
    check("seeded verdict verified", "Verified" in pg.inner_text("#verdictTitle"))
    check("gates rendered", pg.locator(".gate").count() >= 4)
    check("evidence ids typed", "EV-001" in pg.inner_text("#artifacts"))
    check("saved run stored", pg.evaluate("JSON.parse(localStorage.getItem('patchcrew-runs')||'[]').length") >= 1)
    check("pack has evidence index", "Evidence index" in pg.inner_text("#pack"))
    # XSS: pasted issue with script-ish title must render as text
    pg.goto(URL); pg.fill("#issueText", '<img src=x onerror="window.__xss=1"> bug title\n- [ ] must not execute')
    pg.fill("#diffText", "diff --git a/src/a.js b/src/a.js\n--- a/src/a.js\n+++ b/src/a.js\n@@ -1 +1 @@\n-old\n+new\n")
    pg.click("#runBtn"); pg.wait_for_timeout(5000)
    check("xss not executed", pg.evaluate("window.__xss||0") == 0)
    check("no injected img", pg.locator("#artifacts img").count() == 0)
    check("live veto honest", "Vetoed" in pg.inner_text("#verdictTitle"))
    check("diff gate shown", "Diff within caps" in pg.inner_text("#artifacts"))
    check("criteria extracted", "must not execute" in pg.inner_text("#criteria"))
    # live auto-patch: mocked GitHub API, real rule engine generates diff
    def gh(route):
        u=route.request.url
        if "/issues/7" in u:
            route.fulfill(json={"title":"CSV parser drops last row without trailing newline","body":"The export drops the last row.\n- [ ] last row survives","html_url":"https://github.com/acme/csv/issues/7","labels":[{"name":"bug"}],"state":"open","user":{"login":"acme-dev"},"comments":2})
        elif u.endswith("/repos/acme/csv"):
            route.fulfill(json={"default_branch":"main"})
        elif "/commits/main" in u:
            route.fulfill(json={"sha":"abcdef1234567890"})
        elif "/git/trees/" in u:
            route.fulfill(json={"tree":[{"type":"blob","path":"src/csv.js"},{"type":"blob","path":"README.md"}]})
        elif "/contents/src/csv.js" in u:
            route.fulfill(content_type="text/plain",body="export function parseCsv(text) {\n  const rows = text.split(\"\\n\").slice(0, -1);\n  return rows;\n}\n")
        elif "/search/issues" in u:
            route.fulfill(json={"items":[{"number":3,"title":"CSV export missing final row","html_url":"https://github.com/acme/csv/issues/3","state":"open"},{"number":7,"title":"self","html_url":"https://github.com/acme/csv/issues/7","state":"open"}]})
        elif "/commits?" in u:
            route.fulfill(json=[])
        else:
            route.fulfill(status=404,json={})
    pg.route("https://api.github.com/**", gh)
    pg.goto(URL)
    pg.fill("#issueUrl","https://github.com/acme/csv/issues/7")
    pg.click("#fetchBtn"); pg.wait_for_timeout(800)
    pg.click("#runBtn"); pg.wait_for_timeout(6000)
    check("auto-patch verdict candidate", "Patch candidate" in pg.inner_text("#verdictTitle"))
    check("auto-patch provenance rule", "deterministic rule" in pg.inner_text("#artifacts"))
    check("auto-patch diff generated", "rowsLines.pop()" in pg.inner_text("#artifacts"))
    check("diff applies gate pass", "Diff applies (exact context)" in pg.inner_text("#artifacts"))
    check("pack has candidate diff", "rowsLines" in pg.inner_text("#pack") and "base abcdef" in pg.inner_text("#pack"))
    check("not claimed fixed", "not a proven fix" in pg.inner_text("#pack"))
    # supporting features
    check("triage brief shown", "readiness" in pg.inner_text("#triageBody"))
    check("impact preview shown", "Patch impact preview" in pg.inner_text("#artifacts"))
    check("rule transparency matched", "MATCHED" in pg.inner_text("#rulesList"))
    check("pack completeness ok", pg.locator("#completeList .gate.pass").count() >= 6)
    check("pack has triage+impact", "## Triage" in pg.inner_text("#pack") and "## Impact preview" in pg.inner_text("#pack"))
    pg.click("#bottomNav [data-go='evidence']"); pg.fill("#evSearch","auto-patch"); pg.wait_for_timeout(300)
    check("evidence search filters", "auto-patch" in pg.inner_text("#evList"))
    # more supporting features
    check("similar issue scan", "possible duplicates" in pg.inner_text("#artifacts") and "#3" in pg.inner_text("#artifacts"))
    check("12 rules transparent", pg.locator("#rulesList .gate").count() == 12)
    check("handoff cards", pg.locator(".handoff").count() >= 3)
    pg.click("#bottomNav [data-go='run']"); pg.click("#basisBtn"); pg.wait_for_timeout(300)
    check("basis tracing", "evidence item" in pg.inner_text("#basisBody") and "EV-001" in pg.inner_text("#basisBody"))
    pg.click("#bottomNav [data-go='pipeline']"); pg.click("[data-play='']"); pg.wait_for_timeout(300)
    check("playground vetoes 4 of 5", pg.inner_text("#playOut").count("BLOCKED") >= 4 and "PASSES GATES" in pg.inner_text("#playOut"))
    pg.click("#bottomNav [data-go='export']"); pg.wait_for_timeout(300)
    check("review per-file", pg.locator("[data-review-file]").count() == 1 and "1/1 file" in pg.inner_text("#reviewBody"))
    pg.uncheck("[data-review-file]"); pg.wait_for_timeout(200)
    check("review exclusion", "0/1 file" in pg.inner_text("#reviewBody"))
    pg.check("[data-review-file]")
    check("maintainer reply honest", "not claiming this fixes it" in pg.inner_text("#replyText"))
    pg.click("#driftBtn"); pg.wait_for_timeout(600)
    check("base drift current", "Base still current" in pg.inner_text("#driftOut"))
    pg.click("#bottomNav [data-go='evidence']"); pg.wait_for_timeout(200)
    check("proof matrix candidate states", "APPLIES" in pg.inner_text("#proofMatrix") and "NOT RUN BY PATCHCREW" in pg.inner_text("#proofMatrix"))
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(200)
    check("candidate fingerprint shown", "sha256" in pg.inner_text("#candidateDigest"))
    pg.click("#bottomNav [data-go='export']"); pg.wait_for_timeout(200)
    with pg.expect_download() as dl:
        pg.click("#handoffBtn")
    handoff_path = "/tmp/patchcrew-handoff-test.zip"; dl.value.save_as(handoff_path)
    with zipfile.ZipFile(handoff_path) as z:
        names = set(z.namelist()); manifest = json.loads(z.read("manifest.json")); verify = z.read("VERIFY.md").decode()
    check("handoff zip exact candidate", {"candidate.patch","manifest.json","VERIFY.md","verification-results-template.json","pack.md","evidence.json","ledger.json"} <= names)
    check("handoff manifest identity", manifest["baseSha"].startswith("abcdef") and len(manifest["patch"]["digest"]) == 64 and "disposable environment" in verify)
    results = {"schema":"patchcrew.verification-results/v1","repository":"acme/csv","baseSha":manifest["baseSha"],"patchDigest":manifest["patch"]["digest"],"digestAlgorithm":"sha256","reproduction":{"status":"pass","command":"node repro.js","detail":"failed before, passed after"},"tests":{"status":"pass","command":"npm test","exitCode":0,"detail":"42 passed"},"environment":"disposable CI","verifiedBy":"maintainer","verifiedAt":"2026-12-19T18:45:00+07:00"}
    pg.click("#bottomNav [data-go='export']")
    pg.set_input_files("#resultsFile", {"name":"results.json","mimeType":"application/json","buffer":json.dumps(results).encode()})
    pg.wait_for_timeout(500)
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(200)
    check("external results verdict", "Externally reported" in pg.inner_text("#verdictTitle"))
    pg.click("#bottomNav [data-go='evidence']"); pg.wait_for_timeout(200)
    check("external results imported honestly", "EXTERNALLY REPORTED PASS" in pg.inner_text("#proofMatrix"))
    pg.click("#bottomNav [data-go='ledger']")
    bundle = json.dumps({"app":"PatchCrew","version":1,"verdict":"Vetoed - imported","pack":"# Triage pack - imported","evidence":[],"ledger":[],"gates":[],"timings":{},"baseSha":""})
    pg.set_input_files("#bundleFile", {"name":"bundle.json","mimeType":"application/json","buffer":bundle.encode()})
    pg.wait_for_timeout(500)
    check("bundle import restores", "imported" in pg.inner_text("#pack"))
    pg.keyboard.press("1"); pg.wait_for_timeout(200)
    check("keyboard shortcut page", pg.locator("[data-page='run'].active").count() == 1)
    pg.click("#bottomNav [data-go='ledger']"); pg.click("#compareBtn"); pg.wait_for_timeout(300)
    check("compare runs table", "Gates passed" in pg.inner_text("#compareOut"))
    # gate config: tighten max lines -> candidate must be vetoed by caps
    pg.click("#bottomNav [data-go='run']"); pg.evaluate("document.querySelectorAll('details')[1].open=true")
    pg.fill("#gateMaxLines","10"); pg.dispatch_event("#gateMaxLines","change")
    check("gate config persisted", "10" in pg.evaluate("localStorage.getItem('patchcrew-gates')||''"))
    pg.fill("#gateMaxLines","120"); pg.dispatch_event("#gateMaxLines","change")
    # share link prefill
    pg.goto(URL + "?issue=" + "https%3A%2F%2Fgithub.com%2Facme%2Fcsv%2Fissues%2F7")
    check("share link prefills issue", "acme/csv/issues/7" in pg.input_value("#issueUrl"))

    # ---- deep audit regressions ----
    check("mission recorder visible", pg.locator(".mstage").count() == 6 and "What changed? Did it apply?" in pg.inner_text("[data-page='run']"))
    pg.goto(URL + "#bogus-page"); pg.wait_for_timeout(300)
    check("invalid hash falls back to run", pg.locator("[data-page='run'].active").count() == 1)
    pg.goto(URL); pg.fill("#issueUrl", "https://evil.example/github.com/acme/csv/issues/7")
    pg.click("#fetchBtn"); pg.wait_for_timeout(300)
    check("non-github host rejected", "Enter a public GitHub issue URL" in pg.inner_text("#urlErr"))
    # results import with no candidate must be rejected, never marked pass
    pg.click("#bottomNav [data-go='export']")
    fake = {"schema":"patchcrew.verification-results/v1","repository":"acme/csv","baseSha":"","patchDigest":"x","reproduction":{"status":"pass"},"tests":{"status":"pass"}}
    pg.set_input_files("#resultsFile", {"name":"r.json","mimeType":"application/json","buffer":json.dumps(fake).encode()})
    pg.wait_for_timeout(400)
    check("results without candidate rejected", "no candidate patch" in pg.inner_text("#resultsOut"))
    # malicious bundle: javascript link + wrong types must not execute or crash
    evil = {"app":"PatchCrew","verdict":"Verified — fake","pack":"# Triage pack - evil",
      "evidence":[{"id":"EV-001","kind":"Files","source":"x.js:1","excerpt":123,"agent":"Planner","link":"javascript:window.__xss2=1","claimType":"fact"}],
      "ledger":[{"t":"t","agent":"<img src=x onerror=window.__xss2=1>","type":"T","title":"t","prev":"p","hash":"h"}],
      "gates":[],"mission":[{"stage":"input","status":"pass","detail":"frozen","at":"2026-12-19T12:00:00Z","hash":"abc"}]}
    pg.click("#bottomNav [data-go='ledger']")
    pg.set_input_files("#bundleFile", {"name":"evil.json","mimeType":"application/json","buffer":json.dumps(evil).encode()})
    pg.wait_for_timeout(500)
    check("malicious bundle no xss", pg.evaluate("window.__xss2||0") == 0 and pg.locator("#ledgerList img").count() == 0)
    check("imported verdict labelled", "Imported" in pg.inner_text("#verdictTitle"))
    check("mission restored from bundle", "frozen" in pg.inner_text("#missionGrid"))
    pg.click("#bottomNav [data-go='evidence']"); pg.click("#evList .evrow"); pg.wait_for_timeout(300)
    check("javascript drawer link hidden", not pg.locator("#drawerLink").is_visible())
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    check("drawer escape closes", not pg.locator("#drawer").is_visible())
    pg.fill("#evSearch", "zzz-no-match"); pg.wait_for_timeout(300)
    check("evidence search empty state", "No evidence matches" in pg.inner_text("#evEmpty"))
    # verifier hardening via exposed pure functions
    hard = pg.evaluate(r"""() => {
      const P = window.PatchCrewProof;
      const files = {"src/a.js":"const x = 1;\n", "src/b.js":"const y = 2;\n", ".env":"SECRET=1\n"};
      const env = P.applyDiff("diff --git a/.env b/.env\n--- a/.env\n+++ b/.env\n@@ -1 +1 @@\n-SECRET=1\n+SECRET=2\n", files);
      const trav = P.applyDiff("diff --git a/x b/..\\evil.js\n--- a/x\n+++ b/..\\evil.js\n@@ -1 +1 @@\n-a\n+b\n", files);
      const multi = P.applyDiff("diff --git a/src/a.js b/src/a.js\n--- a/src/a.js\n+++ b/src/a.js\n@@ -1 +1 @@\n-const x = 1;\n+const x = 2;\ndiff --git a/src/b.js b/src/b.js\n--- a/src/b.js\n+++ b/src/b.js\n@@ -1 +1 @@\n-const y = 2;\n+const y = ;\n", files);
      const syn = multi.ok ? P.checkAllSyntax(multi) : {status:"apply-failed"};
      return {envOk: env.ok, travOk: trav.ok, multiOk: multi.ok, syn: syn.status};
    }""")
    check("protected .env rejected", hard["envOk"] is False)
    check("backslash traversal rejected", hard["travOk"] is False)
    check("multi-file syntax checks all files", hard["multiOk"] is True and hard["syn"] == "fail")
    # mission replay button works offline
    pg.click("#bottomNav [data-go='run']"); pg.click("#missionReplayBtn"); pg.wait_for_timeout(1000)
    check("mission replay highlights stage", pg.locator(".mstage.replaying").count() >= 1)
    pg.wait_for_timeout(6000)
    # ---- Patch Atlas provenance map ----
    pg.goto(URL); pg.wait_for_timeout(400)
    check("atlas visible 5 nodes 4 edges", pg.locator(".atlas-node").count()==5 and pg.locator(".atlas-edge").count()==4 and "provenance map" in pg.inner_text("[data-page='run']").lower())
    check("atlas gaps explicit before run", "Gaps kept visible" in pg.inner_text("#atlasGaps"))
    pg.click("[data-atlas-node='patch']"); pg.wait_for_timeout(300)
    check("atlas node detail inspectable", "No patch yet" in pg.inner_text("#atlasDetail"))
    pg.click("[data-atlas-edge='evidence-patch']"); pg.wait_for_timeout(300)
    check("atlas edge gap inspectable", "supports" in pg.inner_text("#atlasDetail") and "gap" in pg.inner_text("#atlasDetail"))
    graph = pg.evaluate("window.PatchCrewProof.atlasGraph()")
    check("atlas graph schema", graph["schema"]=="patchcrew.atlas/v1" and len(graph["nodes"])==5 and len(graph["edges"])==4 and len(graph["gaps"])>=1)
    pg.click("#seedBtn"); pg.wait_for_timeout(7000)
    check("atlas updates after seeded run", "Verified" in pg.inner_text("#atlasVerdict") and pg.locator(".atlas-node.demo,.atlas-node.available,.atlas-node.passed").count()>=3)
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(300)
    pg.click("[data-atlas-node='evidence']"); pg.wait_for_timeout(300)
    check("atlas evidence detail lists EV", "EV-001" in pg.inner_text("#atlasDetail"))
    # ---- new features round (JarvisAI-ranked) + modern motion ----
    check("dissent ledger populated", pg.locator(".dissent-card").count()>=1 and "dissent ledger" in pg.inner_text("[data-page='run']").lower())
    pg.click("[data-dissent][data-decision='accepted']"); pg.wait_for_timeout(300)
    check("dissent decision recorded", "Human decision recorded: accepted" in pg.inner_text("#dissentList"))
    check("claim contract compiled", pg.locator(".contract-item").count()>=5 and "claim contract" in pg.inner_text("[data-page='run']").lower())
    check("contract honesty label", "maintainer confirmation required" in pg.inner_text("[data-page='run']"))
    pg.click("#bottomNav [data-go='pipeline']"); pg.wait_for_timeout(300)
    check("counterfactual 3 variants", pg.locator(".cf-card").count()==3 and "No-change fallback" in pg.inner_text("#counterfactual"))
    pg.click("#bottomNav [data-go='evidence']"); pg.wait_for_timeout(300)
    check("scenario matrix executed+unrun", "Executed (seeded)" in pg.inner_text("#scenarioList") and "UNRUN" in pg.inner_text("#scenarioList"))
    pg.click("[data-scenario='edge-empty'][data-mark='fail']"); pg.wait_for_timeout(300)
    check("scenario human mark recorded", "1 fail" in pg.inner_text("#scenarioBadge"))
    pg.click("#bottomNav [data-go='export']"); pg.wait_for_timeout(300)
    check("evidence kit preview honest", "did not execute repository code" in pg.inner_text("#kitPreview") and "Local Evidence Kit" in pg.inner_text("[data-page='export']"))
    with pg.expect_download() as dl2:
        pg.click("#kitBtn")
    kit_path="/tmp/patchcrew-kit-test.md"; dl2.value.save_as(kit_path)
    kit=open(kit_path).read()
    check("evidence kit download content", "Claim contract checklist" in kit and "Scenario matrix" in kit and "Dissent" in kit)
    check("pack includes new sections", "## Dissent ledger" in pg.inner_text("#pack") and "## Claim contract" in pg.inner_text("#pack") and "## Scenario matrix" in pg.inner_text("#pack"))
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(300)
    motion=pg.evaluate("""()=>{const n=document.querySelector('.atlas-node');const cs=getComputedStyle(n);
      const page=getComputedStyle(document.querySelector('.page.active'));
      const card=getComputedStyle(document.querySelector('.featurepanel'));
      const slug=getComputedStyle(document.querySelector('.atlas-wire i'));
      return {anim:cs.animationName,clip:cs.clipPath,pageAnim:page.animationName,
        cardAnim:card.animationName,slugAnim:slug.animationName,dir:document.body.dataset.dir}}""")
    check("graphite vector motion shaped", motion["anim"] in ("gvNode","none") and "polygon" in motion["clip"]
          and motion["pageAnim"]=="gvPage" and motion["cardAnim"]=="gvCard"
          and motion["slugAnim"].startswith("gvSlug"))
    # shared-axis direction: run -> export is forward, export -> run is back
    pg.click("#bottomNav [data-go='export']"); pg.wait_for_timeout(200)
    fwd=pg.evaluate("document.body.dataset.dir")
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(200)
    back=pg.evaluate("document.body.dataset.dir")
    check("page shared-axis direction", fwd=="1" and back=="-1")
    check("verdict stamp applied", pg.evaluate("document.querySelector('#verdict').classList.contains('stamp')"))
    check("stagger indices assigned", pg.evaluate("[...document.querySelectorAll('.dissent-card,.mstage')].some(e=>e.style.getPropertyValue('--i')&&e.style.getPropertyValue('--i')!=='0')"))
    # ---- perfected form animation ----
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(300)
    pg.fill("#issueUrl","https://github.com/acme/csv/issues/7"); pg.wait_for_timeout(300)
    check("form valid state", pg.evaluate("document.querySelector('#issueUrl').classList.contains('is-valid')"))
    pg.fill("#issueUrl","not a url"); pg.wait_for_timeout(300)
    check("form invalid state", pg.evaluate("document.querySelector('#issueUrl').classList.contains('is-invalid')"))
    pg.fill("#issueText","a real issue description here"); pg.wait_for_timeout(300)
    check("form char counter", "characters" in pg.inner_text(".field-count.show"))
    pg.evaluate("document.querySelector('#issueUrl').focus()"); pg.wait_for_timeout(300)
    check("form focus label lifts", pg.evaluate("document.querySelector('label[for=issueUrl]').classList.contains('is-focus')"))
    check("custom checkbox spring", pg.evaluate("getComputedStyle(document.querySelector('.checkrow input')).appearance")=="none")
    pg.click(".modelbox summary"); pg.wait_for_timeout(500)
    check("accordion animated open", pg.evaluate("document.querySelector('.modelbox').open && !!document.querySelector('.modelbox .acc-body')"))
    pg.click(".modelbox summary"); pg.wait_for_timeout(500)
    check("accordion animated close", pg.evaluate("!document.querySelector('.modelbox').open"))
    pg.wait_for_timeout(600)
    pill0=pg.evaluate("document.querySelector('#bottomNav .nav-pill').style.transform")
    pg.click("#bottomNav [data-go='export']"); pg.wait_for_timeout(120)
    pillmid=pg.evaluate("getComputedStyle(document.querySelector('#bottomNav .nav-pill')).transform")
    pg.wait_for_timeout(600)
    navanim=pg.evaluate("""()=>{const pill=document.querySelector("#bottomNav .nav-pill");
      const b=document.querySelector("#bottomNav button.on");const cs=getComputedStyle(pill);
      const svg=getComputedStyle(b.querySelector("svg"));
      return {opacity:cs.opacity,transition:cs.transitionProperty,dur:cs.transitionDuration,
        transform:pill.style.transform,svgTransform:svg.transform,
        aligned:Math.abs(pill.getBoundingClientRect().left-b.getBoundingClientRect().left)<4}}""")
    check("nav sliding pill moves between tabs", pill0!=navanim["transform"] and navanim["opacity"]=="1"
          and "transform" in navanim["transition"] and navanim["aligned"] and navanim["svgTransform"]!="none")
    pg.click("#bottomNav [data-go='run']"); pg.wait_for_timeout(600)
    # ---- bugfix regressions (desktop+mobile audit) ----
    pg.goto(URL); pg.wait_for_timeout(400)
    pg.click("#runBtn"); pg.wait_for_timeout(600)
    check("empty run does not silently seed", "needs an issue first" in pg.inner_text("#urlErr") and not pg.locator("#runBtn").is_disabled())
    pg.set_viewport_size({"width":320,"height":568}); pg.wait_for_timeout(400)
    check("mode badge fits 320px", pg.evaluate("(()=>{const e=document.querySelector('#modeBadge');const r=e.getBoundingClientRect();return r.right<=320&&r.left>=0})()"))
    pg.click("#bottomNav [data-go='evidence']"); pg.wait_for_timeout(600)
    check("filter chips all visible 320px", pg.evaluate("[...document.querySelectorAll('.filters .chip')].every(c=>{const r=c.getBoundingClientRect();return r.right<=321&&r.height>=44})"))
    pg.set_viewport_size({"width":1280,"height":800})
    pg.click("#nav [data-go='run']"); pg.wait_for_timeout(800)
    check("atlas connector labels not mid-word", pg.evaluate("[...document.querySelectorAll('.atlas-edge')].every(e=>e.scrollWidth<=e.clientWidth+2)"))
    pg.set_viewport_size({"width":390,"height":844}); pg.wait_for_timeout(300)
    # overflow mobile + desktop
    check("mobile overflow 0", pg.evaluate("document.documentElement.scrollWidth<=390"))
    pg.set_viewport_size({"width":1280,"height":800}); pg.wait_for_timeout(300)
    check("desktop overflow 0", pg.evaluate("document.documentElement.scrollWidth<=1280"))
    check("no page errors", not errors)
    if errors: print(errors)
    b.close()
print("FAILURES:", fails)
sys.exit(1 if fails else 0)
# (live-API mock scenario is exercised in CI notes; see README verification)
