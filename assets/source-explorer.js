let directoryTab="files",ingest=null;
function fsButton(label,action,iconName,primary=false){
 return `<button type="button" class="btn ${primary?"btn-primary":"btn-secondary"}" data-fs="${escape(action)}">${icon(iconName)}${escape(label)}</button>`;
}
function dirTree(parent){
 return w.filesystem.dirs.filter(d=>d.parent===parent&&access(d.id)).map(d=>{
   const current=d.id===folder;
   return `<li><button type="button" class="dir-item" data-act="folder:${d.id}" ${current?'aria-current="location"':""} title="${escape(dirPath(d.id))}">${icon("folder")}<span>${escape(d.name)}</span>${current?icon("chevron-right"):""}</button>${treeChildren(d.id)}</li>`;
 }).join("");
}
function treeChildren(id){const children=dirTree(id);return children?`<ul>${children}</ul>`:""}
function importHistory(id){
 const history=w.filesystem.imports.filter(r=>r.directory===id);
 return history.length?`<div class="import-log">${history.map(r=>`<article><span class="picon">${icon("download")}</span><div><strong>${escape(r.source)}</strong><small>${escape(r.path)} · ${escape(memberName(r.actor))}</small><small>${escape(new Date(r.when).toLocaleString())}</small></div><span>${r.added} added<br><small>${r.skipped} skipped</small></span></article>`).join("")}</div>`:empty("No connector imports in this directory yet.");
}
function fsRows(){
 const docs=w.docs.filter(d=>sourceDir(d)===folder&&d.name.toLowerCase().includes(docQuery.toLowerCase()));
 if(!docs.length)return empty(docQuery?"No files match this search.":"This directory is empty.");
 return `<div class="tablewrap"><table><thead><tr><th>File name</th><th>Source</th><th>Added by</th></tr></thead><tbody>${docs.slice(0,docLimit).map(d=>`<tr><td><button class="textbtn file-open" data-act="doc:${d.id}">${icon("file-text")}<span>${escape(d.name)}</span></button></td><td>${escape(d.source)}</td><td>${escape(memberName(d.owner))}</td></tr>`).join("")}</tbody></table></div><div class="row between panelbody"><small>${Math.min(docs.length,docLimit)} of ${docs.length} files</small>${docs.length>docLimit?act("Show more","more-docs","chevron-down"):""}</div>`;
}
function directoryPage(){
 const d=dirById(folder),canWrite=writable(folder),canManage=access(folder)===3;
 const path=dirPath(folder),isShared=path.startsWith("/shared/");
 const actions=(directoryOptions(2).length?fsButton("Import from connector","import","plug",true):"")+(canWrite?act("Upload files","upload","upload"):"");
 const subdirs=w.filesystem.dirs.filter(item=>item.parent===folder&&access(item.id));
 return collectionIntro("Sources","Import collections into home and shared directories. Each directory controls who can read, write and manage its files.",actions)+
 `<div class="filesystem"><aside class="directory-tree"><header><span class="fs-label">Workspace root</span><strong>${icon("stack-2")} ${escape(w.name)}</strong></header><nav aria-label="Workspace directories"><h2>/home</h2><ul>${dirTree("/home")}</ul><div class="branch-head"><h2>/shared</h2>${actorAdmin()?`<button class="iconbtn" data-fs="new-shared" aria-label="Create shared directory">${icon("plus")}</button>`:""}</div><ul>${dirTree("/shared")}</ul></nav><button class="identity-switch" data-fs="identity"><span class="avatar">${escape(initials(memberName(actorID())))}</span><span><small>Viewing as</small><strong>${escape(memberName(actorID()))}</strong></span>${icon("chevron-down")}</button></aside>
 <section class="directory-browser"><div class="directory-title"><div><span class="fs-label">${isShared?"Shared directory":"Home directory"} · ${rights[access(folder)]} access</span><h2>${escape(path)}</h2></div>${fsButton(canManage?"Manage access":"View access","access","lock")}</div>
 <div class="dir-tools"><div class="fs-tabs">${[["files","Files"],["imports","Import history"]].map(([key,label])=>`<button data-fs="tab:${key}" aria-pressed="${directoryTab===key}">${label}</button>`).join("")}</div>${canWrite?fsButton("New folder","new-child","folder-plus"):""}</div>
 ${directoryTab==="files"?`<label class="inline-search fs-search">${icon("search")}<input id="docsearch" aria-label="Search this directory" placeholder="Find a file" value="${escape(docQuery)}"></label>${subdirs.length?`<div class="child-folders">${subdirs.map(c=>fsButton(c.name,"open:"+c.id,"folder")).join("")}</div>`:""}<div id="docrows">${fsRows()}</div>`:importHistory(folder)}
 <footer class="directory-footer"><span>${icon("shield-check")} ${canWrite?"Working files":"Read-only for this member"}</span>${canWrite?link("Open pipeline","pipelines","arrow-right","btn-secondary","?owner="+encodeURIComponent(d.id)):""}</footer></section></div>`;
}
function identityDialog(){
 dialog("View as member",`<p>Switch the local preview identity to explore directory permissions.</p>${w.members.map(m=>`<button class="listbtn" data-fs="as:${m.id}"><span class="avatar">${escape(initials(m.name))}</span><span class="grow">${escape(m.name)}</span><small>${escape(m.role)}</small>${icon(m.id===actorID()?"check":"chevron-right")}</button>`).join("")}`);
}
function accessDialog(){
 const d=dirById(folder),manage=access(d.id)===3,child=!d.parent.startsWith("/");
 const choices=rights.map((s,i)=>[i,s]),fallback="Use directory default";
 const row=(name,staticRole,control)=>`<div class="acl-row"><span>${escape(name)}</span>${staticRole?`<strong>${escape(staticRole)}</strong>`:control}</div>`;
 dialog("Directory access",`<div class="path-token">${icon("folder")}<code>${escape(dirPath(d.id))}</code></div><p>Read opens files. Write also permits uploads, imports and processing. Manage also permits access changes. The workspace owner and directory owner retain management rights.</p><form id="directory-acl">
 ${row("Workspace default",manage?"":(d.everyone==null?fallback:rights[d.everyone]),`<select name="everyone" aria-label="Workspace default">${options([...(child?[["inherit","Inherit from parent"]]:[]),...choices.slice(0,3)],d.everyone??"inherit")}</select>`)}
 ${w.members.map(m=>{const fixed=m.role==="Owner"?"Workspace owner":m.id===d.owner?"Directory owner":"";return row(m.name,fixed||(!manage?rights[directoryRights(w,d.id,m.id)]:""),`<select name="grant-${m.id}" aria-label="Access for ${escape(m.name)}">${options([["inherit",fallback],...choices],d.grants[m.id]??"inherit")}</select>`)}).join("")}
 ${manage?formfoot("Save permissions"):""}</form>`);
}
function newDirectory(shared){
 if(shared?!actorAdmin():!writable(folder))return;
 dialog(shared?"New shared directory":"New folder",`<p>${shared?"Create a top-level collection under /shared.":"This folder inherits access from its parent directory."}</p><form id="make-dir" data-parent="${shared?"/shared":folder}">${field("name","Directory name","","text",'required maxlength="64" placeholder="e.g. research"')}${shared?select("everyone","Default member access",[[0,"No access"],[1,"Read"],[2,"Write"]],1):""}<div class="path-token">${icon("folder")}<code>${escape(shared?"/shared":dirPath(folder))}/</code></div>${formfoot("Create directory")}</form>`);
}
function startImport(provider=-1){
 const dirs=directoryOptions(2);if(!dirs.length){notify("A writable directory is required.");return}
 ingest={provider,target:writable(folder)?folder:dirs[0][0],path:"",names:[...importObjects]};
 if(provider>=0)importLocation(provider);else pickProvider();
}
function importSteps(n){return `<nav class="import-steps" aria-label="Import steps">${["Connector","Location","Files"].map((s,i)=>`<span ${i===n?'aria-current="step"':""}>${i+1} · ${s}</span>`).join("")}</nav>`}
function pickProvider(){
 dialog("Import from connector",`${importSteps(0)}<p>Choose the service that holds your collection.</p><div class="provider-list">${providers.map((p,i)=>`<button type="button" data-fs="provider:${i}"><img src="assets/${p[1]}" width="32" height="32" alt=""><span><strong>${escape(p[0])}</strong><small>${escape(p[2])}</small></span>${icon("chevron-right")}</button>`).join("")}</div><p class="subtle">Local preview uses sample objects from each provider.</p>`);
}
function importLocation(i){
 if(!ingest||!providers[i])return;
 if(ingest.provider!==i){ingest.path="";ingest.names=[...importObjects]}
 ingest.provider=i;
 const connections=w.connectors.filter(c=>c.name===providers[i][0]);
 const current=connections.find(c=>c.owner===ingest.target)||connections[0];
 dialog("Choose source and destination",`${importSteps(1)}<div class="provider-lockup"><img src="assets/${providers[i][1]}" width="30" height="30" alt="">${escape(providers[i][0])}</div><form id="import-location">
 ${connections.length?`<label class="field-label">Saved locations<select name="saved" id="import-saved">${options([["","Enter a location"],...connections.map((c,j)=>[j,c.path+" → "+dirPath(c.owner)])],"")}</select></label>`:""}
 ${field("path",i===1?"Site and document library":"Bucket and optional prefix",ingest.path||current?.path||"","text",'required maxlength="180" placeholder="'+(i===1?"Research / Documents":"research-archive/reports")+'"')}${select("destination","Workspace destination",directoryOptions(2),ingest.target)}
 <p class="subtle">Only directories where you can write are listed.</p><p class="form-error" role="alert"></p><div class="actions">${fsButton("Back","pick-provider","arrow-left")}${submit("Preview files","arrow-right")}</div></form>`);
}
function previewImport(){
 dialog("Select files to import",`${importSteps(2)}<div class="import-route"><div><small>Remote collection</small><strong>${escape(providers[ingest.provider][0])}</strong><code>${escape(ingest.path)}</code></div>${icon("arrow-right")}<div><small>Workspace directory</small><code>${escape(dirPath(ingest.target))}</code></div></div><form id="import-files"><fieldset class="object-list"><legend>Sample source files</legend>${importObjects.map((n,i)=>`<label><input type="checkbox" name="objects" value="${i}" ${ingest.names.includes(n)?"checked":""}>${icon("file-text")}<span>${escape(n)}</span></label>`).join("")}</fieldset><p class="subtle">Previously imported objects are skipped in this destination.</p><p class="form-error" role="alert"></p><div class="actions">${fsButton("Back","location","arrow-left")}${submit("Import selected files","download")}</div></form>`);
}
function fsAction(action){
 const [key,id]=action.split(":");
 if(key==="import")startImport(id==null?-1:Number(id));
 if(key==="pick-provider")pickProvider();
 if(key==="provider")importLocation(Number(id));
 if(key==="location"){if(ingest){ingest.names=Array.from(document.querySelectorAll('[name="objects"]:checked'),c=>importObjects[Number(c.value)]);importLocation(ingest.provider)}}
 if(key==="access")accessDialog();
 if(key==="new-shared"||key==="new-child")newDirectory(key==="new-shared");
 if(key==="identity")identityDialog();
 if(key==="as"&&w.members.some(m=>m.id===id)){w.filesystem.actor=id;setFolder(id);activePid=null;reviewID=null;graphPick=0;activeReportPid=null;lastDecisionPid=null;directoryTab="files";ingest=null;rerender("Viewing as "+memberName(id))}
 if(key==="open"&&setFolder(id)){directoryTab="files";rerender()}
 if(key==="tab"){directoryTab=id==="imports"?"imports":"files";render()}
}
function directorySubmit(f,data,val,err){
 if(f.id==="directory-acl"){
   if(access(folder)!==3){err("Manage access is required.");return true}
   const d=dirById(folder),level=val("everyone");
   d.everyone=level==="inherit"&&!d.parent.startsWith("/")?null:Math.max(0,Math.min(2,Number(level)||0));
   for(const m of w.members){if(m.id===d.owner||m.role==="Owner")continue;const v=data.get("grant-"+m.id);if(v==="inherit")delete d.grants[m.id];else if(["0","1","2","3"].includes(v))d.grants[m.id]=Number(v)}
   if(!access(folder))setFolder(actorID());audit("Updated directory permissions");rerender("Directory permissions saved.");return true;
 }
 if(f.id==="make-dir"){
   const parent=f.dataset.parent,name=val("name");
   if(parent==="/shared"?!actorAdmin():!writable(parent)){err("Permission denied.");return true}
   if(!name||name==="."||name===".."||/[\\/\u0000-\u001f]/.test(name)){err("Choose a name without path separators.");return true}
   if(w.filesystem.dirs.some(d=>d.parent===parent&&d.name.toLowerCase()===name.toLowerCase())){err("That directory already exists here.");return true}
   const id=uid();w.filesystem.dirs.push({id,name,parent,owner:actorID(),everyone:parent==="/shared"?Math.min(2,Math.max(0,Number(val("everyone"))||0)):null,grants:{}});
   setFolder(id);directoryTab="files";audit("Created "+dirPath(id));rerender("Directory created.");return true;
 }
 if(f.id==="import-location"&&ingest){
   if(!val("path")||!writable(val("destination"))){err("Enter a remote path and select a writable directory.");return true}
   ingest.path=val("path").replace(/\/+$/,"");ingest.target=val("destination");
   if(!ingest.path){err("Enter a bucket or document library.");return true}previewImport();return true;
 }
 if(f.id==="import-files"&&ingest){
   const names=data.getAll("objects").map(i=>importObjects[Number(i)]).filter(Boolean);
   if(!names.length){err("Select at least one file.");return true}
   try{const result=recordImport(providers[ingest.provider][0],ingest.path,ingest.target,names);setFolder(result.directory);directoryTab="imports";ingest=null;rerender(result.added+" imported · "+result.skipped+" already present.");if(page!=="documents")route("documents","?owner="+encodeURIComponent(result.directory)+"&tab=imports")}catch(error){err(error.message)}
   return true;
 }
 return false;
}
document.addEventListener("click",e=>{const button=e.target.closest("[data-fs]");if(button)fsAction(button.dataset.fs)});
document.addEventListener("change",e=>{
 if(e.target.id!=="import-saved"||e.target.value===""||!ingest)return;
 const c=w.connectors.filter(c=>c.name===providers[ingest.provider][0])[Number(e.target.value)];
 if(c){e.target.form.elements.path.value=c.path;if(writable(c.owner))e.target.form.elements.destination.value=c.owner}
});
