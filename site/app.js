const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const PAGES=[["run","Run"],["pipeline","Pipeline"],["evidence","Evidence"],["ledger","Ledger"],["export","Export"]];
const AGENTS=[["Planner","PlanArtifact"],["Investigator","EvidenceArtifact"],["Implementer","DiffArtifact"],["Verifier","VerdictArtifact"],["Reporter","PackArtifact"]];
let state={running:false,verdict:"Pending",evidence:[],ledger:[],replay:0,pack:"",live:null};
function nav(el){el.innerHTML=PAGES.map(([id,l])=>`<button data-go="${id}" class="${id==="run"?"on":""}">${l}</button>`).join("")}
nav($("#nav"));nav($("#bottomNav"));
function go(id){$$(".page").forEach(p=>p.classList.toggle("active",p.dataset.page===id));$$("[data-go]").forEach(b=>b.classList.toggle("on",b.dataset.go===id));location.hash=id}
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go)});
function toast(t){const e=$("#toast");e.textContent=t;e.classList.remove("hidden");setTimeout(()=>e.classList.add("hidden"),2200)}
function rail(states){$("#rail").innerHTML=AGENTS.map(([n,t],i)=>`<div class="node ${states[i]||""}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg><b>${n}</b><span class="st">${states[i]||"queued"}</span><br><small>${t}</small></div>`).join("")}
rail([]);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function setVerdict(v,sub,conf,unc){state.verdict=v;$("#verdictTitle").textContent=v;$("#verdictSub").textContent=sub;$("#topPill").textContent=v.split(" ")[0];$("#confVal").textContent=conf;$("#uncVal").textContent=unc;$("#verdict").className="verdict "+(v.startsWith("Verified")?"ok":v.startsWith("Vetoed")?"bad":"")}
function addEvidence(kind,source,excerpt,agent,link){const ev={kind,source,excerpt,agent,link:link||""};state.evidence.push(ev);renderEvidence();return ev}
function evBtn(ev){const i=state.evidence.indexOf(ev);return `<button class="evlink" data-ev="${i}">${ev.source}</button>`}
function artifact(agent,type,title,body,evs,conf,unc,extra=""){const d=document.createElement("article");d.className="art";d.innerHTML=`<span class="type">${type} · ${agent}</span><h3>${title}</h3><p>${body}</p>${extra}<div>${evs.map(evBtn).join("")||'<span class="err">No evidence — claim blocked</span>'}</div><div class="meter"><i style="width:${conf}%"></i></div><small class="muted">confidence ${conf}% · uncertainty: ${unc}</small>`;$("#artifacts").appendChild(d);$("#pipeEmpty").classList.add("hidden");log(agent,type,title)}
function fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,"0")}
function log(agent,type,title){const prev=state.ledger.length?state.ledger[state.ledger.length-1].hash:"genesis";const t=new Date().toISOString();const hash=fnv(prev+"|"+t+"|"+agent+"|"+type+"|"+title);state.ledger.push({t,agent,type,title,prev,hash});renderLedger()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ev]");if(!b)return;const ev=state.evidence[+b.dataset.ev];$("#drawerTitle").textContent=ev.source;$("#drawerBody").textContent=ev.excerpt+"\n\nCited by: "+ev.agent;const l=$("#drawerLink");l.classList.toggle("hidden",!ev.link);if(ev.link)l.href=ev.link;$("#drawer").classList.remove("hidden")});
$("#drawerClose").onclick=()=>$("#drawer").classList.add("hidden");
$("#drawerCopy").onclick=()=>{navigator.clipboard.writeText($("#drawerBody").textContent);toast("Evidence copied")};
let evFilter="All";
function renderEvidence(){const kinds=["All","Files","Commands","Checks","Claims"];$("#evFilters").innerHTML=kinds.map(k=>`<button class="btn ghost" data-f="${k}">${k}</button>`).join("");
const list=state.evidence.filter(e=>evFilter==="All"||e.kind===evFilter);
$("#evList").innerHTML=list.map(e=>`<button class="evrow" data-ev="${state.evidence.indexOf(e)}"><b>${e.kind}</b> · ${e.agent}<br><code>${e.source}</code><br><span class="muted">${e.excerpt.slice(0,140)}</span></button>`).join("");
$("#evEmpty").classList.toggle("hidden",state.evidence.length>0)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(b){evFilter=b.dataset.f;renderEvidence()}});
renderEvidence();
function renderLedger(){$("#ledgerList").innerHTML=state.ledger.map((l,i)=>`<div class="ledrow" style="opacity:${i<state.replay||state.replay===0?1:.35}"><b>${l.agent}</b> · ${l.type}<br>${l.title}<br><code>${l.t} · ${l.prev} → #${l.hash}</code></div>`).join("")||'<p class="muted">No ledger entries yet.</p>'}
renderLedger();
$("#replayBack").onclick=()=>{state.replay=Math.max(1,(state.replay||state.ledger.length)-1);renderLedger()};
$("#replayFwd").onclick=()=>{state.replay=Math.min(state.ledger.length,(state.replay||0)+1);renderLedger()};
function download(name,text,type="text/plain"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
$("#ledgerDl").onclick=()=>download("patchcrew-ledger.json",JSON.stringify(state.ledger,null,2),"application/json");
$("#copyPack").onclick=()=>{navigator.clipboard.writeText(state.pack||$("#pack").textContent);toast("PR pack copied")};
$("#dlPack").onclick=()=>download("patchcrew-pr-pack.md",state.pack||$("#pack").textContent);
const DIFF1=`<pre class="diff"><span class="hunk">@@ src/csv.js:41 @@</span><span class="del">- const rows = text.split("\\n").slice(0,-1);</span><span class="add">+ const rows = text.split("\\n").filter(r=>r.length);</span></pre>`;
const DIFF2=`<pre class="diff"><span class="hunk">@@ src/csv.js:41 @@</span><span class="del">- const rows = text.split("\\n").slice(0,-1);</span><span class="add">+ const lines = text.split("\\n");</span><span class="add">+ if (lines.at(-1)==="") lines.pop();</span><span class="add">+ const rows = lines;</span></pre>`;
// Seeded-demo checks actually execute in the browser — evidence below is
// generated from these runs, never hard-coded pass/fail text.
const parseAttempt1=text=>text.split("\n").filter(r=>r.length);
const parseAttempt2=text=>{const lines=text.split("\n");if(lines.at(-1)==="")lines.pop();return lines};
function runCsvChecks(fn){
 const cases=[
  ["repro: no trailing newline","a\nb\nc",["a","b","c"]],
  ["trailing newline, no phantom row","a\nb\nc\n",["a","b","c"]],
  ["empty middle row preserved","a\n\nc",["a","","c"]]];
 return cases.map(([name,input,expected])=>{const got=fn(input);return{name,expected,got,pass:JSON.stringify(got)===JSON.stringify(expected)}});
}
const fmtChecks=rs=>rs.map(r=>`${r.pass?"PASS":"FAIL"} ${r.name}: got ${JSON.stringify(r.got)} expected ${JSON.stringify(r.expected)}`).join("\n");

async function runLivePipeline(live){
 const title=live.title;
 setVerdict("Pending — pipeline running",title,"—","live evidence being collected");
 const st=["running","","","",""];rail(st);await wait(500);
 $("#planCard").classList.remove("hidden");
 $("#criteria").innerHTML=["Reproduce the reported behaviour before proposing any patch","Cite exact files from the live repo tree","No fix or test claim without executed evidence"].map(c=>`<li>${c}</li>`).join("");
 let ev=addEvidence("Claims","issue:"+live.repo+"#"+live.number,"Live issue fetched from the GitHub public API: "+title,"Planner",live.html_url);
 artifact("Planner","PlanArtifact","Bounded plan from live issue",`Acceptance criteria proposed for “${title}”. Issue text treated as untrusted data.`,[ev],70,"criteria inferred from issue text only");
 st[0]="pass";st[1]="running";rail(st);
 // Investigator: real repo tree, keyword-scored candidate files.
 let candidates=[];
 try{
  const r=await fetch(`https://api.github.com/repos/${live.repo}/git/trees/HEAD?recursive=1`);
  if(!r.ok)throw new Error("tree fetch "+r.status);
  const j=await r.json();
  const words=[...new Set((title+" "+(live.body||"")).toLowerCase().match(/[a-z][a-z0-9_-]{3,}/g)||[])];
  candidates=(j.tree||[]).filter(n=>n.type==="blob").map(n=>({path:n.path,score:words.filter(w=>n.path.toLowerCase().includes(w)).length})).filter(n=>n.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
 }catch(e){/* candidates stays empty — reported honestly below */}
 await wait(500);
 if(candidates.length){
  const evs=candidates.map(c=>addEvidence("Files",c.path,"Candidate file from the live repo tree (keyword match against the issue). Contents not yet inspected.","Investigator",`https://github.com/${live.repo}/blob/HEAD/${c.path}`));
  artifact("Investigator","EvidenceArtifact",candidates.length+" candidate files cited from live tree","Paths are real and linked. No root-cause claim yet — file contents and a reproduction are still missing.",evs,55,"keyword match only; contents uninspected");
  st[1]="pass";
 }else{
  artifact("Investigator","EvidenceArtifact","No candidate files could be cited","Repo tree fetch failed, was truncated, or no path matched the issue keywords. Root-cause claim blocked.",[],20,"tree unavailable or no keyword match");
  st[1]="veto";
 }
 st[2]="running";rail(st);await wait(600);
 artifact("Implementer","DiffArtifact","No patch proposed in live mode","Deterministic mode has no model and no executed reproduction for this repo, so no diff is claimed. Inventing one would break the evidence gate.",[],15,"needs a reproduction + model or human patch");
 st[2]="veto";st[3]="running";rail(st);await wait(600);
 ev=addEvidence("Checks","check: evidence gate","FAIL no reproduction executed, no diff proposed, no test run — fix claim blocked by design.","Verifier",live.html_url);
 artifact("Verifier","VerdictArtifact","VETO — insufficient evidence to claim a fix","The gate held: a live issue alone is not evidence of a patch. Export is a triage pack, not a PR pack.",[ev],95,"none on the gate decision");
 st[3]="veto";setVerdict("Vetoed — evidence insufficient","Live triage complete. No fix claimed without executed evidence.","95%","patch still needs reproduction + implementation");
 await wait(600);st[4]="running";rail(st);
 state.pack=`# Triage pack — ${title}\n\nIssue: ${live.html_url||"(pasted text, no URL)"}\nRepo: ${live.repo}\n\n## Candidate files (live tree, keyword match)\n${candidates.length?candidates.map(c=>"- "+c.path).join("\n"):"- none cited (tree unavailable or no match)"}\n\n## Verdict\nVETOED by Verifier: no reproduction executed and no diff proposed in deterministic live mode, so no fix is claimed.\n\n## Next steps for a human\n1. Reproduce the issue.\n2. Inspect the candidate files above.\n3. Propose a bounded patch and run the repo's tests.\n\nPatchCrew never merges — human review required.`;
 $("#pack").textContent=state.pack;
 ev=addEvidence("Claims","export:triage-pack","Triage markdown generated with the veto included; labelled triage, not PR-ready.","Reporter");
 artifact("Reporter","PackArtifact","Triage pack ready (not a PR pack)","Includes candidate files and the veto. Nothing here claims the issue is fixed.",[ev],90,"human must reproduce and patch");
 st[4]="pass";rail(st);state.running=false;toast("Vetoed — triage pack ready");
}

async function runPipeline(){
 if(state.running)return;state.running=true;state.evidence=[];state.ledger=[];state.replay=0;$("#artifacts").innerHTML="";renderEvidence();renderLedger();go("pipeline");
 const live=state.live;if(live)return runLivePipeline(live);
 const title="CSV export drops the last row without trailing newline";
 setVerdict("Pending — pipeline running",title,"—","evidence being collected");
 const st=["running","","","",""];rail(st);await wait(700);
 $("#planCard").classList.remove("hidden");
 $("#criteria").innerHTML=["Last row survives with and without trailing newline","Empty final line does not create a phantom row","Empty middle row is preserved"].map(c=>`<li>${c}</li>`).join("");
 let ev=addEvidence("Claims","seeded-issue:acceptance-criteria","Seeded synthetic issue (labelled demo): last record silently disappears. Checks below execute in your browser.","Planner","");
 artifact("Planner","PlanArtifact","Bounded plan: 1 file, ≤120 lines",`Acceptance criteria locked for “${title}”. Bounds enforced before any code is proposed.`,[ev],88,"issue may omit edge cases");
 st[0]="pass";st[1]="running";rail(st);await wait(800);
 ev=addEvidence("Files","seeded:src/csv.js:41","const rows = text.split(\"\\n\").slice(0,-1); // drops final segment unconditionally","Investigator","");
 const buggy=text=>text.split("\n").slice(0,-1);
 const repro=buggy("a\nb\nc");
 const ev2=addEvidence("Commands","browser repro: buggy parser","input \"a\\nb\\nc\" → got "+JSON.stringify(repro)+" expected [\"a\",\"b\",\"c\"] — reproduced in this browser just now","Investigator");
 artifact("Investigator","EvidenceArtifact","Root cause cited, bug reproduced","The unconditional slice(0,-1) assumes a trailing newline. The repro above just executed here and returned "+repro.length+" of 3 rows.",[ev,ev2],92,"seeded synthetic file; only JS path inspected");
 st[1]="pass";st[2]="running";rail(st);await wait(800);
 ev=addEvidence("Files","src/csv.js:41-42","Attempt 1: filter empty lines.","Implementer");
 artifact("Implementer","DiffArtifact","Patch attempt 1/1 repair budget", "Filter empty rows after split.",[ev],64,"may drop legitimately empty rows",DIFF1);
 st[2]="pass";st[3]="running";rail(st);await wait(800);
 const checks1=runCsvChecks(parseAttempt1);
 ev=addEvidence("Checks","browser checks: attempt 1",fmtChecks(checks1),"Verifier");
 artifact("Verifier","VerdictArtifact","VETO — patch breaks empty-row case","Checks just executed in your browser: "+checks1.filter(r=>r.pass).length+"/"+checks1.length+" passed. Claim blocked; bounded repair loop opened (1/1).",[ev],95,"none on these checks");
 st[3]="veto";rail(st);setVerdict("Vetoed — repair loop open","Verifier rejected attempt 1. One bounded repair allowed.","95%","repair may still fail");
 await wait(1100);
 st[2]="running";st[3]="";rail(st);
 ev=addEvidence("Files","src/csv.js:41-44","Attempt 2: pop only a single trailing empty segment.","Implementer");
 artifact("Implementer","DiffArtifact","Repair patch (attempt 2)","Pop only the trailing empty segment; middle empty rows preserved.",[ev],86,"CRLF input not covered",DIFF2);
 st[2]="pass";st[3]="running";rail(st);await wait(800);
 const checks2=runCsvChecks(parseAttempt2);
 ev=addEvidence("Checks","browser checks: attempt 2",fmtChecks(checks2),"Verifier");
 artifact("Verifier","VerdictArtifact","Verified — all executed checks pass","Repro fixed and regression cases preserved: "+checks2.filter(r=>r.pass).length+"/"+checks2.length+" checks executed in your browser passed. No external test suite was run.",[ev],91,"CRLF and quoted-newline fields untested; no external suite");
 st[3]="pass";st[4]="running";rail(st);await wait(700);
 state.pack=`# PR pack — ${title}\n\nSeeded synthetic demo; checks below executed in the browser during this run.\n\n## Plan\nBounded: 1 file, ≤120 lines. Criteria: last row survives; no phantom row; empty middle row preserved.\n\n## Diff\nsrc/csv.js: pop only a single trailing empty segment instead of slice(0,-1).\n\n## Verification (executed this run)\nAttempt 1 — VETOED:\n${fmtChecks(checks1)}\n\nAttempt 2:\n${fmtChecks(checks2)}\n\nNo external test suite was run.\n\n## Uncertainty\nCRLF and quoted-newline fields untested. Confidence 91%.\n\nPatchCrew never merges — human review required.`;
 $("#pack").textContent=state.pack;
 ev=addEvidence("Claims","export:pr-pack","PR-ready markdown generated with veto history included.","Reporter");
 artifact("Reporter","PackArtifact","PR pack ready for human review","Includes the veto, not just the win — reviewers see what was rejected and why.",[ev],91,"human must still review diff");
 st[4]="pass";rail(st);setVerdict("Verified — ready for human review","All claims evidence-linked. Export the PR pack.","91%","CRLF untested");
 state.running=false;toast("Verified — PR pack ready");
}
$("#runBtn").onclick=()=>{const t=$("#issueText").value.trim();$("#injectWarn").classList.toggle("hidden",!/ignore (all|previous)|system prompt|you are now/i.test(t));
 if(!state.live&&t){state.live={title:t.split("\n")[0].slice(0,140),repo:"pasted-text",number:"—",body:t.slice(0,4000),html_url:""};setMode("Pasted text — no repo")}
 runPipeline()};
function setMode(t){$("#modeBadge").textContent=t;const top=$("#topMode");if(top)top.textContent=t}
$("#seedBtn").onclick=()=>{state.live=null;setMode("Seeded demo");toast("Seeded demo loaded");runPipeline()};
$("#fetchBtn").onclick=async()=>{const u=$("#issueUrl").value.trim();const m=u.match(/github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+)/);
 if(!m){$("#urlErr").textContent="Enter a public GitHub issue URL like github.com/owner/repo/issues/123";return}
 $("#urlErr").textContent="Fetching live issue…";
 try{const r=await fetch(`https://api.github.com/repos/${m[1]}/issues/${m[2]}`);if(!r.ok)throw new Error(r.status===403?"GitHub rate limit — try the seeded demo":"Issue not found ("+r.status+")");
 const j=await r.json();state.live={title:j.title,repo:m[1],number:m[2],body:(j.body||"").slice(0,4000),html_url:j.html_url};$("#issueText").value=j.title+"\n\n"+(j.body||"").slice(0,2000);setMode("Live — public API");$("#urlErr").textContent="Live issue loaded: "+j.title;toast("Live issue loaded")}
 catch(e){$("#urlErr").textContent=e.message}};
if(location.hash)go(location.hash.slice(1));
