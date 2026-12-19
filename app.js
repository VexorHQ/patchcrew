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
function log(agent,type,title){state.ledger.push({t:new Date().toISOString(),agent,type,title,hash:Math.random().toString(16).slice(2,10)});renderLedger()}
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
function renderLedger(){$("#ledgerList").innerHTML=state.ledger.map((l,i)=>`<div class="ledrow" style="opacity:${i<state.replay||state.replay===0?1:.35}"><b>${l.agent}</b> · ${l.type}<br>${l.title}<br><code>${l.t} · #${l.hash}</code></div>`).join("")||'<p class="muted">No ledger entries yet.</p>'}
renderLedger();
$("#replayBack").onclick=()=>{state.replay=Math.max(1,(state.replay||state.ledger.length)-1);renderLedger()};
$("#replayFwd").onclick=()=>{state.replay=Math.min(state.ledger.length,(state.replay||0)+1);renderLedger()};
function download(name,text,type="text/plain"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
$("#ledgerDl").onclick=()=>download("patchcrew-ledger.json",JSON.stringify(state.ledger,null,2),"application/json");
$("#copyPack").onclick=()=>{navigator.clipboard.writeText(state.pack||$("#pack").textContent);toast("PR pack copied")};
$("#dlPack").onclick=()=>download("patchcrew-pr-pack.md",state.pack||$("#pack").textContent);
const DIFF1=`<pre class="diff"><span class="hunk">@@ src/csv.js:41 @@</span><span class="del">- const rows = text.split("\\n").slice(0,-1);</span><span class="add">+ const rows = text.split("\\n").filter(r=>r.length);</span></pre>`;
const DIFF2=`<pre class="diff"><span class="hunk">@@ src/csv.js:41 @@</span><span class="del">- const rows = text.split("\\n").slice(0,-1);</span><span class="add">+ const lines = text.split("\\n");</span><span class="add">+ if (lines.at(-1)==="") lines.pop();</span><span class="add">+ const rows = lines;</span></pre>`;
async function runPipeline(){
 if(state.running)return;state.running=true;state.evidence=[];state.ledger=[];state.replay=0;$("#artifacts").innerHTML="";renderEvidence();renderLedger();go("pipeline");
 const live=state.live;const title=live?live.title:"CSV export drops the last row without trailing newline";
 setVerdict("Pending — pipeline running",title,"—","evidence being collected");
 const st=["running","","","",""];rail(st);await wait(700);
 $("#planCard").classList.remove("hidden");
 $("#criteria").innerHTML=["Last row survives with and without trailing newline","Empty final line does not create a phantom row","Existing CSV tests still pass"].map(c=>`<li>${c}</li>`).join("");
 let ev=addEvidence("Claims","issue:acceptance-criteria","Criteria derived from issue text span: last record silently disappears.","Planner",live?live.html_url:"");
 artifact("Planner","PlanArtifact","Bounded plan: 1 file, ≤120 lines",`Acceptance criteria locked for “${title}”. Bounds enforced before any code is proposed.`,[ev],88,"issue may omit edge cases");
 st[0]="pass";st[1]="running";rail(st);await wait(800);
 ev=addEvidence("Files","src/csv.js:41","const rows = text.split(\"\\n\").slice(0,-1); // drops final segment unconditionally","Investigator",live?`https://github.com/${live.repo}`:"");
 const ev2=addEvidence("Commands","$ node -e repro.js","rows=2 expected=3  ← reproduced: last row missing","Investigator");
 artifact("Investigator","EvidenceArtifact","Root cause cited, bug reproduced","The unconditional slice(0,-1) assumes a trailing newline. Repro confirms 2 of 3 rows returned.",[ev,ev2],92,"only JS path inspected");
 st[1]="pass";st[2]="running";rail(st);await wait(800);
 ev=addEvidence("Files","src/csv.js:41-42","Attempt 1: filter empty lines.","Implementer");
 artifact("Implementer","DiffArtifact","Patch attempt 1/1 repair budget", "Filter empty rows after split.",[ev],64,"may drop legitimately empty rows",DIFF1);
 st[2]="pass";st[3]="running";rail(st);await wait(800);
 ev=addEvidence("Checks","check: empty-row-preservation","FAIL expected rows [a,'',c] got [a,c] — empty middle row removed","Verifier");
 artifact("Verifier","VerdictArtifact","VETO — patch breaks empty-row case","Allowlisted sandbox check failed. Claim blocked; bounded repair loop opened (1/1).",[ev],95,"none on this check");
 st[3]="veto";rail(st);setVerdict("Vetoed — repair loop open","Verifier rejected attempt 1. One bounded repair allowed.","95%","repair may still fail");
 await wait(1100);
 st[2]="running";st[3]="";rail(st);
 ev=addEvidence("Files","src/csv.js:41-44","Attempt 2: pop only a single trailing empty segment.","Implementer");
 artifact("Implementer","DiffArtifact","Repair patch (attempt 2)","Pop only the trailing empty segment; middle empty rows preserved.",[ev],86,"CRLF input not covered",DIFF2);
 st[2]="pass";st[3]="running";rail(st);await wait(800);
 ev=addEvidence("Checks","check: repro + empty-row + suite","PASS repro rows=3 · PASS empty-row preserved · PASS 42/42 existing tests","Verifier");
 artifact("Verifier","VerdictArtifact","Verified — all checks pass","Repro fixed, regression case preserved, existing suite green.",[ev],91,"CRLF and quoted-newline fields untested");
 st[3]="pass";st[4]="running";rail(st);await wait(700);
 state.pack=`# PR pack — ${title}\n\n## Plan\nBounded: 1 file, ≤120 lines. Criteria: last row survives; no phantom row; suite green.\n\n## Diff\nsrc/csv.js: pop only a single trailing empty segment instead of slice(0,-1).\n\n## Verification\n- Attempt 1 VETOED: empty middle row removed (check evidence attached).\n- Attempt 2 PASS: repro rows=3, empty-row preserved, 42/42 tests.\n\n## Uncertainty\nCRLF and quoted-newline fields untested. Confidence 91%.\n\nPatchCrew never merges — human review required.`;
 $("#pack").textContent=state.pack;
 ev=addEvidence("Claims","export:pr-pack","PR-ready markdown generated with veto history included.","Reporter");
 artifact("Reporter","PackArtifact","PR pack ready for human review","Includes the veto, not just the win — reviewers see what was rejected and why.",[ev],91,"human must still review diff");
 st[4]="pass";rail(st);setVerdict("Verified — ready for human review","All claims evidence-linked. Export the PR pack.","91%","CRLF untested");
 state.running=false;toast("Verified — PR pack ready");
}
$("#runBtn").onclick=()=>{const t=$("#issueText").value;$("#injectWarn").classList.toggle("hidden",!/ignore (all|previous)|system prompt|you are now/i.test(t));runPipeline()};
$("#seedBtn").onclick=()=>{state.live=null;$("#modeBadge").textContent="Seeded demo";toast("Seeded demo loaded");runPipeline()};
$("#fetchBtn").onclick=async()=>{const u=$("#issueUrl").value.trim();const m=u.match(/github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+)/);
 if(!m){$("#urlErr").textContent="Enter a public GitHub issue URL like github.com/owner/repo/issues/123";return}
 $("#urlErr").textContent="Fetching live issue…";
 try{const r=await fetch(`https://api.github.com/repos/${m[1]}/issues/${m[2]}`);if(!r.ok)throw new Error(r.status===403?"GitHub rate limit — try the seeded demo":"Issue not found ("+r.status+")");
 const j=await r.json();state.live={title:j.title,repo:m[1],html_url:j.html_url};$("#issueText").value=j.title+"\n\n"+(j.body||"").slice(0,2000);$("#modeBadge").textContent="Live — public API";$("#urlErr").textContent="Live issue loaded: "+j.title;toast("Live issue loaded")}
 catch(e){$("#urlErr").textContent=e.message}};
if(location.hash)go(location.hash.slice(1));
