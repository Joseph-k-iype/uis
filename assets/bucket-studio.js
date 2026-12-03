let selectedLayer="bucket", modelExploded=true, modelPaused=false, lastSetupStep=-1;
const layerInfo={
 bucket:["Parent bucket","The workspace contains /home for member directories and /shared for team collections."],
 spaces:["Member spaces","Each member has a private directory under /home. Explicit grants control access to files and processing."],
 governance:["Governance","A release needs human approval and a passing evaluation before the team can use it."],
 products:["Shared products","Approved versions are published here for everyone in the workspace."]
};
function bucketSlug(s){return String(s||"workspace-name").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"workspace-name"}
function setupSteps(){
 return `<nav class="creation-progress" aria-label="Setup progress">${["Workspace","People","Launch"].map((s,i)=>`<span ${i===onStep?'aria-current="step"':""} class="${i<onStep?"finished":""}"><i>${i<onStep?icon("check"):String(i+1).padStart(2,"0")}</i>${s}</span>`).join("")}</nav>`;
}
function modelPanel(){
 const keys=Object.keys(layerInfo),idx=keys.indexOf(selectedLayer);
 return `<section class="model-panel cutaway ${modelPaused?"paused":""} ${modelExploded?"":"assembled"}" data-layer="${selectedLayer}" aria-label="Workspace anatomy">
 <header class="cut-head"><div><span class="technical-label">Workspace anatomy</span><p id="model-path">${escape(bucketSlug(onDraft.name))} /</p></div><button class="model-mode" type="button" data-act="model-pose" aria-label="Switch between exploded and assembled views" aria-pressed="${modelExploded}">${icon("stack-2")}<span>${modelExploded?"Exploded view":"Assembled view"}</span></button></header>
 <div class="cutaway-drawing" role="img" aria-label="Four folded rings represent the bucket, processing spaces, governance and shared releases"><canvas aria-hidden="true"></canvas></div>
 <div class="cut-foot"><div class="cut-caption" aria-live="polite"><div class="cut-count"><b>${String(idx+1).padStart(2,"0")}</b><span>/ 04</span></div><div><h2>${layerInfo[selectedLayer][0]}</h2><p>${layerInfo[selectedLayer][1]}</p></div></div>
 <div class="cut-tools"><div class="cut-layers" aria-label="Explore layers">${keys.map((key,i)=>`<button type="button" data-layer-pick="${key}" aria-pressed="${selectedLayer===key}">${["Bucket","Spaces","Governance","Products"][i]}</button>`).join("")}</div><button class="motion-control" type="button" data-act="model-motion" aria-label="${modelPaused?"Resume model motion":"Pause model motion"}">${icon(modelPaused?"player-play":"player-pause")}</button></div></div></section>`;
}
function spatialOnboard(){
 if(lastSetupStep!==onStep){selectedLayer=["bucket","spaces","products"][onStep];lastSetupStep=onStep}
 const name=onDraft.name;
 const titles=["Create a workspace","Add your people","Launch your workspace"];
 const desc=["Give your team a parent bucket for private home directories and shared collections.","Invite a teammate into the bucket. Each member gets their own home directory for sources and pipelines.","Confirm your workspace and choose where you’d like to start."];
 const fields=[`${field("name","Workspace name",name,"text",'id="bucket-name" required maxlength="60" autocomplete="off" placeholder="e.g. Atlas Research"')}<div class="path-preview">${icon("folder")}<code id="bucket-path">/${escape(bucketSlug(name))}/</code></div>`,
 `${field("email","Member email (optional)",onDraft.email,"email",'placeholder="name@company.com"')}${select("role","Member role",["Editor","Reviewer","Viewer"],onDraft.role)}`,
 `<div class="launch-summary"><strong>${escape(name)}</strong><span>${icon("folder")}/home/alex-morgan</span>${onDraft.email?`<span>${icon("folder")}${escape(onDraft.email)}’s space</span>`:""}</div>${select("entry","Open after creation",[["overview","Workspace map"],["documents","My documents"],["connectors","Source connectors"]],"overview")}`][onStep];
 return `<div class="creation"><header class="creation-bar"><div class="creation-id"><a class="brand" href="index.html">${mark}Stratum</a><span class="bar-rule"></span><button data-act="switch">Workspaces ${icon("chevron-down")}</button></div><a href="index.html" class="exit-setup">${icon("arrow-left")}Exit setup</a></header><div class="creation-layout">
 <section class="creation-form">${setupSteps()}<div class="form-body"><h1 data-od-id="setup-title">${titles[onStep]}<span>.</span></h1><p class="form-deck">${desc[onStep]}</p><form id="onboard">${fields}<div class="setup-submit">${onStep?act("Back","onback","arrow-left"):""}${submit(onStep===2?"Create workspace":"Continue","arrow-right")}</div></form></div>
 <aside class="creation-note">${icon("shield-check")}<div><strong>Governed by default</strong><p>Only reviewed and evaluated outputs reach the shared product shelf.</p></div></aside></section>${modelPanel()}</div>
 <footer class="creation-footer"><span>Stratum / Workspace setup</span><span>Local preview</span></footer></div>`;
}
function bindTopology(){
 const scene=document.querySelector(".cutaway");
 if(!scene)return;
 if(matchMedia("(prefers-reduced-motion:reduce)").matches){scene.classList.add("paused");const control=scene.querySelector(".motion-control");control.hidden=true}
 Cutaway.mount(scene);
 const buttons=Array.from(scene.querySelectorAll("[data-layer-pick]"));
 buttons.forEach((button,i)=>button.addEventListener("click",()=>{
   selectedLayer=button.dataset.layerPick;scene.dataset.layer=selectedLayer;scene.dataset.inspected="true";
   buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
   scene.querySelector(".cut-count b").textContent=String(i+1).padStart(2,"0");
   scene.querySelector(".cut-caption h2").textContent=layerInfo[selectedLayer][0];
   scene.querySelector(".cut-caption p").textContent=layerInfo[selectedLayer][1];
 }));
 const input=document.getElementById("bucket-name");
 input?.addEventListener("input",()=>{const value=bucketSlug(input.value);document.getElementById("model-path").textContent=value+" /";document.getElementById("bucket-path").textContent="/"+value+"/"});
}
