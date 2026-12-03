let focusIndex=0;
const stageMaterials=["folio","parse","chunk","embed","extract","review"];
const stageDrafts=new Map();
function draftKey(){return w.id+"/"+actorID()+"/"+getPipe()?.id+"/"+stage}
document.addEventListener("input",event=>{
 const field=event.target;
 if(!field.name||field.form?.id!=="stageform")return;
 const key=draftKey(),draft=stageDrafts.get(key)||{};
 draft[field.name]=field.type==="checkbox"?field.checked:field.value;
 stageDrafts.set(key,draft);
});
function restoreStageDraft(){
 const form=document.getElementById("stageform");
 if(!form)return;
 for(const [name,value] of Object.entries(stageDrafts.get(draftKey())||{})){
   const field=form.elements.namedItem(name);
   if(field?.type==="checkbox")field.checked=value;
   else if(field)field.value=value;
 }
}
const stageCaptions=["Source capture","Canonical blocks","Source-preserving chunks","Vector representation","Evidence links","Review checkpoint"];
function motionIsPaused(){try{return localStorage.getItem("stratum-reduce-motion")==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return true}}
function materialPanel(material,label,title,detail,action="",picker=false){
 const paused=motionIsPaused();
 return `<section class="instrument${paused?" paused":""}" data-material="${material}" data-od-id="material-inspector" aria-label="${escape(label)}"><div class="instrument-head"><span>${icon("aperture")}${escape(label)}</span><button class="motion-control" data-scene-pause type="button" aria-label="${paused?"Resume motion":"Pause motion"}" aria-pressed="${paused}">${icon(paused?"player-play":"player-pause")}</button></div><div class="cutaway-drawing" aria-hidden="true"><canvas></canvas></div><div class="instrument-caption"><div><h2>${escape(title)}</h2><p>${escape(detail)}</p></div><div class="instrument-actions">${picker?`<button type="button" data-focus-step="-1" aria-label="Previous item">${icon("chevron-left")}</button><button type="button" data-focus-step="1" aria-label="Next item">${icon("chevron-right")}</button>`:""}${action}</div></div></section>`;
}
function inspectButton(label,action){return `<button type="button" data-act="${escape(action)}" aria-label="${escape(label)}" title="${escape(label)}">${icon("arrow-up-right")}</button>`}
function focusCollection(){
 if(page==="documents")return w.docs.filter(d=>sourceDir(d)===w.activeSpace).map(d=>({title:d.name,detail:`${memberName(d.owner)} · ${d.source}`,action:inspectButton("Inspect "+d.name,"doc:"+d.id)}));
 if(page==="connectors")return providers.map((p,i)=>{const c=w.connectors.find(c=>c.name===p[0]);return {title:p[0],detail:c?`${c.path} → ${dirPath(c.owner)}`:"Choose a personal space for this source.",action:inspectButton("Configure "+p[0],"connector:"+i)}});
 return w.members.filter(m=>access(m.id)).map(m=>({title:m.name,detail:`${m.role} · ${w.docs.filter(d=>d.owner===m.id).length} documents in personal space`,action:`<a href="${href("documents","?owner="+encodeURIComponent(m.id))}" aria-label="Open ${escape(m.name)}’s space">${icon("arrow-up-right")}</a>`}));
}
function collectionPanel(){
 const entries=focusCollection();focusIndex=entries.length?(focusIndex%entries.length+entries.length)%entries.length:0;
 const entry=entries[focusIndex]||{title:"No documents yet",detail:"Upload a document to this space.",action:""};
 const semantics={documents:["folio","Source collection"],connectors:["connect","Ingestion route"],members:["members","Member directory"]}[page];
 return materialPanel(...semantics,entry.title,entry.detail,entry.action,entries.length>1);
}
function collectionIntro(title,desc,actions=""){
 return `<div class="studio-spread">${head(title,desc,actions)}${collectionPanel()}</div>`;
}
function stagePanel(p){
 const d=w.docs.find(d=>sourceDir(d)===p.cfg.source && d.text);
 const description=[dirPath(p.cfg.source),p.cfg.parser+" profile · "+(p.cfg.ocr?"OCR enabled":"OCR off"),p.cfg.strategy+" strategy · "+p.cfg.target+" target characters",p.cfg.model+" · "+p.cfg.dims+" dimensions",p.cfg.graph?p.cfg.method+" extraction":"Vector-only output","Human approval and evaluation required"][stage];
 const title=stage<2&&d?d.name:stage===2?p.cfg.target.toLocaleString()+" characters per chunk":stage===3?p.cfg.dims+" dimensions":stageCaptions[stage];
 return materialPanel(stageMaterials[stage],stageCaptions[stage],title,description,d?inspectButton("Inspect source "+d.name,"doc:"+d.id):"");
}
function evaluationChart(p,report){
 const rules=w.rules.slice(0,4);
 const bars=rules.map(r=>{
   const result=report?.rows.find(row=>row.id===r.id);
   return `<div class="threshold-row"><div><strong>${escape(r.name)}</strong><small>${result?result.value+"% observed":"Minimum "+r.min+"%"}</small></div><div class="threshold-track" aria-hidden="true"><i style="transform:scaleX(${(result?result.value:r.min)/100})"></i><b style="left:clamp(0px,${r.min}%,calc(100% - 2px))"></b></div></div>`;
 }).join("");
 return `<section class="evaluation-plate"><div class="plate-heading"><span class="plate-label">${icon("adjustments-horizontal")}Rule thresholds</span><span>${report?(report.pass?"Passed":"Failed"):"Awaiting evaluation"}</span></div><h2>${escape(p?.name||"Workspace rules")}</h2><div class="threshold-list">${bars||empty("Add a rule to set a threshold.")}</div>${rules.length<w.rules.length?`<small>Showing ${rules.length} of ${w.rules.length} rules</small>`:""}</section>`;
}
function reviewShelf(r,items){
 return materialPanel("review","Evidence review",r?.title||"Review queue",r?`${items.length} ${items.length===1?"candidate":"candidates"} · ${flowFilter}`:flowFilter,r?inspectButton("Inspect original document","doc:"+r.doc):"");
}
function bindInnerScene(prior){
 if(page==="pipelines")restoreStageDraft();
 const scene=document.querySelector(".instrument");
 if(!scene)return;
 if(prior){
   prior.querySelector(".instrument-head").replaceWith(scene.querySelector(".instrument-head"));
   prior.querySelector(".instrument-caption").replaceWith(scene.querySelector(".instrument-caption"));
   prior.classList.toggle("paused",motionIsPaused());
   prior.dataset.material=scene.dataset.material;
   prior.setAttribute("aria-label",scene.getAttribute("aria-label"));
   scene.replaceWith(prior);
   Cutaway.update();
   if(prior.querySelector(".cut-fallback"))prior.querySelector("[data-scene-pause]").hidden=true;
   return;
 }
 Cutaway.mount(scene);
}
document.addEventListener("click",event=>{
 const motion=event.target.closest("[data-scene-pause]");
 if(motion){
   const region=motion.closest(".instrument,.matter-stage"),paused=region.classList.toggle("paused");
   motion.setAttribute("aria-pressed",String(paused));motion.setAttribute("aria-label",paused?"Resume motion":"Pause motion");motion.innerHTML=icon(paused?"player-play":"player-pause");
   try{localStorage.setItem("stratum-reduce-motion",String(paused))}catch{}
 }
 const step=event.target.closest("[data-focus-step]");
 if(step){
   focusIndex+=Number(step.dataset.focusStep);
   const shell=document.createElement("div");shell.innerHTML=collectionPanel();
   const panel=step.closest(".instrument");panel.querySelector(".instrument-caption").replaceWith(shell.querySelector(".instrument-caption"));
   panel.querySelector(`[data-focus-step="${step.dataset.focusStep}"]`).focus({preventScroll:true});
   identities(panel.querySelector(".instrument-caption"));
 }
});
