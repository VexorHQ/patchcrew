"""Headless smoke: seeded run, live-triage with mocked GitHub API, XSS guard, overflow."""
import json, pathlib, sys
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
            route.fulfill(json={"title":"CSV parser drops last row without trailing newline","body":"The export drops the last row.\n- [ ] last row survives","html_url":"https://github.com/acme/csv/issues/7"})
        elif u.endswith("/repos/acme/csv"):
            route.fulfill(json={"default_branch":"main"})
        elif "/commits/main" in u:
            route.fulfill(json={"sha":"abcdef1234567890"})
        elif "/git/trees/" in u:
            route.fulfill(json={"tree":[{"type":"blob","path":"src/csv.js"},{"type":"blob","path":"README.md"}]})
        elif "/contents/src/csv.js" in u:
            route.fulfill(content_type="text/plain",body="export function parseCsv(text) {\n  const rows = text.split(\"\\n\").slice(0, -1);\n  return rows;\n}\n")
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
