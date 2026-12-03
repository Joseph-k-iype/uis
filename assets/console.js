// ../../../../../../../../../../private/tmp/stratum-build/console.ts
var pages = { overview: ["Workspace overview", "index.html", "layout-dashboard"], documents: ["Documents", "documents.html", "folders"], connectors: ["Connectors", "connectors.html", "plug"], pipelines: ["Pipeline studio", "pipeline-studio.html", "git-branch"], review: ["Review queue", "review-queue.html", "inbox"], graph: ["Knowledge graph", "knowledge-graph.html", "share-3"], evaluations: ["Evaluations", "evaluations.html", "chart-dots"], products: ["Knowledge products", "knowledge-products.html", "package"], members: ["Members", "members.html", "users"], onboarding: ["Create workspace", "create-workspace.html", "plus"] };
var stages = ["Source", "Parse", "Chunk", "Embed", "Extract", "Review"];
var stageIcons = ["folder", "text-recognition", "stack-2", "vector-bezier", "share-3", "list-check"];
var providers = [["Google Cloud Storage", "google-cloud.svg", "Import objects from a bucket and prefix."], ["Microsoft SharePoint", "sharepoint.svg", "Capture documents from a site's library."], ["Amazon S3", "amazon-s3.svg", "Sync objects from an S3 source."]];
var uid = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);
var escape = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[name] || glyphs["circle-dot"]}</svg>`;
var mark = `<svg viewBox="0 0 34 34" aria-hidden="true" fill="currentColor"><path d="m17 1 16 8-16 8L1 9zM1 14l5-2.5L17 17l11-5.5 5 2.5-16 8zM1 20l5-2.5L17 23l11-5.5 5 2.5-16 8zM1 26l5-2.5L17 29l11-5.5 5 2.5-16 8z"/></svg>`;
var initials = (n) => String(n).split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
var config = () => ({ parser: "Layout", ocr: true, strategy: "hybrid", target: 1800, max: 2600, overlap: 0, model: "Local sample", dims: 384, graph: true, method: "Structured", quote: true, source: "all", pageBounds: false });
var docNames = ["Research handbook", "Product architecture", "Security controls", "Field observations", "Operating model", "Source catalog", "Quality criteria", "Release notes"];
var passages = ["Every knowledge product retains the source version and evidence spans used to build it.", "The research workspace owns the document collection and records each revision.", "A release requires an approved review decision and a passing evaluation report."];
function workspace(name, sample = false) {
  const members = [{ id: "alex", name: "Alex Morgan", role: "Owner" }, ...sample ? [{ id: "jules", name: "Jules Park", role: "Editor" }, { id: "mia", name: "Mia Chen", role: "Reviewer" }] : []];
  const docs = sample ? Array.from({ length: 128 }, (_, i) => ({ id: "d" + i, name: `${docNames[i % 8]}${i > 7 ? " · " + (Math.floor(i / 8) + 1) : ""}.${["pdf", "md", "txt"][Math.floor(i / 3) % 3]}`, owner: members[i % 3].id, source: providers[i % 3][0], text: passages[i % 3], sample: true, day: (i * i + Math.floor(i / 9)) % 14 })) : [];
  const pipelines = sample ? ["Research ingestion", "Policy intelligence", "Product documentation", "Archive indexing"].map((name2, i) => ({ id: "p" + i, day: [1, 5, 9, 12][i], name: name2, cfg: {...config(),source:members[i%members.length].id}, status: ["In review", "Ready", "Published", "Draft"][i], time: ["12 min ago", "48 min ago", "2 hrs ago", "Yesterday"][i], docIds: docs.filter(d=>d.owner===members[i%members.length].id).map((d) => d.id) })) : [];
  const reviews = sample ? ["Verify entity match", "Confirm source span", "Review assertion"].map((title, i) => ({ id: "r" + i, day: [0, 2, 7][i], title, pid: "p0", doc: docs[i * 3].id, quote: docs[i * 3].text, status: "Pending" })) : [];
  if (sample)
    reviews.push({ id: "accepted-p1", title: "Verify source evidence", pid: "p1", doc: "d1", quote: docs[1].text, status: "Approved" });
  return { id: uid(), name, sample, members, docs, pipelines, reviews, connectors: sample ? providers.map((p, i) => ({ name: p[0], path: ["atlas-research/library", "Research / Documents", "atlas-archive"][i], owner: "alex" })) : [], products: sample ? [{ id: uid(), name: "Product documentation", pid: "p2", version: 1, day: 6, type: "Knowledge graph", date: "Sample release", count: 32 }] : [], rules: [{ id: "evidence", name: "Source coverage", metric: "Source coverage", min: 100 }], reports: {}, events: [] };
}
var storageKey = "stratum-console-v1";
var db;
var storedSnapshot=null;
try {
  storedSnapshot=localStorage.getItem(storageKey);
  db = JSON.parse(storedSnapshot || "null");
} catch {}
if (!db?.spaces?.length) {
  const first = workspace("Atlas Research", true);
  db = { current: first.id, spaces: [first] };
}
var w = scopedWorkspace(db.spaces.find(v=>v.id===db.current)||db.spaces[0]);
function save() {
  provisionHomes(w);
  try {
    if(localStorage.getItem(storageKey)!==storedSnapshot){
      location.reload();
      return false;
    }
    const nextSnapshot=JSON.stringify(db);
    if(storedSnapshot!==nextSnapshot)localStorage.setItem(storageKey,nextSnapshot);
    storedSnapshot=nextSnapshot;
    return true;
  } catch {
    notify("This browser could not save the workspace.");
    return false;
  }
}
var page = document.body.dataset.page || "overview";
window.addEventListener("storage",event=>{
  if(event.key===storageKey&&event.newValue!==storedSnapshot)location.reload();
});
var href = (p, q = "") => pages[p][1] + q;
var act = (text, action, ico = "", style = "btn-secondary") => `<button class="btn ${style}" data-act="${action}" data-od-id="${action.split(":")[0]}-button">${ico ? icon(ico) : ""}${escape(text)}</button>`;
var link = (text, p, ico = "arrow-right", style = "btn-secondary", q = "") => `<a class="btn ${style}" href="${href(p, q)}">${escape(text)}${icon(ico)}</a>`;
var pending = () => w.reviews.filter((r) => r.status === "Pending");
var badge = (s) => `<span class="badge ${["Published", "Ready", "Approved", "Passed", "Connected", "Complete"].includes(s) ? "good" : ["In review", "Pending", "Needs changes", "Failed", "Running"].includes(s) ? "warm" : ""}">${escape(s)}</span>`;
var avatars = () => `<span class="avatarset" aria-hidden="true">${w.members.slice(0, 3).map((m) => `<span class="avatar">${escape(initials(m.name))}</span>`).join("")}</span>`;
var head = (title, desc, actions = "") => `<header class="pagehead" data-od-id="page-header"><div><h1 data-od-id="page-title">${escape(title)}</h1><p>${escape(desc)}</p></div><div class="row">${actions}</div></header>`;
var sh = (title, right = "") => `<div class="sectionhead"><h2>${title}</h2>${right}</div>`;
var view = (p, t = "View all") => `<a class="textbtn" href="${href(p)}">${t}${icon("arrow-up-right")}</a>`;
var panel = (title, action, body) => `<section class="panel"><div class="panel-head"><h2>${title}</h2>${action}</div>${body}</section>`;
var empty = (t) => `<p class="empty">${escape(t)}</p>`;
var nav = (id, label) => `<a href="${href(id)}" class="navlink ${page === id ? "active" : ""}" ${page === id ? 'aria-current="page"' : ""} data-od-id="nav-${id}">${icon(pages[id][2])}${label || pages[id][0]}${id === "review" && pending().length ? `<span class="count">${pending().length}</span>` : ""}</a>`;
function shell() {
  document.body.classList.add("atelier");
  const setup = page === "onboarding";
  document.body.classList.toggle("spatial", setup);
  const frame = setup ? '<main id="main" tabindex="-1"></main>' : compactShell();
  document.getElementById("app").innerHTML = frame + `<dialog id="modal"><div class="modalhead"><h2 id="dialog-title"></h2><button class="iconbtn" data-act="close" aria-label="Close dialog">${icon("x")}</button></div><div class="modalbody" id="dialog-body"></div></dialog><div id="toast" class="toast" role="status"></div>`;
}
function notify(t) {
  const e = document.getElementById("toast");
  if (!e)
    return;
  e.textContent = t;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => e.textContent = "", 2700);
}
function dialog(title, body) {
  const d = document.getElementById("modal");
  d.setAttribute("aria-labelledby", "dialog-title");
  document.getElementById("dialog-title").textContent = title;
  document.getElementById("dialog-body").innerHTML = body;
  if (!d.open)
    d.showModal();
  setTimeout(() => d.querySelector("input:not([type=checkbox])")?.focus(), 10);
}
var close = () => document.getElementById("modal").close();
function spark(v, i) {
  const records = [w.docs, w.pipelines, pending(), w.products][i];
  const bins = Array.from({ length: 14 }, (_, k) => records.filter((r) => (r.day ?? 0) >= 13 - k).length);
  const max = Math.max(1, ...bins), points = bins.map((n, j) => `${(j * 90 / 13).toFixed(1)},${(40 - n / max * 30).toFixed(1)}`).join(" ");
  const bars = bins.map((n, j) => `<rect x="${j * 6.5}" y="${40 - n / max * 32}" width="3.8" height="${n / max * 32}" rx="1" opacity="${0.36 + j * 0.045}"/>`).join("");
  return `<svg class="spark" viewBox="0 0 94 44" role="img" aria-label="Cumulative record count across the sample period" preserveAspectRatio="none" fill="currentColor"><title>Record accumulation · 14-day preview</title>${i % 2 === 0 ? bars : `<polygon points="0,42 ${points} 90,42" opacity=".11"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.7"/>`}</svg>`;
}
function recentRow(p, i) {
  return `<a class="p-row" href="${href("pipelines", "?id=" + p.id)}" data-od-id="pipeline-${p.id}"><span class="picon tone${i % 3}">${icon(["git-branch", "schema", "stack-2"][i % 3])}</span><div class="grow"><strong>${escape(p.name)}</strong><small>${p.docIds.length} documents · ${escape(p.time)}</small></div>${badge(p.status)}${icon("chevron-right", "trail")}</a>`;
}
function hero() {
  const setup = page === "onboarding";
  return `<section class="hero" data-od-id="studio-field"><img class="field" width="1200" height="290" src="assets/copper-field.svg" alt=""><canvas class="field" id="veil" aria-hidden="true"></canvas><div><div class="eyebrow"><i class="dot"></i>${setup ? "Workspace setup" : "Pipeline studio"}</div><h2>${setup ? "A space for your team." : "From source to knowledge."}</h2><p>${setup ? "Personal folders, shared pipelines, and reviewed releases." : "Build and orchestrate your document pipelines."}</p><div class="heroactions">${setup ? '<span class="meta">Workspace / Members / Sources</span>' : page === "pipelines" ? '<span class="meta">Capture / Configure / Review</span>' : link("Open studio", "pipelines", "arrow-up-right") + '<span class="meta">06 stages</span>'}</div></div><div class="hero-tools"><span class="fieldmeta">${icon("activity")}Vector field</span><button class="iconbtn" data-act="motion" aria-label="Pause field animation">${icon("player-pause")}</button></div></section>`;
}
function sourceTile(p) {
  const c = w.connectors.find((c2) => c2.name === p[0]);
  return `<a class="tile source-tile" href="${href("connectors", "?source=" + encodeURIComponent(p[0]))}"><img src="assets/${p[1]}" width="29" height="29" alt=""><span><strong>${p[0]}</strong><small>${c ? "Connected · " + w.docs.filter((d) => d.source === p[0]).length + " documents" : "Configure source"}</small></span>${icon("arrow-up-right")}</a>`;
}
function overview(){ return workspaceMap(); }
var param = new URLSearchParams(location.search);
var activePid = param.get("id") || w.pipelines[0]?.id;
var stage = 0;
const requestedSpace = param.get("owner");
for (const pipe of w.pipelines) {
  if(!dirById(pipe.cfg.source))pipe.cfg.source=actorID();
}
const directPipe=page==="pipelines"&&param.get("id")?w.pipelines.find(p=>p.id===param.get("id")):null;
const requestedOwner=directPipe?.cfg.source||requestedSpace||w.activeSpace;
w.activeSpace=access(requestedOwner)?requestedOwner:actorID();
if(param.get("tab")==="imports")directoryTab="imports";
var folder = w.activeSpace;
var docQuery = "";
var flowFilter = "Pending";
var reviewID = param.get("id");
var onStep = 0;
var onDraft = { name: "", email: "", role: "Editor" };
var graphPick = 0;
var activeReportPid = param.get("pipeline") || w.pipelines.find((p) => p.status === "Ready")?.id || w.pipelines[0]?.id;
var processTimer = null;
var runStep = -1;
var getPipe = () => w.pipelines.find((p) => p.id === activePid && p.cfg.source===w.activeSpace) || w.pipelines.find(p=>p.cfg.source===w.activeSpace);
var field = (name, label, value, type = "text", extra = "") => `<label class="field-label">${escape(label)}<input name="${name}" type="${type}" value="${escape(value)}" ${extra}></label>`;
var options = (values, current) => values.map((v) => {
  const [value, label] = Array.isArray(v) ? v : [v, v];
  return `<option value="${escape(value)}" ${String(value) === String(current) ? "selected" : ""}>${escape(label)}</option>`;
}).join("");
var select = (name, label, values, current) => `<label class="field-label">${escape(label)}<select name="${name}">${options(values, current)}</select></label>`;
var tick = (name, label, checked) => `<label class="check"><input type="checkbox" name="${name}" ${checked ? "checked" : ""}>${escape(label)}</label>`;
var submit = (label, ico = "check") => `<button type="submit" class="btn btn-primary">${escape(label)} ${icon(ico)}</button>`;
var formfoot = (t) => `<p class="form-error" role="alert"></p><div class="actions">${submit(t)}</div>`;
var memberName=id=>w.members.find(m=>m.id===id)?.name||dirById(id)?.name||"Unknown member";
function onboard(){ return spatialOnboard(); }
function members() {
  return collectionIntro("Workspace members", "Manage workspace roles and browse accessible home directories.", act("Invite member", "invite", "user-plus", "btn-primary")) + panel(`Team members <span class="chipnum">${w.members.length}</span>`, "", `<div class="tablewrap"><table><thead><tr><th>Member</th><th>Role</th><th>Documents</th><th>Home directory</th></tr></thead><tbody>${w.members.map((m) => `<tr><td><div class="row"><span class="avatar">${escape(initials(m.name))}</span><strong>${escape(m.name)}</strong></div></td><td>${m.role === "Owner" ? "Owner" : `<button class="textbtn" data-act="role:${m.id}">${escape(m.role)}${icon("chevron-down")}</button>`}</td><td>${w.docs.filter((d) => d.owner === m.id).length}</td><td>${access(m.id)?link(dirPath(m.id),"documents","folder-open","btn-secondary","?owner="+m.id):badge("Private")}</td></tr>`).join("")}</tbody></table></div>`);
}
var docLimit = 15;
var lastDecisionPid = null;

function connectorPage() {
  return collectionIntro("Source connectors", "Choose a provider, preview its objects, and import into a writable workspace directory.") + `<div class="card-grid catalog">${providers.map((p, i) => {
    const c = w.connectors.find((c2) => c2.name === p[0]);
    return `<article class="tile" data-od-id="connector-${i}"><div class="row between"><img src="assets/${p[1]}" width="36" height="36" alt="">${badge(c ? "Connected" : "Available")}</div><h2>${p[0]}</h2><p>${p[2]}</p>${c ? `<small class="mono">${escape(c.path)}</small>` : ""}<div class="row wrap">${act(c ? "Configure" : "Connect", "connector:" + i, "adjustments-horizontal")}${fsButton("Import files","import:"+i,"download")}${c&&writable(c.owner)?act("Sync sample","sync:"+i,"refresh"):""}</div></article>`;
  }).join("")}</div><div class="stagehint">${icon("lock")}Connector previews use local sample records. Credentials and cloud permissions are never requested.</div>`;
}
function pipePicker(current, action = "pipe-select") {
  return `<select id="${action}" aria-label="Select pipeline">${options((action==="pipe-select"?w.pipelines.filter(p=>p.cfg.source===w.activeSpace):w.pipelines).map((p) => [p.id, p.name]), current)}</select>`;
}
function stageBody(p) {
  const c = p.cfg;
  const guide = ["This run captures files in the selected directory. Source identity stays attached to each downstream artifact.", "Choose the document representation and whether to include OCR.", "Control how canonical blocks become source-preserving chunks.", "Select a vector representation for your chunks.", "Optionally extract entities and assertions from original evidence-linked chunks.", "Run a local preview, inspect the candidates, and approve them before publishing."][stage];
  const form = [
    select("source", "Source directory", [[w.activeSpace,dirPath(w.activeSpace)]], w.activeSpace),
    select("parser", "Parsing profile", ["Layout", "Text"], c.parser) + tick("ocr", "Use local OCR for scanned pages", c.ocr),
    select("strategy", "Chunking strategy", ["hybrid", "recursive", "structural", "by_page", "by_title", "sentence_window", "parent_child", "table", "fixed_character", "sliding_window"], c.strategy) + `<div class="formgrid">${field("target", "Target characters", c.target, "number", 'min="1" max="100000" required')}${field("max", "Maximum characters", c.max, "number", 'min="2" max="200000" required')}${field("overlap", "Overlap characters", c.overlap, "number", 'min="0" required')}</div>` + tick("pageBounds", "Respect page boundaries", c.pageBounds),
    select("model", "Embedding profile", ["Local sample", "Hosted provider preview"], c.model) + select("dims", "Vector dimensions", [384, 768, 1536], c.dims) + `<p class="stagehint">${icon("lock")}This run previews the vector profile without calling a provider.</p>`,
    tick("graph", "Build a knowledge graph", c.graph) + select("method", "Extraction approach", ["Structured", "Ontology-guided", "Entity and assertion"], c.method) + tick("quote", "Retain grounding passages", c.quote) + `<p class="stagehint">${icon("git-branch")}Extraction reads source chunks alongside the embedding stage.</p>`,
    `<div class="record"><span>Source folder</span><strong>${c.source === "all" ? "All workspace folders" : escape(memberName(c.source))}</strong></div><div class="record"><span>Parse and chunk</span><strong>${escape(c.parser)} · ${escape(c.strategy)}</strong></div><div class="record"><span>Output</span><strong>${c.dims}D vectors${c.graph ? " + graph" : ""}</strong></div><div class="record"><span>Publication gate</span>${badge("Human review")}</div>`
  ][stage];
  return `<form class="formpanel" id="stageform"><div class="micro muted">Stage 0${stage + 1} / 06</div><h2 style="margin-top:10px">${["Source capture", "Document parsing", "Chunk configuration", "Vector representation", "Knowledge extraction", "Run and review"][stage]}</h2><p>${guide}</p>${form}${stage > 0 && stage < 5 ? tick("checkpoint", "Pause for human review after this stage", (c.checkpoints || []).includes(stage)) : ""}<p class="form-error" role="alert"></p><div class="actions">${stage ? act("Back", "stage:" + (stage - 1), "arrow-left") : ""}${submit(stage === 5 ? "Run preview" : "Save & continue", stage === 5 ? "player-play" : "arrow-right")}</div></form>`;
}
function pipelines(){
 const p=getPipe();
 const heading=head("Pipeline studio", "Configure how your documents become traceable knowledge.",directoryOptions(2).length?act(p?"New pipeline":"Create pipeline","newpipe","plus","btn-primary"):"");
 if(!p)return heading+`<div class="processing-bench"><section class="formpanel"><h2>Your first pipeline</h2><p>Start with a member’s source folder. Set the parser, chunk boundaries and release checks in the next steps.</p></section>${materialPanel("folio","Source capture","No pipeline yet",memberName(w.activeSpace)+"’s personal space")}</div>`;
 const stepper=`<nav class="flow" aria-label="Pipeline stages">${stages.map((label,i)=>`<button class="node ${stage===i?"active":""}" data-act="stage:${i}" aria-current="${stage===i?"step":"false"}"><small>0${i+1}</small>${label}</button>`).join("")}</nav>`;
 const runBar=p.status==="Running"?`<div class="panel runbar" role="status"><strong>Running local preview</strong><div class="progress"><b style="transform:scaleX(${(runStep+1)/6})"></b></div><span class="stage-status">${escape(stages[runStep]||"Preparing")} stage</span></div>`:"";
 return heading+`<div class="toolbar"><div class="row">${pipePicker(p.id)}${badge(p.status)}</div>${act("Run preview","run","player-play")}</div>${stepper}${p.status==="Checkpoint"?checkpointPanel(p):""}${runBar}<div class="processing-bench">${stageBody(p)}${stagePanel(p)}</div>${studioEvidence(p)}${p.status==="In review"?`<div class="record"><span>Preview candidates are ready for a decision.</span>${link("Review candidates","review","arrow-right","btn-secondary","?pipeline="+p.id)}</div>`:""}`;
}
function reviewPage() {
  const decisionPipe = w.pipelines.find((p) => p.id === (lastDecisionPid || param.get("pipeline")) && p.status === "Ready");
  const items = w.reviews.filter((r2) => r2.status === flowFilter && (!param.get("pipeline") || r2.pid === param.get("pipeline")));
  const r = items.find((r2) => r2.id === reviewID) || items[0];
  const d = r && w.docs.find((d2) => d2.id === r.doc);
  return head("Review queue", "Compare each candidate with its source evidence before making a decision.") + w.pipelines.filter((p) => p.status === "Checkpoint").map(checkpointPanel).join("") + `<div class="tabs">${["Pending", "Approved", "Needs changes"].map((s) => `<button data-act="review-filter:${s}" class="${flowFilter === s ? "selected" : ""}">${s} · ${w.reviews.filter((r2) => r2.status === s && (!param.get("pipeline") || r2.pid === param.get("pipeline"))).length}</button>`).join("")}</div>${r ? `<div class="review-workbench"><div class="review-index">${reviewShelf(r,items)}<div class="panel">${items.map((it) => `<button class="p-row" data-act="review-pick:${it.id}" aria-pressed="${it.id===r.id}"><div class="grow"><strong>${escape(it.title)}</strong><small>${escape(w.pipelines.find((p) => p.id === it.pid)?.name)}</small></div>${icon("chevron-right", "trail")}</button>`).join("")}</div></div><section class="formpanel"><div class="row between"><span class="eyebrow">Candidate review</span>${badge(r.status)}</div><h2 style="margin:14px 0">${escape(r.title)}</h2><div class="record"><span>Pipeline</span><strong>${escape(w.pipelines.find((p) => p.id === r.pid)?.name)}</strong></div><h3 style="margin-top:19px">Source evidence</h3><blockquote class="quote">${escape(d?.text || "No source excerpt captured.")}<small>${escape(d?.name)} · ${d?.sample ? "Sample passage" : "Local excerpt"}</small></blockquote>${field("candidate", "Candidate passage", r.quote, "text", 'id="candidate-input" ' + (r.status !== "Pending" ? "readonly" : ""))}${r.note ? `<div class="stagehint">${escape(r.note)}</div>` : ""}<div class="actions">${r.status === "Pending" ? act("Request changes", "reject:" + r.id, "git-pull-request") + act("Approve candidate", "approve:" + r.id, "check", "btn-primary") : link("View evaluations", "evaluations", "arrow-right", "btn-secondary", "?pipeline=" + r.pid)}</div></section></div>` : decisionPipe ? `<section class="formpanel" style="margin-top:20px"><h2>All candidates approved</h2><p>${escape(decisionPipe.name)} is ready for evaluation.</p>${link("Evaluate pipeline", "evaluations", "arrow-right", "btn-primary", "?pipeline=" + decisionPipe.id)}</section>` : empty("No candidates in this view.")}`;
}
function measure(p, metric) {
  const docs = p.docIds.map((id) => w.docs.find((d) => d.id === id)).filter(Boolean), reviews = w.reviews.filter((r) => r.pid === p.id);
  if (metric === "Source coverage")
    return docs.length ? Math.round(docs.filter((d) => d.text?.trim()).length / docs.length * 100) : 0;
  if (metric === "Review completion")
    return reviews.length ? Math.round(reviews.filter((r) => r.status === "Approved").length / reviews.length * 100) : 0;
  return p.cfg.target <= p.cfg.max && p.cfg.overlap < p.cfg.max ? 100 : 0;
}
function evaluationPage() {
  const p = w.pipelines.find((p2) => p2.id === activeReportPid) || w.pipelines[0], report = p && w.reports[p.id];
  return `<div class="studio-spread">` + head("Evaluations", "Set workspace quality rules and evaluate a pipeline snapshot.", act("Add rule", "newrule", "plus", "btn-primary")) + evaluationChart(p,report) + `</div><div class="toolbar">${p ? pipePicker(p.id, "eval-select") : ""}${p ? act("Run evaluation", "evalrun:" + p.id, "player-play") : ""}</div>${panel("Evaluation rules", `<span class="micro muted">${w.rules.length} rules</span>`, `<div class="tablewrap"><table><thead><tr><th>Rule</th><th>Metric</th><th>Minimum</th><th>Observed</th><th>Result</th></tr></thead><tbody>${w.rules.map((r) => {
    const result = report?.rows.find((row) => row.id === r.id);
    return `<tr><td><strong>${escape(r.name)}</strong></td><td>${escape(r.metric)}</td><td>≥ ${r.min}%</td><td>${result ? result.value + "%" : "—"}</td><td>${badge(result ? result.pass ? "Passed" : "Failed" : "Not run")}</td></tr>`;
  }).join("")}</tbody></table></div>`)}${report ? `<div class="formpanel" style="margin-top:18px"><div class="row between"><h2>Snapshot report</h2>${badge(report.pass ? "Passed" : "Failed")}</div><p>${escape(p.name)} · ${escape(report.date)}</p><div class="actions">${link("Inspect product", "products", "arrow-right", "btn-primary", "?pipeline=" + p.id)}</div></div>` : ""}`;
}
function graphPage() {
  const candidates = w.reviews.filter((r2) => r2.status === "Approved" && w.pipelines.find((p2) => p2.id === r2.pid)?.cfg.graph);
  const p = w.pipelines.find((p2) => p2.id === "p2" && p2.status === "Published");
  const records = candidates.map((r2) => ({ name: w.pipelines.find((p2) => p2.id === r2.pid)?.name || "Pipeline", doc: w.docs.find((d) => d.id === r2.doc), quote: r2.quote }));
  if (p)
    records.push(...p.docIds.slice(0, 3).map((id) => ({ name: p.name, doc: w.docs.find((d) => d.id === id), quote: w.docs.find((d) => d.id === id)?.text })));
  const r = records[graphPick] || records[0];
  if (!r)
    return head("Knowledge graph", "Explore approved links between sources, chunks, and product candidates.") + panel("Approved evidence", "", empty("Approve a graph-enabled candidate to inspect its evidence graph.") + `<div class="panelbody">${link("Open review queue", "review")}</div>`);
  const points = [[135, 65], [365, 65], [250, 165], [115, 270], [385, 270]];
  const labels = ["Source file", "Personal space", "Evidence chunk", "Assertion", "Knowledge product"];
  const edges = [[0, 2], [1, 0], [2, 3], [2, 4], [3, 4]];
  return head("Knowledge graph", "Inspect the provenance of an approved assertion.") + `<div class="toolbar"><select aria-label="Evidence record" id="graph-select">${options(records.map((v, i) => [i, v.doc?.name || "Record"]), graphPick)}</select></div><div class="split graph-layout"><div class="panel"><div class="panel-head"><h2>Evidence graph</h2>${badge("Approved")}</div><div class="graphbox"><svg viewBox="0 0 500 335" aria-label="Provenance graph"><defs><radialGradient id="node-silver" cx=".29" cy=".21" r=".89"><stop stop-color="white"/><stop offset=".36" stop-color="var(--border)"/><stop offset=".82" stop-color="var(--muted)"/><stop offset="1" stop-color="var(--fg-2)"/></radialGradient><radialGradient id="node-red" cx=".27" cy=".21" r=".9"><stop stop-color="rgb(255 183 157)"/><stop offset=".38" stop-color="rgb(220 66 44)"/><stop offset="1" stop-color="rgb(100 20 16)"/></radialGradient></defs>${edges.map(([a, b]) => `<line class="edge" x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" stroke="var(--border)" stroke-width="2"/>`).join("")}${points.map(([x, y], i) => `<g tabindex="0" role="button" aria-pressed="false" data-act="graphnode:${i}" aria-label="${labels[i]}"><circle cx="${x}" cy="${y}" r="${i === 2 ? 27 : 19}" fill="${i === 2 ? "url(#node-red)" : "url(#node-silver)"}" stroke="var(--border)"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--fg)"/><text text-anchor="middle" x="${x}" y="${y + 40}">${labels[i]}</text></g>`).join("")}</svg></div></div><div class="formpanel" id="graph-inspector"><span class="eyebrow">Evidence inspector</span><h2 style="margin-top:12px">${escape(r.doc?.name)}</h2><p class="quote">${escape(r.quote)}</p><small>${escape(r.name)}</small></div></div>`;
}
function ready(p) {
  const reviews = w.reviews.filter((r) => r.pid === p.id);
  return reviews.length > 0 && reviews.every((r) => r.status === "Approved") && w.reports[p.id]?.pass && p.status !== "Draft" && p.status !== "Running";
}
var shelfTab = "published";
function productsPage() {
  const published = shelfTab === "published";
  const tabs = `<div class="tabs" aria-label="Product collections">${[["published","Shared shelf"],["candidates","My release candidates"]].map(([id,label])=>`<button class="${id === shelfTab ? "selected" : ""}" data-act="shelf-tab:${id}" aria-pressed="${id === shelfTab}">${label}</button>`).join("")}</div>`;
  const heading = head("Knowledge products", "Approved releases are available to every member of this workspace.");
  if (published) {
    const cards = w.products.map(p=>`<article class="tile" data-od-id="shared-product-${p.id}"><div class="row between"><span class="picon">${icon("package")}</span>${badge("Published")}</div><h2>${escape(p.name)}</h2><p>${escape(p.type)} · ${p.count} documents</p><small class="mono">v${p.version} · ${escape(p.date)}</small>${act("Download manifest","download:"+p.id,"download")}</article>`).join("");
    return heading + tabs + (cards ? `<div class="catalog release-feature">${materialPanel("release","Shared release",w.products[0].name,"Version "+w.products[0].version+" · "+w.products[0].type,inspectButton("Inspect published version","release-view:"+w.products[0].id))}${cards}</div>` : empty("Your first approved release will appear here after publication."));
  }
  const rows = w.pipelines.filter(p=>p.cfg.source===w.activeSpace && p.status!=="Published").map(p=>`<div class="p-row"><span class="picon">${icon("package")}</span><span class="grow"><strong>${escape(p.name)}</strong><small>${p.cfg.graph?"Vectors + knowledge graph":"Vector product"}</small></span>${badge(ready(p)?"Ready":p.status)}${act("Inspect","product:"+p.id,"arrow-up-right")}</div>`).join("");
  return heading + tabs + panel("Release candidates", "", rows || empty("No releases in preparation in this space."));
}
function studioEvidence(p) {
  if (stage === 5)
    return "";
  const docs = w.docs.filter((d2) => sourceDir(d2) === p.cfg.source);
  const d = docs.find((d2) => d2.text) || docs[0];
  if (!d)
    return "";
  const text = d.text || "No captured excerpt yet.", hasText = Boolean(d.text), chunk = text.slice(0, p.cfg.target);
  const art = ["folder", "scan", "stack-2", "vector-bezier", "share-3"][stage];
  let preview = "";
  if (stage === 0)
    preview = `<div class="record"><span>Capture origin</span><strong>${escape(d.source)}</strong></div><div class="record"><span>Master folder</span><strong>${escape(memberName(d.owner))}</strong></div>`;
  if (stage === 1)
    preview = `<div class="readout"><span class="micro muted">Canonical block · paragraph</span><p>${escape(text)}</p></div>`;
  if (stage === 2)
    preview = `<div class="readout"><div class="row between"><span class="micro muted">Chunk 001</span><small class="mono">[0, ${hasText ? chunk.length : 0})</small></div><p><mark>${escape(chunk)}</mark></p></div>`;
  if (stage === 3)
    preview = `<div class="readout"><span class="micro muted">Preview vector profile</span><div class="vectorband" aria-hidden="true">${Array.from({ length: 68 }, (_, i) => `<b style="height:${9 + text.charCodeAt(i % text.length) * (i + 1) % 88}%"></b>`).join("")}</div><small>${p.cfg.dims} dimensions · ${escape(p.cfg.model)} · illustrative projection</small></div>`;
  if (stage === 4)
    preview = `<div class="readout"><span class="micro muted">${p.cfg.graph ? "Extraction input" : "Vector-only product"}</span><p>${p.cfg.graph ? escape(chunk) : "Graph extraction is disabled for this configuration."}</p></div>`;
  return `<section class="panel evidencepanel" data-od-id="stage-evidence"><div class="panel-head"><div class="row">${icon(art)}<h2>${["Capture preview", "Parse preview", "Chunk preview", "Embedding preview", "Extraction preview"][stage]}</h2></div><span class="micro muted">Saved settings</span></div><div class="panelbody"><div class="row">${icon("file-text")}<strong>${escape(d.name)}</strong></div>${preview}</div></section>`;
}
function advanceRun(p, now) {
  const elapsed = now - p.started;
  runStep = Math.min(5, Math.floor(elapsed / 520));
  const at = (p.cfg.checkpoints || []).find((i) => !(p.accepted || []).includes(i) && elapsed >= (i + 1) * 520);
  if (at !== undefined) {
    p.pausedAt = at;
    p.status = "Checkpoint";
    p.elapsed = (at + 1) * 520;
    audit("Checkpoint reached · " + stages[at]);
    return true;
  }
  if (elapsed > 3200) {
    finishRun(p);
    return true;
  }
  return false;
}
function checkpointPanel(p) {
  return `<section class="formpanel" style="margin-top:16px"><div class="row between"><span class="eyebrow">Human checkpoint</span>${badge("Pending")}</div><h2 style="margin:10px 0">${escape(stages[p.pausedAt])} output awaits review</h2><p>${escape(p.name)} will continue after a reviewer accepts this stage.</p><div class="row">${act("Inspect checkpoint", "checkpoint:" + p.id, "scan-eye", "btn-primary")}</div></section>`;
}
function checkpointDialog(p) {
  const d = w.docs.find((d2) => p.docIds.includes(d2.id) && d2.text) || w.docs.find((d2) => p.docIds.includes(d2.id));
  const c = p.cfg;
  const detail = ["", `Parsing profile · ${c.parser} · OCR ${c.ocr ? "enabled" : "disabled"}`, `Strategy · ${c.strategy} · target ${c.target} characters`, `Vector profile · ${c.model} · ${c.dims} dimensions`, `Extraction · ${c.method}`][p.pausedAt];
  dialog(stages[p.pausedAt] + " checkpoint", `<p>${escape(p.name)} · ${escape(detail)}</p><blockquote class="quote">${escape(d?.text || "No captured source passage.")}<small>${escape(d?.name || "Source folder")}</small></blockquote><div class="actions">${act("Return to settings", "revise-checkpoint:" + p.id, "arrow-left")}${act("Approve & resume", "resume-checkpoint:" + p.id, "player-play", "btn-primary")}</div>`);
}
var stopField = () => {};
var pauseField = () => {};
function startField() {
  stopField();
  const cv = document.getElementById("veil");
  if (!cv)
    return;
  const panel2 = cv.closest(".hero"), button = panel2.querySelector('[data-act="motion"]');
  const motion = matchMedia("(prefers-reduced-motion:reduce)");
  let paused = motion.matches;
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) {
    button.hidden = true;
    return;
  }
  const vertex = `#version 300 es
 in vec2 a_uv;uniform float u_time;uniform vec2 u_pointer;out float layer;out float brightness;
 void main(){float x=a_uv.x,t=a_uv.y;float speed=u_time*.14;float sx=260.+x*1040.+36.*sin(t*6.+x*9.+speed*.3);
 float h=105.*sin(x*7.-t*2.8+.8+speed*.25)+49.*sin(x*13.+t*3.2+speed*.3)+30.*cos(x*2.+t*7.);
 float sy=140.+t*128.-h*(.45+1.08*x)-58.*x+(u_pointer.y-.5)*18.*sin(x*4.+t*2.);
 sx+=(u_pointer.x-.5)*15.*sin(t*3.);layer=t;brightness=.4+.6*pow(.5+.5*sin(t*10.+x*5.-.6),2.);
 gl_Position=vec4(sx/1200.*2.-1.,1.-sy/290.*2.,0.,1.);}`;
  const fragment = `#version 300 es
 precision mediump float;in float layer;in float brightness;out vec4 outColor;
 void main(){vec3 copper=mix(vec3(.78,.16,.025),vec3(1.,.67,.32),brightness);outColor=vec4(copper,.56+.40*brightness);}`;
  const pr = gl.createProgram();
  const shaders = [];
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      button.hidden = true;
      return;
    }
    gl.attachShader(pr, s);
    shaders.push(s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    button.hidden = true;
    return;
  }
  gl.useProgram(pr);
  let coords = [];
  for (let j = 0;j < 150; j++)
    for (let i = 0;i < 165; i++)
      coords.push(i / 165, j / 149, (i + 1) / 165, j / 149);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coords), gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(pr, "a_uv");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  const tu = gl.getUniformLocation(pr, "u_time"), mu = gl.getUniformLocation(pr, "u_pointer");
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let px = 0.5, py = 0.5, tx = 0.5, ty = 0.5, time = 0, last = 0, raf = 0;
  function draw() {
    const d = Math.min(devicePixelRatio || 1, 1.8);
    const width = Math.round(cv.clientWidth * d), height = Math.round(cv.clientHeight * d);
    if (width !== cv.width || height !== cv.height) {
      cv.width = width;
      cv.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    gl.uniform1f(tu, time);
    gl.uniform2f(mu, px, py);
    gl.drawArrays(gl.LINES, 0, coords.length / 2);
  }
  function animate(now) {
    if (!paused && document.visibilityState !== "hidden" && now - last > 32) {
      time += Math.min((now - last) / 1000, 0.05);
      draw();
      last = now;
    }
    if (!paused)
      raf = requestAnimationFrame(animate);
  }
  const move = (e) => {
    const rect = panel2.getBoundingClientRect();
    tx = (e.clientX - rect.left) / rect.width;
    ty = (e.clientY - rect.top) / rect.height;
  };
  function reflect() {
    button.innerHTML = icon(paused ? "player-play" : "player-pause");
    button.setAttribute("aria-label", paused ? "Play field animation" : "Pause field animation");
    button.setAttribute("aria-pressed", String(paused));
  }
  pauseField = () => {
    paused = !paused;
    cancelAnimationFrame(raf);
    reflect();
    if (!paused)
      raf = requestAnimationFrame(animate);
  };
  draw();
  panel2.querySelector("img.field").style.visibility = "hidden";
  reflect();
  panel2.addEventListener("pointermove", move);
  const resize = new ResizeObserver(draw);
  resize.observe(cv);
  if (!paused)
    raf = requestAnimationFrame(animate);
  stopField = () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    panel2.removeEventListener("pointermove", move);
    gl.deleteBuffer(buffer);
    shaders.forEach((s) => gl.deleteShader(s));
    gl.deleteProgram(pr);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    stopField = () => {};
  };
}
var screens = { overview, documents:directoryPage, connectors: connectorPage, pipelines, review: reviewPage, graph: graphPage, evaluations: evaluationPage, products: productsPage, members, onboarding: onboard };
function identities(root) {
  const counts = {};
  root.querySelectorAll("a,button,input,select,textarea,section,article,h1,h2,h3,header,nav,aside").forEach((el) => {
    let id = el.dataset.odId || el.dataset.act || el.name || el.id || (el.tagName === "A" ? el.getAttribute("href") : "") || el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 38) || el.tagName;
    id = id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
    counts[id] = (counts[id] || 0) + 1;
    el.dataset.odId = id + (counts[id] > 1 ? "-" + counts[id] : "");
  });
}
function render() {
  const focusId=document.activeElement?.closest("main [data-od-id]")?.dataset.odId;
  const previousScene=document.querySelector(".instrument");
  stopField();
  shell();
  const subPages = {documents:[["documents","Directory explorer"],["connectors","Source connectors"]],connectors:[["documents","Directory explorer"],["connectors","Source connectors"]],products:[["products","Product releases"],["graph","Knowledge graph"]],graph:[["products","Product releases"],["graph","Knowledge graph"]]};
  const sub = subPages[page]?.map(([p,n])=>`<a href="${href(p)}" ${page===p?'aria-current="page"':""}>${n}</a>`).join("");
  document.getElementById("main").innerHTML = (sub?`<nav class="rail-subnav" aria-label="Related views">${sub}</nav>`:"") + screens[page]();
  identities(document.getElementById("app"));
  applyAccessControls();
  if(page==="overview") bindMap();
  if(page==="onboarding") bindTopology();
  else bindInnerScene(previousScene);
  if(focusId){
    const next=document.querySelector(`main [data-od-id="${focusId}"]`);
    next?.focus({preventScroll:true});
  }
  startField();
}
function audit(message) {
  w.events=[{ actor:actorID(), message, date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },...w.events];
  w.events = w.events.slice(0, 40);
  save();
}
function route(p, q = "") {
  location.href = href(p, q);
}
function rerender(message) {
  save();
  render();
  if (message)
    notify(message);
}
function recordDecision(r, status, passage, note = "") {
  lastDecisionPid = r.pid;
  r.status = status;
  r.quote = passage;
  r.note = note;
  const p = w.pipelines.find((p2) => p2.id === r.pid);
  p.status = w.reviews.filter((r2) => r2.pid === p.id).every((r2) => r2.status === "Approved") ? "Ready" : "In review";
  delete w.reports[p.id];
  audit("Candidate " + status.toLowerCase() + " · " + p.name);
  rerender(status === "Approved" ? "Candidate approved." : "Changes requested.");
}
function assess(p) {
  const rows = w.rules.map((r) => {
    const value = measure(p, r.metric);
    return { id: r.id, value, pass: value >= r.min };
  });
  w.reports[p.id] = { rows, pass: rows.length > 0 && rows.every((v) => v.pass), date: new Date().toLocaleString() };
  audit("Evaluation completed · " + p.name);
}
function finishRun(p) {
  const docs = p.docIds.map((id) => w.docs.find((d) => d.id === id)).filter(Boolean);
  w.reviews = w.reviews.filter((r) => r.pid !== p.id);
  w.reviews=[...w.reviews,...docs.slice(0, 3).map((d, i) => ({ id: uid(), pid: p.id, doc: d.id, title: (p.cfg.graph ? ["Verify entity match", "Confirm source span", "Review assertion"] : ["Verify vector input", "Confirm source span", "Review chunk boundary"])[i], quote: d.text || "", status: "Pending" }))];
  p.status = "In review";
  p.time = "Just now";
  delete p.started;
  delete w.reports[p.id];
  audit("Preview ready for review · " + p.name);
}
function monitor() {
  if (processTimer)
    return;
  processTimer = setInterval(() => {
    const running = w.pipelines.filter((p) => p.status === "Running"&&writable(p.cfg.source));
    if (!running.length) {
      clearInterval(processTimer);
      processTimer = null;
      return;
    }
    let final = false;
    for (const p of running) {
      if (advanceRun(p, Date.now()))
        final = true;
    }
    if (final) {
      render();
      notify(w.pipelines.some((p) => p.status === "Checkpoint") ? "A pipeline is waiting at a review checkpoint." : "Preview complete. Candidates are ready for review.");
    } else if (page === "pipelines") {
      const b = document.querySelector(".runbar .progress b"), s = document.querySelector(".stage-status");
      if (b)
        b.style.transform = `scaleX(${(runStep + 1) / 6})`;
      if (s)
        s.textContent = stages[runStep] + " stage";
    }
  }, 250);
}
function run(p) {
  if (!p || p.status === "Running")
    return;
  if (p.status === "Checkpoint") {
    checkpointDialog(p);
    return;
  }
  const docs = w.docs.filter((d) => sourceDir(d) === p.cfg.source);
  if (!docs.length) {
    dialog("Add a source first", `<p>The selected folder is empty. Add a document or select another source folder.</p>${link("Open documents", "documents")}`);
    return;
  }
  p.docIds = docs.map((d) => d.id);
  w.reviews = w.reviews.filter((r) => r.pid !== p.id);
  p.status = "Running";
  p.started = Date.now();
  p.accepted = [];
  runStep = 0;
  delete w.reports[p.id];
  save();
  render();
  monitor();
}
function filemodal(d) {
  if(!access(sourceDir(d)))return;
  const path=dirPath(sourceDir(d));
  if(!writable(sourceDir(d))){dialog(d.name,`<p>${escape(path)} · Read only</p><blockquote class="quote">${escape(d.text||"No excerpt available.")}</blockquote><p class="subtle">${escape(d.source)}${d.remote?" · "+escape(d.remote):""}</p>`);return}
  dialog(d.name, `<p>${escape(path)} · ${escape(d.source)}${d.remote?" · "+escape(d.remote):""}</p><form id="source-excerpt" data-id="${d.id}"><label class="field-label">Captured passage<textarea name="text" required maxlength="4000">${escape(d.text)}</textarea></label><p class="subtle">${d.sample ? "This sample passage is used as review evidence." : "Text files retain a local excerpt. For binary documents, enter a passage for this preview."}</p>${formfoot("Save passage")}</form>`);
}
function productDetail(p) {
  const rev = w.reviews.filter((r) => r.pid === p.id);
  const pass = w.reports[p.id]?.pass;
  dialog("Release candidate", `<p>${escape(p.name)}</p><div class="record"><span>Human review</span>${badge(rev.length && rev.every((r) => r.status === "Approved") ? "Approved" : "Pending")}</div><div class="record"><span>Evaluation snapshot</span>${badge(pass ? "Passed" : pass === false ? "Failed" : "Not run")}</div><div class="record"><span>Product type</span><strong>${p.cfg.graph ? "Graph + vectors" : "Vectors only"}</strong></div><div class="actions">${ready(p) ? act("Publish to shared shelf", "publish:" + p.id, "package", "btn-primary") : !rev.length ? link("Configure pipeline", "pipelines", "arrow-right", "btn-primary", "?id=" + p.id) : rev.some((r) => r.status === "Needs changes") ? link("Revise pipeline", "pipelines", "arrow-right", "btn-primary", "?id=" + p.id) : rev.some((r) => r.status === "Pending") ? link("Review candidates", "review", "arrow-right", "btn-primary", "?pipeline=" + p.id) : link("Open evaluations", "evaluations", "arrow-right", "btn-primary", "?pipeline=" + p.id)}</div>`);
}
function searchList(q) {
  const all = [...Object.entries(pages).map(([key, v]) => [v[0], href(key), v[2], "Screen"]), ...w.pipelines.filter(p=>p.cfg.source===w.activeSpace).map((p) => [p.name, href("pipelines", "?id=" + p.id), "git-branch", "Pipeline"]), ...w.docs.filter(d=>sourceDir(d)===w.activeSpace).map((d) => [d.name, href("documents", "?doc=" + d.id), "file-text", "Document"])];
  const matches = all.filter((r) => r[0].toLowerCase().includes(q.toLowerCase())).slice(0, 9);
  return matches.map((r) => `<a class="listbtn" href="${escape(r[1])}">${icon(r[2])}<span class="grow">${escape(r[0])}</span><small>${r[3]}</small>${icon("chevron-right")}</a>`).join("") || empty("No matches found.");
}
function handle(action) {
  const [a, id] = action.split(":");
  let p = getPipe(), r = w.reviews.find((r2) => r2.id === id);
  if(!commandAllowed(a,id)){notify("Additional access is required.");return}
  switch (a) {
    case "shelf-tab":
      shelfTab = id === "candidates" ? "candidates" : "published";
      render();
      break;
    case "select-space":
      dialog("Personal spaces", `<p>Choose a member’s processing space in ${escape(w.name)}.</p>${w.members.filter(m=>access(m.id)).map(m=>`<button class="listbtn" data-act="enter-space:${m.id}">${icon("folder")}<span class="grow">${escape(m.name)}</span><small>${w.docs.filter(d=>sourceDir(d)===m.id).length} files</small>${icon("chevron-right")}</button>`).join("")}<div class="actions">${link("Manage people","members","users")}${actorAdmin()?act("Invite member","invite","user-plus"):""}</div>`);
      break;
    case "enter-space":
      if(setFolder(id)){rerender("Opened "+memberName(id)+"’s space.");}
      break;
    case "release-view": {
      const product=w.products.find(a=>a.id===id);
      if(product)dialog(product.name,`<p>Shared workspace product · Version ${product.version}</p><div class="record">Released documents<strong>${product.count}</strong></div><div class="actions">${act("Download manifest","download:"+product.id,"download","btn-primary")}</div>`);
      break;
    }
    case "model-pose": {
      modelExploded=!modelExploded;
      const scene=document.querySelector(".model-panel"),button=scene.querySelector(".model-mode");
      scene.classList.toggle("assembled",!modelExploded);
      button.setAttribute("aria-pressed",String(modelExploded));
      button.querySelector("span").textContent=modelExploded?"Exploded view":"Assembled view";
      break;
    }
    case "model-motion": modelPaused=!document.querySelector(".model-panel").classList.contains("paused");document.querySelector(".model-panel").classList.toggle("paused",modelPaused);document.querySelector(".motion-control").innerHTML=icon(modelPaused?"player-play":"player-pause");document.querySelector(".motion-control").setAttribute("aria-label",modelPaused?"Resume model motion":"Pause model motion");break;
    case "create-bucket": route("onboarding");break;
    case "menu":
      document.querySelector(".side").classList.toggle("open");
      document.querySelector(".menu-overlay").classList.toggle("open");
      break;
    case "motion":
      pauseField();
      break;
    case "close":
      close();
      break;
    case "switch":
      dialog("Workspaces", wOptionList() + `<div class="actions">${link("Create workspace", "onboarding", "plus", "btn-primary")}</div>`);
      break;
    case "switch-to": {
      const dest = db.spaces.find((s) => s.id === id);
      if (dest) {
        db.current = dest.id;
        save();
        route("overview");
      }
      break;
    }
    case "invite":
      dialog("Invite member", `<p>Add a local teammate and provision their personal space.</p><form id="invite-form">${field("email", "Email address", "", "email", 'required placeholder="name@company.com" maxlength="100"')}${select("role", "Role", ["Editor", "Reviewer", "Viewer"], "Editor")}<p class="subtle">Demo invitation · no email is sent.</p>${formfoot("Add member")}</form>`);
      break;
    case "role": {
      const m = w.members.find((m2) => m2.id === id);
      dialog("Member role", `<p>${escape(m.name)}</p><form id="role-form" data-id="${id}">${select("role", "Workspace role", ["Editor", "Reviewer", "Viewer"], m.role)}${formfoot("Save role")}</form>`);
      break;
    }
    case "activity":
      dialog("Workspace activity", w.events.length ? w.events.slice(0, 10).map((e) => `<div class="record"><span>${escape(e.message)}</span><small>${escape(e.date)}</small></div>`).join("") : `<p>${pending().length} candidates await review in this workspace.</p>${link("Open review queue", "review")}`);
      break;
    case "search":
      dialog("Search workspace", `<label class="inline-search">${icon("search")}<input id="global-search" aria-label="Search all records" placeholder="Search screens, pipelines, documents"></label><div id="matches">${searchList("")}</div>`);
      break;
    case "onback":
      onStep = Math.max(0, onStep - 1);
      render();
      break;
    case "folder":
      if(!setFolder(id)){notify("Read access is required.");break}
      directoryTab="files";
      save();
      docLimit = 15;
      render();
      break;
    case "more-docs":
      docLimit += 25;
      document.getElementById("docrows").innerHTML = fsRows();
      break;
    case "doc": {
      const d = w.docs.find((d2) => d2.id === id);
      if (d)
        filemodal(d);
      break;
    }
    case "upload":
      dialog("Upload documents", `<p>Add files to a writable directory in this workspace. This local preview retains names and text excerpts.</p><form id="upload-form">${select("owner", "Destination folder", directoryOptions(2),writable(folder)?folder:actorID())}<label class="drop">${icon("cloud-upload")}<strong> Select documents</strong><input type="file" multiple name="files" required accept=".pdf,.docx,.txt,.md,.csv,.html,.json"></label>${formfoot("Add to folder")}</form>`);
      break;
    case "connector": {
      const provider = providers[Number(id)];
      const c = w.connectors.find((s) => s.name === provider[0]);
      dialog(provider[0], `<p>Configure a local connector preview.</p><form id="connector-form" data-index="${id}">${field("path", Number(id) === 1 ? "Site / document library" : "Bucket / prefix", c?.path || "", "text", 'required maxlength="180"')}${select("owner", "Destination directory", directoryOptions(2), writable(c?.owner)?c.owner:writable(folder)?folder:actorID())}${formfoot("Save connection")}</form>`);
      break;
    }
    case "sync": {
      const provider=providers[Number(id)]?.[0],c=w.connectors.find(s=>s.name===provider);
      if(!c||!writable(c.owner)){notify("A writable destination is required.");break}
      const receipt=recordImport(provider,c.path,c.owner,importObjects);
      rerender(receipt.added?receipt.added+" documents imported.":"This directory is up to date.");
      break;
    }
    case "newpipe":
      dialog("Create pipeline", `<p>Start with a source folder, then configure each stage.</p><form id="newpipe-form">${field("name", "Pipeline name", "", "text", 'required maxlength="80" placeholder="e.g. Research ingestion"')}${select("source", "Source directory", directoryOptions(2), writable(folder)?folder:actorID())}${formfoot("Create pipeline")}</form>`);
      break;
    case "stage":
      if (p?.status === "Running") {
        notify("The running preview is using this configuration.");
        break;
      }
      stage = Number(id);
      render();
      break;
    case "checkpoint": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (p?.status === "Checkpoint")
        checkpointDialog(p);
      break;
    }
    case "resume-checkpoint": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (p?.status !== "Checkpoint")
        break;
      p.accepted.push(p.pausedAt);
      p.started = Date.now() - p.elapsed;
      p.status = "Running";
      audit("Approved checkpoint · " + stages[p.pausedAt]);
      rerender("Stage approved. Preview resumed.");
      monitor();
      break;
    }
    case "revise-checkpoint": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (p?.status !== "Checkpoint")
        break;
      p.status = "Draft";
      activePid = p.id;
      stage = p.pausedAt;
      audit("Returned stage for revision · " + stages[stage]);
      if (page !== "pipelines")
        route("pipelines", "?id=" + id + "&stage=" + stage);
      else
        rerender("Revise the configuration and rerun the preview.");
      break;
    }
    case "run":
      run(p);
      break;
    case "review-filter":
      flowFilter = id;
      reviewID = null;
      render();
      break;
    case "review-pick":
      reviewID = id;
      render();
      break;
    case "approve": {
      if (!r || r.status !== "Pending")
        break;
      const quote = document.getElementById("candidate-input").value.trim();
      const source = w.docs.find((d) => d.id === r.doc);
      if (!quote || !source?.text?.includes(quote)) {
        notify("A candidate passage must match the captured source text.");
        break;
      }
      recordDecision(r, "Approved", quote);
      break;
    }
    case "reject":
      if (r)
        dialog("Request changes", `<p>Explain what needs correcting before a new run.</p><form id="reject-form" data-id="${id}"><label class="field-label">Review note<textarea name="note" required maxlength="500"></textarea></label>${formfoot("Return for changes")}</form>`);
      break;
    case "newrule":
      dialog("Add evaluation rule", `<p>Define a metric and the minimum passing value for this workspace.</p><form id="rule-form">${field("name", "Rule name", "", "text", 'required maxlength="80"')}${select("metric", "Metric", ["Source coverage", "Review completion", "Chunk budget validity"], "Source coverage")}${field("min", "Minimum value (%)", 95, "number", 'required min="0" max="100"')}${formfoot("Add rule")}</form>`);
      break;
    case "evalrun": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (!p?.docIds.length || p.status === "Running" || p.status === "Draft") {
        notify("Run the pipeline preview before evaluating its output.");
        break;
      }
      assess(p);
      rerender("Evaluation report saved.");
      break;
    }
    case "product": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (p)
        productDetail(p);
      break;
    }
    case "publish": {
      p = w.pipelines.find((p2) => p2.id === id);
      if (!p || !ready(p) || p.status === "Published")
        break;
      const old = w.products.filter((v) => v.pid === id);
      const approved = w.reviews.filter(r=>r.pid===id && r.status==="Approved");
      const publishedDocs = [...new Set(approved.map(r=>r.doc))];
      w.products.unshift({ id: uid(), owner:p.cfg.source, visibility:"workspace", pid: id, name: p.name, version: old.length + 1, date: new Date().toLocaleDateString(), count: publishedDocs.length, type: p.cfg.graph ? "Graph + vectors" : "Vector product", manifest: { config: { ...p.cfg }, documents: publishedDocs, reviews: w.reviews.filter((r2) => r2.pid === id).map((r2) => ({ ...r2 })), evaluation: w.reports[id] } });
      p.status = "Published";
      audit("Published local release · " + p.name);
      rerender("Approved output published to the shared shelf.");
      break;
    }
    case "download": {
      const prod = w.products.find((p2) => p2.id === id);
      const url = URL.createObjectURL(new Blob([JSON.stringify({ workspace: w.name, preview: true, product: prod }, null, 2)], { type: "application/json" }));
      const a2 = document.createElement("a");
      a2.href = url;
      a2.download = "knowledge-product-v" + prod.version + ".json";
      a2.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      break;
    }
    case "graphnode": {
      const i = Number(id), ins = document.getElementById("graph-inspector");
      document.querySelectorAll("[data-act^=\u0027graphnode:\u0027]").forEach(node=>node.setAttribute("aria-pressed",String(node.dataset.act==="graphnode:"+i)));
      const hold = ins.dataset.original || ins.innerHTML;
      ins.dataset.original = hold;
      ins.innerHTML = `<span class="eyebrow">Node inspector</span><h2 style="margin:12px 0">${["Source file", "Personal space", "Evidence chunk", "Assertion", "Knowledge product"][i]}</h2><p>${["The captured document supplies the original passage.", "The owner’s personal space retains the document in this workspace.", "The source-preserving chunk carries the passage used for review.", "A reviewer approved the candidate against its evidence.", "The reviewed candidate belongs to a versioned pipeline output."][i]}</p>${hold.replace(/<span class="eyebrow">.*?<\/span>/, "")}`;
      break;
    }
  }
}
function wOptionList() {
  return db.spaces.map((s) => `<button class="listbtn" data-act="switch-to:${s.id}">${icon("stack-2")}<span class="grow">${escape(s.name)}</span>${s.id === w.id ? icon("check") : icon("chevron-right")}</button>`).join("");
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-act]");
  if (b) {
    e.preventDefault();
    handle(b.dataset.act);
  }
  if (e.target === document.getElementById("modal")) {
    const rect = e.target.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      close();
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    handle("search");
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-act]")) {
    e.preventDefault();
    handle(e.target.dataset.act);
  }
  if (e.key === "Escape") {
    document.querySelector(".side")?.classList.remove("open");
    document.querySelector(".menu-overlay")?.classList.remove("open");
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "global-search")
    document.getElementById("matches").innerHTML = searchList(e.target.value);
  if (e.target.id === "docsearch") {
    docQuery = e.target.value;
    docLimit = 15;
    document.getElementById("docrows").innerHTML = fsRows();
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "folderfilter") {
    if(!setFolder(el.value))return;
    save();
    docLimit = 15;
    render();
  }
  if (el.id === "pipe-select") {
    activePid = el.value;
    stage = 0;
    render();
  }
  if (el.id === "eval-select") {
    activeReportPid = el.value;
    render();
  }
  if (el.id === "graph-select") {
    graphPick = Number(el.value);
    render();
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, data = new FormData(f), val = (n) => String(data.get(n) || "").trim();
  const err = (msg) => {
    const el = f.querySelector(".form-error");
    if (el)
      el.textContent = msg;
    else
      notify(msg);
  };
  if (f.elements.name && typeof f.elements.name.value === "string" && !val("name")) {
    err("Enter a name to continue.");
    return;
  }
  if(directorySubmit(f,data,val,err))return;
  if(!formAllowed(f,val)){err("Your directory or workspace access does not permit this change.");return}
  switch (f.id) {
    case "onboard":
      if (onStep === 0) {
        onDraft.name = val("name");
        onStep++;
        render();
      } else if (onStep === 1) {
        onDraft.email = val("email");
        onDraft.role = val("role");
        onStep++;
        render();
      } else {
        const nw = workspace(onDraft.name);
        if (onDraft.email)
          nw.members.push({ id: uid(), name: onDraft.email, role: onDraft.role });
        db.spaces.push(nw);
        w = scopedWorkspace(nw);
        db.current = w.id;
        save();
        route(val("entry"));
      }
      break;
    case "invite-form": {
      const email = val("email").toLowerCase();
      if (w.members.some((m) => m.name.toLowerCase() === email)) {
        err("This person is already a workspace member.");
        break;
      }
      w.members.push({ id: uid(), name: email, role: val("role") });
      audit("Added a member and personal space");
      rerender("Member added with a private home directory.");
      break;
    }
    case "role-form": {
      const m = w.members.find((m2) => m2.id === f.dataset.id);
      if (m && m.role !== "Owner") {
        m.role = val("role");
        rerender("Workspace role saved.");
      }
      break;
    }
    case "upload-form": {
      const files = Array.from(f.elements.files.files);
      if (!files.length) {
        err("Choose at least one document.");
        break;
      }
      const btn = f.querySelector("[type=submit]");
      btn.disabled = true;
      try {
        const docs = await Promise.all(files.map(async (file) => ({ id: uid(), name: file.name, owner: actorID(), directory: val("owner"), source: "File upload", sample: false, text: /\.(txt|md|csv|json|html)$/i.test(file.name) ? (await file.slice(0, 1e4).text()).slice(0, 4000) : "" })));
        if(!writable(val("owner"))){err("Write access is required.");btn.disabled=false;break}
        w.docs=[...docs,...w.docs];
        folder = w.activeSpace = val("owner");
        audit("Captured " + docs.length + " documents");
        rerender("Files added to the selected directory.");
      } catch {
        btn.disabled = false;
        err("File capture failed. Choose the files again.");
      }
      break;
    }
    case "source-excerpt": {
      const d = w.docs.find((d2) => d2.id === f.dataset.id);
      if (!val("text")) {
        err("Enter a source passage.");
        break;
      }
      if (d.text !== val("text")) {
        d.text = val("text");
        for (const p of w.pipelines.filter((p2) => p2.docIds.includes(d.id))) {
          delete w.reports[p.id];
          p.status = "Draft";
          w.reviews = w.reviews.filter((r) => r.pid !== p.id);
        }
      }
      rerender("Source passage saved.");
      break;
    }
    case "connector-form": {
      if (!val("path")) {
        err("Enter a source path.");
        break;
      }
      const name = providers[Number(f.dataset.index)][0];
      w.connectors=w.connectors.filter(c=>!(c.name===name&&c.path===val("path")&&c.owner===val("owner")));
      w.connectors=[{id:uid(),name,path:val("path"),owner:val("owner")},...w.connectors];
      audit("Configured connector · " + name);
      rerender("Connection saved. Sync a sample to import documents.");
      break;
    }
    case "newpipe-form": {
      if(!setFolder(val("source"))||!writable(val("source"))){err("Choose a writable directory.");break}
      const p = { id: uid(), name: val("name"), cfg: { ...config(), source: w.activeSpace }, status: "Draft", time: "Just now", docIds: [] };
      w.pipelines=[p,...w.pipelines];
      activePid = p.id;
      stage = 0;
      audit("Created pipeline · " + p.name);
      rerender("Pipeline created.");
      break;
    }
    case "stageform": {
      const p = getPipe();
      if (["Running", "Checkpoint"].includes(p.status)) {
        err("Finish the preview or return the checkpoint for revision.");
        break;
      }
      if (stage === 5) {
        run(p);
        break;
      }
      const c = { ...p.cfg };
      if (stage > 0 && stage < 5) {
        c.checkpoints = (c.checkpoints || []).filter((i) => i !== stage);
        if (data.has("checkpoint") && (stage !== 4 || data.has("graph")))
          c.checkpoints.push(stage);
        c.checkpoints.sort();
      }
      if (stage === 0)
        c.source = w.activeSpace;
      if (stage === 1) {
        c.parser = val("parser");
        c.ocr = data.has("ocr");
      }
      if (stage === 2) {
        c.strategy = val("strategy");
        c.target = Number(val("target"));
        c.max = Number(val("max"));
        c.overlap = Number(val("overlap"));
        c.pageBounds = data.has("pageBounds");
        if (c.target > c.max || c.overlap >= c.max) {
          err("Target must be at most the maximum. Overlap must be smaller than the maximum.");
          break;
        }
      }
      if (stage === 3) {
        c.model = val("model");
        c.dims = Number(val("dims"));
      }
      if (stage === 4) {
        c.graph = data.has("graph");
        c.method = val("method");
        c.quote = data.has("quote");
      }
      if (JSON.stringify(c) !== JSON.stringify(p.cfg)) {
        p.cfg = c;
        p.status = "Draft";
        delete w.reports[p.id];
        w.reviews = w.reviews.filter((r) => r.pid !== p.id);
      }
      stageDrafts.delete(draftKey());
      stage++;
      rerender("Stage configuration saved.");
      break;
    }
    case "reject-form": {
      if (!val("note")) {
        err("Enter a review note.");
        break;
      }
      const r = w.reviews.find((r2) => r2.id === f.dataset.id);
      if (r)
        recordDecision(r, "Needs changes", r.quote, val("note"));
      break;
    }
    case "rule-form":
      w.rules.push({ id: uid(), name: val("name"), metric: val("metric"), min: Number(val("min")) });
      w.reports = {};
      audit("Added evaluation rule · " + val("name"));
      rerender("Rule added. Run a fresh evaluation.");
      break;
  }
});
for (const p of w.pipelines.filter((p2) => p2.status === "Running" && writable(p2.cfg.source)))
  advanceRun(p, Date.now());
if (page === "pipelines" && param.has("stage"))
  stage = Math.max(0, Math.min(5, Number(param.get("stage")) || 0));
save();
render();
monitor();
if (page === "documents" && param.get("doc")) {
  const d = w.docs.find((d2) => d2.id === param.get("doc"));
  if (d)
    filemodal(d);
}
if (page === "connectors" && param.get("source")) {
  const i = providers.findIndex((p) => p[0] === param.get("source"));
  if (i >= 0)
    handle("connector:" + i);
}
if (page === "products" && param.get("pipeline")) {
  const p = w.pipelines.find((p2) => p2.id === param.get("pipeline"));
  if (p)
    productDetail(p);
}
