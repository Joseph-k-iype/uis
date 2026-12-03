const rights=["No access","Read","Write","Manage"];
const importObjects=["Collection overview.md","Source inventory.md","Release procedure.md"];
const sourceDir=d=>d.directory||d.owner;
function provisionHomes(space){
 const fs=space.filesystem;
 for(const member of space.members){
   if(fs.dirs.some(d=>d.id===member.id))continue;
   const base=String(member.name).split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"member";
   let name=base,n=2;
   while(fs.dirs.some(d=>d.parent==="/home"&&d.name===name))name=base+"-"+n++;
   fs.dirs.push({id:member.id,name,parent:"/home",owner:member.id,grants:{},everyone:0});
 }
}
function directoryRights(space,id,actor=space.filesystem.actor,seen=new Set()){
 const fs=space.filesystem,d=fs.dirs.find(item=>item.id===id);
 if(!d||seen.has(id)||!space.members.some(m=>m.id===actor))return 0;
 if(space.members.some(m=>m.id===actor&&m.role==="Owner"))return 3;
 seen.add(id);
 const root=d.parent==="/home"||d.parent==="/shared";
 const inherited=root?0:directoryRights(space,d.parent,actor,seen);
 if(!root&&!inherited)return 0;
 if(d.owner===actor)return 3;
 return d.grants[actor]??d.everyone??inherited;
}
function scopedWorkspace(raw){
 raw.filesystem??={actor:(raw.members.find(m=>m.role==="Owner")||raw.members[0]).id,dirs:[],imports:[]};
 const fs=raw.filesystem;
 if(!raw.members.some(m=>m.id===fs.actor))fs.actor=raw.members[0].id;
 provisionHomes(raw);
 if(!fs.initialized){
   fs.dirs.push({id:"shared-team",name:"team-library",parent:"/shared",owner:raw.members.find(m=>m.role==="Owner")?.id||fs.actor,grants:{},everyone:1});
   fs.initialized=true;
 }
 for(const p of raw.pipelines)if(!fs.dirs.some(d=>d.id===p.cfg.source))p.cfg.source=raw.members[0].id;
 const readable=id=>directoryRights(raw,id)>0;
 const filters={
   docs:d=>readable(sourceDir(d)),pipelines:p=>readable(p.cfg.source),
   reviews:r=>{const d=raw.docs.find(d=>d.id===r.doc),p=raw.pipelines.find(p=>p.id===r.pid);return !!d&&!!p&&readable(sourceDir(d))&&readable(p.cfg.source)},
   connectors:c=>readable(c.owner),
   events:e=>raw.members.some(m=>m.id===fs.actor&&m.role==="Owner")||e.actor===fs.actor
 };
 // Visible collections hold references to their records. Collection assignments retain inaccessible records.
 return new Proxy(raw,{
   get(target,key){return Object.hasOwn(filters,key)?target[key].filter(filters[key]):target[key]},
   set(target,key,value){
     target[key]=Object.hasOwn(filters,key)?[...value,...target[key].filter(item=>!filters[key](item))]:value;
     return true;
   }
 });
}
function actorID(){return w.filesystem.actor}
function actorAdmin(){return w.members.some(m=>m.id===actorID()&&m.role==="Owner")}
function access(id){return directoryRights(w,id)}
function dirById(id){return w.filesystem.dirs.find(d=>d.id===id)}
function dirPath(id){
 const d=dirById(id);if(!d)return "/";
 return (d.parent.startsWith("/")?d.parent:dirPath(d.parent))+"/"+d.name;
}
function directoryOptions(min=1){return w.filesystem.dirs.filter(d=>access(d.id)>=min).map(d=>[d.id,dirPath(d.id)])}
function writable(id){return access(id)>=2}
function setFolder(id){
 if(!access(id))return false;
 folder=w.activeSpace=id;docLimit=15;docQuery="";if(typeof focusIndex!=="undefined")focusIndex=0;return true;
}
function recordImport(provider,path,target,selected){
 if(!writable(target))throw Error("Write access is required for the destination.");
 if(!selected.length||!path.trim()||!providers.some(p=>p[0]===provider))throw Error("Choose a source and at least one object.");
 const tag=[provider,path,target].join("|"),docs=[];
 for(const name of [...new Set(selected)]){
   const i=importObjects.indexOf(name);
   if(i<0)throw Error("Unknown source object.");
   if(w.docs.some(d=>sourceDir(d)===target&&d.sync===tag&&d.name===name))continue;
   docs.push({id:uid(),name,owner:actorID(),directory:target,source:provider,remote:path+"/"+name,text:passages[i],sample:true,sync:tag});
 }
 w.docs=[...docs,...w.docs];
 if(!w.connectors.some(c=>c.name===provider&&c.path===path&&c.owner===target))
   w.connectors=[{id:uid(),name:provider,path,owner:target},...w.connectors];
 const receipt={id:uid(),source:provider,path,directory:target,actor:actorID(),when:new Date().toISOString(),names:[...new Set(selected)],added:docs.length,skipped:new Set(selected).size-docs.length};
 w.filesystem.imports.unshift(receipt);
 audit("Imported "+docs.length+" documents · "+provider);
 return receipt;
}
function formAllowed(form,val){
 const id=form.dataset.id;
 if(["invite-form","role-form","rule-form"].includes(form.id))return actorAdmin();
 if(["upload-form","connector-form"].includes(form.id))return writable(val("owner"));
 if(form.id==="source-excerpt"){const d=w.docs.find(d=>d.id===id);return !!d&&writable(sourceDir(d))}
 if(form.id==="newpipe-form")return writable(val("source"));
 if(form.id==="stageform")return writable(w.activeSpace);
 if(form.id==="reject-form"){const r=w.reviews.find(r=>r.id===id);return !!r&&writable(w.pipelines.find(p=>p.id===r.pid)?.cfg.source)}
 return true;
}
function commandAllowed(action,id){
 if(["invite","role","newrule"].includes(action))return actorAdmin();
 if(action==="newpipe")return directoryOptions(2).length>0;
 if(action==="run")return writable(w.activeSpace);
 if(["publish","resume-checkpoint","revise-checkpoint","evalrun"].includes(action))return writable(w.pipelines.find(p=>p.id===id)?.cfg.source);
 if(["approve","reject"].includes(action)){const r=w.reviews.find(r=>r.id===id);return !!r&&writable(w.pipelines.find(p=>p.id===r.pid)?.cfg.source)}
 return true;
}
function applyAccessControls(){
 document.querySelectorAll("[data-act]").forEach(el=>{
   const [action,id]=el.dataset.act.split(":");if(commandAllowed(action,id))return;
   if(el.tagName==="BUTTON"){el.disabled=true;el.title="Additional access is required";el.setAttribute("aria-label",el.textContent.trim()+" · additional access required")}
 });
 if(!writable(w.activeSpace))document.querySelectorAll("#stageform input,#stageform select,#stageform [type=submit]").forEach(el=>el.disabled=true);
}
