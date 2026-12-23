const API = "/api";
let tasks = [], categories = [], statuses = [], activeFilter = "all", editingId = null;
const $ = (id) => document.getElementById(id);
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path, options={}) {
  const response = await fetch(API + path, {headers:{"Content-Type":"application/json"}, ...options});
  const data = await response.json().catch(()=>({error:"Ошибка ответа сервера"}));
  if(!response.ok) throw new Error(data.error || "Не удалось выполнить запрос");
  return data;
}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2500)}
function dateLabel(value){if(!value)return "";return new Date(value+"T00:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"short"})}
function priorityLabel(p){return ({high:"Высокий приоритет",medium:"Средний приоритет",low:"Низкий приоритет"})[p]||p}
async function load(){
  try{
    const [t,c,s]=await Promise.all([api("/tasks"),api("/categories"),api("/statuses")]);
    tasks=t.items;categories=c.items;statuses=s.items;render();
  }catch(e){$("task-list").innerHTML=`<div class="empty"><b>Не удалось загрузить данные</b>${esc(e.message)}<br>Проверьте подключение к серверу и PostgreSQL.</div>`}
}
function render(){
  const count=(slug)=>tasks.filter(t=>t.status.slug===slug).length;
  $("stat-total").textContent=tasks.length;$("stat-todo").textContent=count("todo");$("stat-progress").textContent=count("in-progress");$("stat-done").textContent=count("done");
  $("nav-total").textContent=tasks.length;$("section-count").textContent=tasks.length;
  $("today-label").textContent=new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
  $("category-list").innerHTML=categories.map(c=>`<div class="category-item"><span class="category-dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</div>`).join("");
  const q=$("search").value.trim().toLowerCase();
  const visible=tasks.filter(t=>(activeFilter==="all"||t.status.slug===activeFilter)&&(!q||t.title.toLowerCase().includes(q)||t.description.toLowerCase().includes(q)));
  $("task-list").innerHTML=visible.length?visible.map(t=>`
    <article class="task-card">
      <div class="task-main"><button class="task-check ${t.status.slug==="done"?"checked":""}" data-complete="${t.id}" title="Отметить выполненной">${t.status.slug==="done"?"✓":""}</button>
        <div><p class="task-title ${t.status.slug==="done"?"completed":""}">${esc(t.title)}</p><p class="task-desc">${esc(t.description||"Без описания")}</p>
          <div class="task-meta"><span class="pill" style="background:${esc(t.category.color)}18;color:${esc(t.category.color)}">${esc(t.category.name)}</span><span class="pill status-${esc(t.status.slug)}">${esc(t.status.name)}</span><span class="priority ${esc(t.priority)}">● ${priorityLabel(t.priority)}</span>${t.due_date?`<span class="pill">◷ ${dateLabel(t.due_date)}</span>`:""}</div>
        </div>
      </div>
      <div class="task-actions"><button class="icon-btn" data-edit="${t.id}" title="Изменить">✎</button><button class="icon-btn" data-delete="${t.id}" title="Удалить">⌫</button></div>
    </article>`).join(""):`<div class="empty"><b>${q||activeFilter!=="all"?"Ничего не найдено":"Пока нет задач"}</b>${q||activeFilter!=="all"?"Попробуйте изменить фильтр или поисковый запрос.":"Добавьте первую задачу, чтобы спланировать свой день."}</div>`;
}
function openModal(task=null){
  editingId=task?.id??null;$("modal-title").textContent=task?"Изменить задачу":"Новая задача";$("form-error").textContent="";
  $("task-title").value=task?.title||"";$("task-description").value=task?.description||"";$("task-date").value=task?.due_date||"";$("task-priority").value=task?.priority||"medium";
  $("task-category").innerHTML=categories.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("");
  $("task-status").innerHTML=statuses.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("");
  if(task){$("task-category").value=task.category.id;$("task-status").value=task.status.id}
  else{$("task-status").value=statuses.find(s=>s.slug==="todo")?.id||statuses[0]?.id}
  $("task-modal").classList.add("open");$("task-title").focus();
}
function closeModal(){$("task-modal").classList.remove("open")}
$("new-task").addEventListener("click",()=>openModal());
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeModal));
$("task-modal").addEventListener("click",e=>{if(e.target===$("task-modal"))closeModal()});
$("task-form").addEventListener("submit",async e=>{
  e.preventDefault();const payload={title:$("task-title").value,description:$("task-description").value,due_date:$("task-date").value||null,priority:$("task-priority").value,category_id:Number($("task-category").value),status_id:Number($("task-status").value)};
  try{await api(editingId?`/tasks/${editingId}`:"/tasks",{method:editingId?"PUT":"POST",body:JSON.stringify(payload)});closeModal();await load();toast(editingId?"Изменения сохранены":"Задача добавлена")}
  catch(err){$("form-error").textContent=err.message}
});
document.addEventListener("click",async e=>{
  const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]"),complete=e.target.closest("[data-complete]");
  if(edit){const task=tasks.find(t=>t.id===Number(edit.dataset.edit));if(task)openModal(task)}
  if(del){const id=Number(del.dataset.delete);if(confirm("Удалить эту задачу?"))try{await api(`/tasks/${id}`,{method:"DELETE"});await load();toast("Задача удалена")}catch(err){toast(err.message)}}
  if(complete){const task=tasks.find(t=>t.id===Number(complete.dataset.complete));const next=task.status.slug==="done"?"todo":"done";const status=statuses.find(s=>s.slug===next);try{await api(`/tasks/${task.id}`,{method:"PUT",body:JSON.stringify({status_id:status.id})});await load();toast(next==="done"?"Отлично! Задача выполнена":"Задача возвращена в список")}catch(err){toast(err.message)}}
});
function setFilter(filter){activeFilter=filter;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));render()}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.filter)));
$("search").addEventListener("input",render);
$("add-category").addEventListener("click",async()=>{const name=prompt("Название новой категории:");if(!name?.trim())return;try{await api("/categories",{method:"POST",body:JSON.stringify({name:name.trim(),color:"#8b5cf6"})});await load();toast("Категория добавлена")}catch(e){toast(e.message)}});
load();
