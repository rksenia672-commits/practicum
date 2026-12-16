
import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, CalendarDays, BookOpen, GraduationCap, Users, BarChart3,
  Settings, Search, Bell, Plus, ChevronLeft, ChevronRight, Clock3, MapPin,
  MoreHorizontal, CheckCircle2, Circle, X, Pencil, Trash2, Filter, Menu,
  Sparkles, CalendarCheck, AlertCircle, RefreshCw
} from 'lucide-react';

const API = 'https://studyplan-api-q12t.onrender.com/api';
const today = new Date();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ruDate = (d) => new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(d);
const weekday = (d) => new Intl.DateTimeFormat('ru-RU',{weekday:'long'}).format(d);
const shortDay = (d) => new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(d);
const safeDate = (s) => { const d = new Date(`${String(s).slice(0,10)}T12:00:00`); return Number.isNaN(d.getTime()) ? today : d; };
const time = (s) => String(s || '').slice(0,5);

const nav = [
  {id:'overview',label:'Обзор',icon:LayoutDashboard},
  {id:'schedule',label:'Расписание',icon:CalendarDays},
  {id:'subjects',label:'Предметы',icon:BookOpen},
  {id:'teachers',label:'Преподаватели',icon:Users},
  {id:'analytics',label:'Аналитика',icon:BarChart3},
];

function App(){
  const [page,setPage] = useState('overview');
  const [lessons,setLessons] = useState([]);
  const [subjects,setSubjects] = useState([]);
  const [teachers,setTeachers] = useState([]);
  const [selectedDate,setSelectedDate] = useState(today);
  const [period,setPeriod] = useState('Сегодня');
  const [search,setSearch] = useState('');
  const [statusFilter,setStatusFilter] = useState('Все');
  const [loading,setLoading] = useState(true);
  const [apiError,setApiError] = useState('');
  const [modal,setModal] = useState(false);
  const [editing,setEditing] = useState(null);
  const [mobileNav,setMobileNav] = useState(false);
  const [toast,setToast] = useState('');

  const notify = (msg) => { setToast(msg); window.setTimeout(()=>setToast(''),2800); };

  async function request(path, options={}){
    const response = await fetch(`${API}${path}`, {headers:{'Content-Type':'application/json',...(options.headers||{})},...options});
    const data = await response.json().catch(()=>null);
    if(!response.ok) throw new Error(data?.error || data?.message || `Ошибка запроса (${response.status})`);
    return data;
  }

  async function loadAll(){
    setLoading(true); setApiError('');
    try{
      const [l,s,t] = await Promise.all([request('/lessons'),request('/subjects'),request('/teachers')]);
      setLessons(Array.isArray(l)?l:(l?.data||[]));
      setSubjects(Array.isArray(s)?s:(s?.data||[]));
      setTeachers(Array.isArray(t)?t:(t?.data||[]));
    }catch(e){ setApiError(e.message || 'Не удалось подключиться к серверу'); }
    finally{setLoading(false);}
  }

  useEffect(()=>{loadAll();},[]);

  const dayLessons = useMemo(()=>lessons.filter(l=>String(l.lesson_date).slice(0,10)===iso(selectedDate)).sort((a,b)=>time(a.start_time).localeCompare(time(b.start_time))),[lessons,selectedDate]);
  const upcoming = useMemo(()=>lessons.filter(l=>String(l.lesson_date).slice(0,10)>=iso(today)).sort((a,b)=>(String(a.lesson_date)+time(a.start_time)).localeCompare(String(b.lesson_date)+time(b.start_time))).slice(0,5),[lessons]);
  const completed = lessons.filter(l=>l.status==='Выполнено').length;
  const planned = lessons.filter(l=>l.status==='Предстоит').length;
  const filtered = lessons.filter(l=>{
    const q=search.toLowerCase();
    const matches=[l.title,l.subject,l.teacher,l.classroom].some(v=>String(v||'').toLowerCase().includes(q));
    return matches && (statusFilter==='Все'||l.status===statusFilter);
  }).sort((a,b)=>(String(a.lesson_date)+time(a.start_time)).localeCompare(String(b.lesson_date)+time(b.start_time)));

  async function saveLesson(form){
    try{
      if(editing) await request(`/lessons/${editing.id}`,{method:'PUT',body:JSON.stringify(form)});
      else await request('/lessons',{method:'POST',body:JSON.stringify(form)});
      setModal(false);setEditing(null);await loadAll();notify(editing?'Изменения сохранены':'Занятие добавлено в расписание');
    }catch(e){notify(`Не удалось сохранить: ${e.message}`);}
  }

  async function changeStatus(lesson){
    const next=lesson.status==='Выполнено'?'Предстоит':'Выполнено';
    try{await request(`/lessons/${lesson.id}/status`,{method:'PATCH',body:JSON.stringify({status:next})});await loadAll();notify('Статус занятия обновлён');}
    catch(e){notify(`Ошибка: ${e.message}`);}
  }

  async function deleteLesson(id){
    if(!window.confirm('Удалить это занятие?')) return;
    try{await request(`/lessons/${id}`,{method:'DELETE'});await loadAll();notify('Занятие удалено');}
    catch(e){notify(`Ошибка удаления: ${e.message}`);}
  }

  const openEdit=(lesson)=>{setEditing(lesson);setModal(true);};
  const openAdd=()=>{setEditing(null);setModal(true);};

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'show':''}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap size={23}/></div><div><b>StudyPlan</b><span>учебное пространство</span></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="side-caption">МЕНЮ</div>
      <nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>{setPage(item.id);setMobileNav(false);}}><Icon size={19}/><span>{item.label}</span>{item.id==='schedule'&&<small>{lessons.length}</small>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="tip-card"><div className="tip-icon"><Sparkles size={17}/></div><b>Учись в своём ритме</b><p>Планируй занятия и следи за прогрессом в одном месте.</p></div><button className="nav-item"><Settings size={19}/><span>Настройки</span></button><div className="profile"><div className="avatar">КР</div><div><b>Студент</b><span>Личный кабинет</span></div><MoreHorizontal size={19}/></div></div>
    </aside>
    {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="hamburger" onClick={()=>setMobileNav(true)}><Menu/></button><div className="crumb">Рабочее пространство <span>/</span> <b>{nav.find(n=>n.id===page)?.label||'Обзор'}</b></div><div className="top-actions"><label className="global-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Поиск занятий..."/><kbd>⌘ K</kbd></label><button className="icon-btn" title="Обновить данные" onClick={loadAll}><RefreshCw size={18}/></button><button className="icon-btn notification" title="Уведомления"><Bell size={18}/><i/></button><div className="top-avatar">К</div></div></header>
      <div className="content">
        {apiError&&<div className="error-banner"><AlertCircle size={18}/><div><b>Не удалось загрузить данные</b><span>{apiError}. Проверь подключение к серверу StudyPlan.</span></div><button onClick={loadAll}>Повторить</button></div>}
        {page==='overview'&&<>
          <div className="welcome-row"><div><div className="eyebrow">ТВОЙ УЧЕБНЫЙ ПРОЦЕСС</div><h1>Добро пожаловать! <span className="wave">✦</span></h1><p>Вот что происходит с твоей учёбой сегодня.</p></div><button className="primary-btn" onClick={openAdd}><Plus size={18}/> Добавить занятие</button></div>
          <div className="stats-grid">
            <Stat icon={CalendarCheck} label="Всего занятий" value={lessons.length} note="В расписании" tint="blue"/>
            <Stat icon={Clock3} label="Предстоит" value={planned} note="Запланировано" tint="violet"/>
            <Stat icon={CheckCircle2} label="Выполнено" value={completed} note="Уже пройдено" tint="green"/>
            <Stat icon={BookOpen} label="Предметы" value={subjects.length} note="В учебном плане" tint="orange"/>
          </div>
          <div className="dashboard-grid">
            <section className="panel schedule-panel"><div className="panel-head"><div><h2>Расписание на день</h2><p>{weekday(selectedDate)}, {ruDate(selectedDate)}</p></div><div className="date-arrows"><button onClick={()=>setSelectedDate(d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-1))}><ChevronLeft size={18}/></button><button onClick={()=>setSelectedDate(d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))}><ChevronRight size={18}/></button></div></div><div className="week-strip">{Array.from({length:7},(_,i)=>{const d=new Date(selectedDate);d.setDate(d.getDate()-d.getDay()+1+i);return <button key={iso(d)} className={`week-day ${iso(d)===iso(selectedDate)?'selected':''}`} onClick={()=>setSelectedDate(d)}><span>{shortDay(d)}</span><b>{d.getDate()}</b></button>})}</div><div className="lesson-list">{loading?<div className="empty-state">Загружаем расписание...</div>:dayLessons.length===0?<div className="empty-state"><div className="empty-icon"><CalendarDays/></div><b>На этот день занятий нет</b><span>Можно отдохнуть или запланировать новое занятие.</span><button className="text-action" onClick={openAdd}><Plus size={16}/> Добавить занятие</button></div>:dayLessons.map(l=><LessonRow key={l.id} lesson={l} onStatus={changeStatus} onEdit={openEdit} onDelete={deleteLesson}/>)}</div></section>
            <section className="panel upcoming-panel"><div className="panel-head"><div><h2>Ближайшие занятия</h2><p>Следующие события в расписании</p></div><button className="link-btn" onClick={()=>setPage('schedule')}>Все занятия <ChevronRight size={16}/></button></div><div className="upcoming-list">{upcoming.length?upcoming.map(l=><div className="upcoming-item" key={l.id}><div className="upcoming-date"><b>{safeDate(l.lesson_date).getDate()}</b><span>{new Intl.DateTimeFormat('ru-RU',{month:'short'}).format(safeDate(l.lesson_date)).replace('.','')}</span></div><div className="upcoming-info"><b>{l.title}</b><span>{time(l.start_time)} – {time(l.end_time)} · {l.classroom||'Аудитория не указана'}</span></div><span className={`status-dot ${l.status==='Выполнено'?'done':''}`}/></div>):<div className="empty-mini">Пока нет запланированных занятий</div>}</div><div className="upcoming-footer"><div className="mini-icon"><Sparkles size={17}/></div><span>Небольшие шаги каждый день ведут к большим результатам.</span></div></section>
          </div>
          <section className="panel subjects-panel"><div className="panel-head"><div><h2>Мои предметы</h2><p>Предметы, которые входят в учебный план</p></div><button className="link-btn" onClick={()=>setPage('subjects')}>Все предметы <ChevronRight size={16}/></button></div><div className="subject-grid">{subjects.slice(0,4).map((s,i)=><div className="subject-card" key={s.id}><div className={`subject-symbol color-${i%4}`}><BookOpen size={19}/></div><div><b>{s.name}</b><span>{s.lessons_count??'—'} занятий</span></div></div>)}{!subjects.length&&<div className="empty-mini">Предметы появятся здесь после загрузки данных.</div>}</div></section>
        </>}
        {page==='schedule'&&<><PageTitle title="Расписание" subtitle="Все занятия и учебные события" action={<button className="primary-btn" onClick={openAdd}><Plus size={18}/> Добавить занятие</button>}/><div className="toolbar"><div className="period-tabs">{['Сегодня','Завтра','Неделя','Все'].map(p=><button className={period===p?'chosen':''} onClick={()=>{setPeriod(p);if(p==='Сегодня')setSelectedDate(today);if(p==='Завтра'){const d=new Date();d.setDate(d.getDate()+1);setSelectedDate(d)}}} key={p}>{p}</button>)}</div><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>Все</option><option>Предстоит</option><option>Выполнено</option><option>Отменено</option></select></div><div className="panel table-panel">{filtered.filter(l=>period==='Все'||period==='Неделя'||(period==='Сегодня'?String(l.lesson_date).slice(0,10)===iso(today):String(l.lesson_date).slice(0,10)===iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+1)))).map(l=><LessonRow key={l.id} lesson={l} onStatus={changeStatus} onEdit={openEdit} onDelete={deleteLesson}/>)}{!filtered.length&&<div className="empty-state">Занятий по заданным условиям не найдено.</div>}</div></>}
        {page==='subjects'&&<><PageTitle title="Предметы" subtitle="Список дисциплин учебного плана"/><div className="entity-grid">{subjects.map((s,i)=><div className="panel entity-card" key={s.id}><div className={`subject-symbol color-${i%4}`}><BookOpen/></div><h3>{s.name}</h3><p>{s.description||'Учебная дисциплина'}</p><div className="entity-meta">{s.lessons_count??0} занятий</div></div>)}</div>{!subjects.length&&<div className="panel empty-state">Нет данных о предметах.</div>}</>}
        {page==='teachers'&&<><PageTitle title="Преподаватели" subtitle="Преподавательский состав"/><div className="entity-grid">{teachers.map((t,i)=><div className="panel teacher-card" key={t.id}><div className="teacher-avatar">{String(t.full_name||'П').split(' ').slice(0,2).map(x=>x[0]).join('')}</div><h3>{t.full_name}</h3><p>{t.email||'Преподаватель'}</p><div className="entity-meta">{t.lessons_count??0} занятий</div></div>)}</div>{!teachers.length&&<div className="panel empty-state">Нет данных о преподавателях.</div>}</>}
        {page==='analytics'&&<><PageTitle title="Аналитика" subtitle="Общая картина учебной нагрузки"/><div className="stats-grid"><Stat icon={CalendarCheck} label="Всего занятий" value={lessons.length} note="За весь период" tint="blue"/><Stat icon={CheckCircle2} label="Выполнено" value={completed} note="Успешно завершено" tint="green"/><Stat icon={Clock3} label="Предстоит" value={planned} note="Ожидают выполнения" tint="violet"/><Stat icon={BookOpen} label="Предметы" value={subjects.length} note="В учебном плане" tint="orange"/></div><div className="panel analytics-panel"><h2>Выполнение занятий</h2><p>Соотношение завершённых и запланированных занятий</p><div className="progress-track"><div style={{width:`${lessons.length?completed/lessons.length*100:0}%`}}/></div><div className="progress-legend"><span><i className="legend-green"/> Выполнено: {completed}</span><span><i className="legend-blue"/> Предстоит: {planned}</span></div></div></>}
      </div>
      <footer className="footer">StudyPlan <span>·</span> Планируй учёбу с удовольствием</footer>
    </main>
    {modal&&<LessonModal lesson={editing} subjects={subjects} teachers={teachers} defaultDate={iso(selectedDate)} onClose={()=>{setModal(false);setEditing(null)}} onSave={saveLesson}/>}
    {toast&&<div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>
}

function Stat({icon:Icon,label,value,note,tint}){return <div className="stat-card"><div className={`stat-icon ${tint}`}><Icon size={20}/></div><div className="stat-copy"><span>{label}</span><b>{value}</b><small>{note}</small></div></div>}
function PageTitle({title,subtitle,action}){return <div className="page-title"><div><div className="eyebrow">STUDYPLAN</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
function LessonRow({lesson:l,onStatus,onEdit,onDelete}){return <div className="lesson-row"><button className={`check-control ${l.status==='Выполнено'?'checked':''}`} onClick={()=>onStatus(l)} title="Изменить статус">{l.status==='Выполнено'?<CheckCircle2 size={19}/>:<Circle size={19}/>}</button><div className="lesson-time"><b>{time(l.start_time)}</b><span>{time(l.end_time)}</span></div><div className="lesson-accent"/><div className="lesson-main"><b className={l.status==='Выполнено'?'muted-title':''}>{l.title}</b><span>{l.subject||'Предмет'}{l.teacher?` · ${l.teacher}`:''}</span></div><div className="lesson-room"><MapPin size={14}/>{l.classroom||'—'}</div><span className={`pill-status ${l.status==='Выполнено'?'complete':l.status==='Отменено'?'cancelled':''}`}>{l.status||'Предстоит'}</span><div className="row-actions"><button onClick={()=>onEdit(l)} title="Редактировать"><Pencil size={16}/></button><button onClick={()=>onDelete(l.id)} title="Удалить"><Trash2 size={16}/></button></div></div>}
function LessonModal({lesson,subjects,teachers,defaultDate,onClose,onSave}){
  const [form,setForm]=useState({title:lesson?.title||'',lesson_date:String(lesson?.lesson_date||defaultDate).slice(0,10),start_time:time(lesson?.start_time)||'09:00',end_time:time(lesson?.end_time)||'10:30',description:lesson?.description||'',classroom:lesson?.classroom||'',subject_id:lesson?.subject_id||subjects[0]?.id||'',teacher_id:lesson?.teacher_id||teachers[0]?.id||'',status:lesson?.status||'Предстоит'});
  const update=(k,v)=>setForm(f=>({...f,[k]:v}));
  const submit=(e)=>{e.preventDefault();onSave({...form,subject_id:Number(form.subject_id),teacher_id:Number(form.teacher_id)});};
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className="modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">РАСПИСАНИЕ</div><h2>{lesson?'Редактировать занятие':'Новое занятие'}</h2><p>Заполни информацию о занятии.</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><label className="field full">Название занятия<input required value={form.title} onChange={e=>update('title',e.target.value)} placeholder="Например, Лекция по базам данных"/></label><div className="form-grid"><label className="field">Дата<input type="date" required value={form.lesson_date} onChange={e=>update('lesson_date',e.target.value)}/></label><label className="field">Аудитория<input value={form.classroom} onChange={e=>update('classroom',e.target.value)} placeholder="Например, 322"/></label><label className="field">Начало<input type="time" required value={form.start_time} onChange={e=>update('start_time',e.target.value)}/></label><label className="field">Окончание<input type="time" required value={form.end_time} onChange={e=>update('end_time',e.target.value)}/></label><label className="field">Предмет<select required value={form.subject_id} onChange={e=>update('subject_id',e.target.value)}>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label className="field">Преподаватель<select required value={form.teacher_id} onChange={e=>update('teacher_id',e.target.value)}>{teachers.map(t=><option key={t.id} value={t.id}>{t.full_name}</option>)}</select></label><label className="field full">Статус<select value={form.status} onChange={e=>update('status',e.target.value)}><option>Предстоит</option><option>Выполнено</option><option>Отменено</option></select></label><label className="field full">Описание<textarea rows="3" value={form.description} onChange={e=>update('description',e.target.value)} placeholder="Дополнительная информация..."/></label></div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Отмена</button><button className="primary-btn" type="submit">{lesson?'Сохранить изменения':'Добавить занятие'}</button></div></form></div>
}

export default App;
