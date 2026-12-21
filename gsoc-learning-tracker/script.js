// GSoC Learning Tracker — all workspace data is stored in this browser.
const STORAGE_KEY = "gsocTrackerData_v1";
const defaultData = {
  modules: [
    {id:1,name:"Python Programming",desc:"Build confidence with core Python syntax and problem solving.",icon:"fa-brands fa-python",progress:65},
    {id:2,name:"Git and GitHub",desc:"Practise commits, branches, issues and pull request workflows.",icon:"fa-brands fa-git-alt",progress:80},
    {id:3,name:"Data Structures",desc:"Understand lists, tuples, sets, dictionaries and common patterns.",icon:"fa-solid fa-diagram-project",progress:35},
    {id:4,name:"JSON",desc:"Read, write, validate and work with structured JSON data.",icon:"fa-solid fa-brackets-curly",progress:45},
    {id:5,name:"SQLite",desc:"Learn database basics, queries and persistent storage.",icon:"fa-solid fa-database",progress:20},
    {id:6,name:"Object-Oriented Programming",desc:"Use classes, objects, inheritance and encapsulation.",icon:"fa-solid fa-cubes",progress:10},
    {id:7,name:"Exception Handling",desc:"Handle errors safely and validate user input.",icon:"fa-solid fa-shield-halved",progress:0},
    {id:8,name:"Application Development",desc:"Bring concepts together in small working applications.",icon:"fa-solid fa-laptop-code",progress:0}
  ],
  tasks: [
    {id:101,title:"Revise Python functions and arguments",due:futureDate(2),done:false,category:"Python"},
    {id:102,title:"Practise Git branching and merge workflow",due:futureDate(3),done:false,category:"Git & GitHub"},
    {id:103,title:"Complete JSON validation exercises",due:futureDate(5),done:false,category:"JSON"},
    {id:104,title:"Review list and dictionary comprehensions",due:futureDate(-1),done:true,category:"Python"}
  ],
  prs: [
    {id:201,title:"Add project README and setup instructions",url:"https://github.com/",status:"Merged"},
    {id:202,title:"Improve input validation in practice app",url:"https://github.com/",status:"Open"}
  ],
  notes: [
    {id:301,title:"Git workflow basics",topic:"Git & GitHub",body:"1. Check status before committing.\\n2. Create a branch for each change.\\n3. Make focused commits with clear messages.\\n4. Push the branch and open a pull request."},
    {id:302,title:"Python practice reminders",topic:"Python",body:"Use meaningful variable names. Break large problems into smaller functions. Test normal, empty and invalid inputs."}
  ]
};
function futureDate(days){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function loadData(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));if(saved)return {...defaultData,...saved}}catch(e){console.warn("Could not load saved tracker data",e)}return structuredClone(defaultData)}
let data=loadData(),taskFilter="all",moduleQuery="",moduleStatus="all",editing=null,toastTimer;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const save=()=>localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const average=()=>Math.round(data.modules.reduce((a,m)=>a+Number(m.progress||0),0)/Math.max(data.modules.length,1));
const dateLabel=d=>d?new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"No deadline";
const notify=msg=>{const t=$("#toast");t.querySelector("span").textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200)};
function render(){renderDashboard();renderModules();renderTasks();renderPRs();renderNotes()}
function renderDashboard(){
 const pct=average(),completed=data.modules.filter(m=>m.progress>=100).length,pending=data.tasks.filter(t=>!t.done).length,merged=data.prs.filter(p=>p.status==="Merged").length;
 $("#overallStat").textContent=pct+"%";$("#overallBar").style.width=pct+"%";$("#overallCaption").textContent="Across "+data.modules.length+" learning modules";
 $("#completedStat").innerHTML=completed+'<span class="stat-total"> / '+data.modules.length+'</span>';$("#pendingStat").textContent=pending;$("#mergedStat").textContent=merged;$("#prCaption").textContent=data.prs.length+" total PRs tracked";$("#taskNavCount").textContent=pending;
 $("#roadmapPreview").innerHTML=data.modules.slice(0,5).map(m=>`<div class="roadmap-row"><span class="roadmap-title">${escapeHTML(m.name)}</span><span class="roadmap-percent">${m.progress}%</span><div class="progress-track"><span style="width:${m.progress}%"></span></div></div>`).join("");
 const upcoming=data.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")).slice(0,3);
 $("#upNext").innerHTML=upcoming.length?`<div class="upnext-list">${upcoming.map(t=>`<div class="upnext-item"><div class="date-box"><strong>${t.due?new Date(t.due+"T00:00:00").getDate():"—"}</strong><small>${t.due?new Date(t.due+"T00:00:00").toLocaleDateString("en-IN",{month:"short"}):"No date"}</small></div><div><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.category||"General")} · ${t.due?dateLabel(t.due):"No deadline"}</small></div></div>`).join("")}</div>`:`<div class="empty-state"><i class="fa-regular fa-circle-check"></i><strong>All caught up</strong><p>Add a task when you're ready for the next step.</p></div>`;
 const acts=[...data.tasks.map(t=>({text:(t.done?"Completed task: ":"Added task: ")+t.title,icon:"fa-list-check",time:t.done?"Completed":"Task"})),...data.prs.map(p=>({text:"Tracking PR: "+p.title,icon:"fa-brands fa-github",time:p.status})),...data.notes.map(n=>({text:"Study note: "+n.title,icon:"fa-note-sticky",time:n.topic}))].slice(-5).reverse();
 $("#recentActivity").innerHTML=acts.length?acts.map(a=>`<div class="activity-item"><span class="activity-icon"><i class="${a.icon}"></i></span><div><strong>${escapeHTML(a.text)}</strong><small>${escapeHTML(a.time)}</small></div></div>`).join(""):`<div class="empty-state"><strong>Your activity will appear here</strong><p>Start by updating a module or adding a task.</p></div>`;
}
function renderModules(){
 const done=data.modules.filter(m=>m.progress>=100).length;$("#moduleCount").textContent=data.modules.length+" modules";$("#moduleProgressText").textContent=average()+"%";$("#moduleProgressBar").style.width=average()+"%";$("#moduleSummaryCaption").textContent=done+" of "+data.modules.length+" modules completed";
 const query=moduleQuery.trim().toLowerCase();
 const filtered=data.modules.filter(m=>{
  const matchesText=!query||m.name.toLowerCase().includes(query)||m.desc.toLowerCase().includes(query);
  const status=m.progress>=100?"completed":m.progress>0?"in-progress":"not-started";
  return matchesText&&(moduleStatus==="all"||status===moduleStatus);
 });
 $("#moduleResultCount").textContent=filtered.length+" of "+data.modules.length+" modules";
 $("#moduleGrid").innerHTML=filtered.length?filtered.map(m=>`<article class="module-card"><div class="module-card-top"><span class="module-symbol"><i class="${escapeHTML(m.icon)}"></i></span><span class="status ${m.progress>=100?"done":m.progress>0?"progress":""}">${m.progress>=100?"Completed":m.progress>0?"In progress":"Not started"}</span></div><h3>${escapeHTML(m.name)}</h3><p>${escapeHTML(m.desc)}</p><div class="progress-track"><span style="width:${m.progress}%"></span></div><div class="module-card-bottom"><small>${m.progress}% complete</small><div class="module-controls"><button class="tiny-btn" data-module="${m.id}" data-step="-10" aria-label="Decrease progress">−</button><button class="tiny-btn" data-module="${m.id}" data-step="10">+ 10%</button><button class="tiny-btn" data-module="${m.id}" data-step="100">Done</button></div></div></article>`).join(""):`<div class="empty-state module-empty"><strong>No matching modules</strong><p>Try a different search term or progress filter.</p></div>`;
}
function renderTasks(){
 const filtered=data.tasks.filter(t=>taskFilter==="all"||(taskFilter==="pending"?!t.done:t.done)).sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999"));
 $("#taskResultCount").textContent=filtered.length+" task"+(filtered.length===1?"":"s");
 $("#taskList").innerHTML=filtered.length?filtered.map(t=>`<div class="task-row ${t.done?"completed":""}"><input class="task-check" type="checkbox" data-task-check="${t.id}" ${t.done?"checked":""} aria-label="Mark task complete"><div class="task-info"><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.category||"General")}</small></div><span class="due-date">${dateLabel(t.due)}</span><div class="row-actions"><button class="tiny-btn" data-edit-task="${t.id}" title="Edit"><i class="fa-solid fa-pen"></i></button><button class="tiny-btn" data-delete-task="${t.id}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></div>`).join(""):`<div class="empty-state"><i class="fa-solid fa-clipboard-check"></i><strong>No tasks here</strong><p>Add a task to keep your next steps clear.</p></div>`;
}
function renderPRs(){
 const merged=data.prs.filter(p=>p.status==="Merged").length,open=data.prs.filter(p=>p.status==="Open").length;
 $("#prTotal").textContent=data.prs.length;$("#prMerged").textContent=merged;$("#prOpen").textContent=open;
 $("#prList").innerHTML=data.prs.length?data.prs.map(p=>`<div class="pr-item"><div><div class="pr-name"><i class="fa-brands fa-github"></i>${escapeHTML(p.title)}</div><a class="pr-url" href="${escapeHTML(validURL(p.url))}" target="_blank" rel="noopener">${escapeHTML(p.url)}</a></div><span class="pr-status ${p.status}">${p.status}</span><div class="row-actions"><button class="tiny-btn" data-edit-pr="${p.id}" title="Edit"><i class="fa-solid fa-pen"></i></button><button class="tiny-btn" data-delete-pr="${p.id}" title="Delete"><i class="fa-regular fa-trash-can"></i></button></div></div>`).join(""):`<div class="empty-state"><i class="fa-brands fa-github"></i><strong>No pull requests tracked yet</strong><p>Add a PR when you create one on GitHub.</p></div>`;
}
function validURL(url){try{const u=new URL(url);return ["http:","https:"].includes(u.protocol)?u.href:"#"}catch{return "#"}}
function renderNotes(){
 $("#notesGrid").innerHTML=data.notes.length?data.notes.map(n=>`<article class="note-card"><span class="note-tag">${escapeHTML(n.topic||"General")}</span><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.body)}</p><div class="note-footer"><span>Saved note</span><span class="note-actions"><button class="tiny-btn" data-edit-note="${n.id}"><i class="fa-solid fa-pen"></i></button><button class="tiny-btn" data-delete-note="${n.id}"><i class="fa-regular fa-trash-can"></i></button></span></div></article>`).join(""):`<div class="empty-state"><strong>No notes saved yet</strong><p>Create a note to keep useful concepts close.</p></div>`;
}
function navigate(view){$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+view));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const label={dashboard:"Dashboard",modules:"Learning modules",tasks:"Task manager",prs:"PR tracker",notes:"Study notes",resources:"Resources"}[view]||"Dashboard";$("#crumb").textContent=label;$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"})}
function openModal(type,item=null){
 editing=item?{type,id:item.id}:null;const isEdit=!!item;let title="",fields="";
 const input=(label,name,value="",kind="text",placeholder="")=>`<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${kind}" value="${escapeHTML(value)}" placeholder="${placeholder}" ${name==="title"?"required":""}></div>`;
 if(type==="task"){title=isEdit?"Edit task":"Create a task";fields=input("Task title","title",item?.title||"","text","e.g. Practise Python dictionaries")+input("Category","category",item?.category||"General","text","Python, Git, JSON...")+input("Due date","due",item?.due||"", "date")}
 if(type==="pr"){title=isEdit?"Edit pull request":"Track a pull request";fields=input("PR title","title",item?.title||"","text","e.g. Fix input validation")+input("GitHub PR URL","url",item?.url||"","url","https://github.com/owner/repo/pull/1")+`<div class="field"><label for="f-status">Status</label><select id="f-status" name="status"><option ${item?.status==="Open"?"selected":""}>Open</option><option ${item?.status==="Merged"?"selected":""}>Merged</option><option ${item?.status==="Closed"?"selected":""}>Closed</option></select></div>`}
 if(type==="note"){title=isEdit?"Edit study note":"Create a study note";fields=input("Note title","title",item?.title||"","text","e.g. Python list comprehension")+input("Topic","topic",item?.topic||"General","text","Python, Git, JSON...")+`<div class="field"><label for="f-body">Your notes</label><textarea id="f-body" name="body" required placeholder="Write down the important points...">${escapeHTML(item?.body||"")}</textarea></div>`}
 $("#modalTitle").textContent=title;$("#modalFields").innerHTML=fields;$("#modalBackdrop").classList.add("show");$("#modalBackdrop").setAttribute("aria-hidden","false");setTimeout(()=>$("#modalFields input")?.focus(),50);
}
function closeModal(){$("#modalBackdrop").classList.remove("show");$("#modalBackdrop").setAttribute("aria-hidden","true");editing=null}
$("#itemForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.currentTarget),type=editing?.type||$("#modalTitle").textContent.includes("task")?"task":null;let kind=editing?.type;if(!kind){const title=$("#modalTitle").textContent.toLowerCase();kind=title.includes("pull request")?"pr":title.includes("note")?"note":"task"}const obj=Object.fromEntries(fd.entries());if(kind==="pr"&&obj.url&&!validURL(obj.url).startsWith("http")){notify("Enter a valid http(s) URL");return}
 const arr=kind==="task"?data.tasks:kind==="pr"?data.prs:data.notes; if(editing){const idx=arr.findIndex(x=>x.id===editing.id);if(idx>=0)arr[idx]={...arr[idx],...obj}}else arr.unshift({id:Date.now(),...obj,...(kind==="task"?{done:false}:{})});save();render();closeModal();notify("Changes saved")});
$("#closeModal").onclick=closeModal;$("#cancelModal").onclick=closeModal;$("#modalBackdrop").addEventListener("click",e=>{if(e.target===$("#modalBackdrop"))closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
$("#addTaskBtn").onclick=()=>openModal("task");$("#addPrBtn").onclick=()=>openModal("pr");$("#addNoteBtn").onclick=()=>openModal("note");
document.addEventListener("click",e=>{
 const go=e.target.closest("[data-go]");if(go)navigate(go.dataset.go);
 const nav=e.target.closest("[data-view]");if(nav)navigate(nav.dataset.view);
 const mod=e.target.closest("[data-module]");if(mod){const m=data.modules.find(x=>x.id==mod.dataset.module);if(m){m.progress=Math.max(0,Math.min(100,mod.dataset.step==="100"?100:m.progress+Number(mod.dataset.step)));save();render();notify("Module progress updated")}}
 const editTask=e.target.closest("[data-edit-task]");if(editTask)openModal("task",data.tasks.find(x=>x.id==editTask.dataset.editTask));
 const delTask=e.target.closest("[data-delete-task]");if(delTask&&confirm("Delete this task?")){data.tasks=data.tasks.filter(x=>x.id!=delTask.dataset.deleteTask);save();render();notify("Task deleted")}
 const editPr=e.target.closest("[data-edit-pr]");if(editPr)openModal("pr",data.prs.find(x=>x.id==editPr.dataset.editPr));
 const delPr=e.target.closest("[data-delete-pr]");if(delPr&&confirm("Delete this pull request?")){data.prs=data.prs.filter(x=>x.id!=delPr.dataset.deletePr);save();render();notify("PR deleted")}
 const editNote=e.target.closest("[data-edit-note]");if(editNote)openModal("note",data.notes.find(x=>x.id==editNote.dataset.editNote));
 const delNote=e.target.closest("[data-delete-note]");if(delNote&&confirm("Delete this note?")){data.notes=data.notes.filter(x=>x.id!=delNote.dataset.deleteNote);save();render();notify("Note deleted")}
});
document.addEventListener("change",e=>{if(e.target.matches("[data-task-check]")){const t=data.tasks.find(x=>x.id==e.target.dataset.taskCheck);if(t){t.done=e.target.checked;save();render();notify(t.done?"Task completed":"Task reopened")}}});
$("#taskFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;taskFilter=b.dataset.filter;$(".filter-tab").forEach(x=>x.classList.toggle("active",x===b));renderTasks()});
$("#moduleSearch").addEventListener("input",e=>{moduleQuery=e.target.value;renderModules()});
$("#moduleStatusFilter").addEventListener("change",e=>{moduleStatus=e.target.value;renderModules()});
$("#menuToggle").onclick=()=>$("#sidebar").classList.toggle("open");
$("#themeToggle").onclick=()=>{document.body.classList.toggle("light");const light=document.body.classList.contains("light");$("#themeToggle").innerHTML=light?'<i class="fa-regular fa-sun"></i>':'<i class="fa-regular fa-moon"></i>';localStorage.setItem("gsocTheme",light?"light":"dark")};
if(localStorage.getItem("gsocTheme")==="light"){document.body.classList.add("light");$("#themeToggle").innerHTML='<i class="fa-regular fa-sun"></i>'}
$("#todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});

$("#exportDataBtn").addEventListener("click",()=>{
  const backup={...data,exportedAt:new Date().toISOString()};
  const file=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(file);
  const link=document.createElement("a");
  link.href=url;
  link.download="gsoc-learning-tracker-backup.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  notify("Workspace data exported");
});

render();
