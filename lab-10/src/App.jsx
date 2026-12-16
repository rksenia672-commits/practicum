import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import SearchBar from './components/SearchBar.jsx';
import ScheduleTabs from './components/ScheduleTabs.jsx';
import AddClassButton from './components/AddClassButton.jsx';
import Calendar from './components/Calendar.jsx';
import ClassCard from './components/ClassCard.jsx';
import AddClassModal from './components/AddClassModal.jsx';
import { buildTermSchedule, subjectControls, TERM_START, TERM_END, addDays, mondayOf, parseKey, toKey, weekTypeFor, weekLabel } from './data/schedule.js';

const baseSchedule=buildTermSchedule();
const todayKey=()=>toKey(new Date());
const fmtDate=key=>new Intl.DateTimeFormat('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parseKey(key));
const fmtShort=key=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'}).format(parseKey(key));
const daysRu=['Понедельник','Вторник','Среда','Четверг','Пятница'];
const defaultTasks=[
 {id:'t1',title:'Подготовить отчёт по базам данных',due:'2026-12-17',priority:'Высокий',done:false},
 {id:'t2',title:'Прочитать главу 5 (React)',due:'2026-12-18',priority:'Низкий',done:false},
 {id:'t3',title:'Подготовить презентацию',due:'2026-12-21',priority:'Средний',done:false},
 {id:'t4',title:'Сдать лабораторную работу',due:'2026-12-22',priority:'Высокий',done:false},
];
const defaultProfile={name:'Романова Ксения Фёдоровна',group:'ИСТ-37',course:'3 курс',faculty:'Факультет управления и права',specialty:'09.03.02 Информационные системы и технологии',profile:'Информационные системы и технологии в цифровом бизнесе',phone:'',email:''};
function load(key,fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{return fallback}}

export default function App(){
 const [activePage,setActivePage]=useState('Главная');
 const [classes,setClasses]=useState(()=>load('studyplan-v2-custom-classes',[]));
 const [attendance,setAttendance]=useState(()=>load('studyplan-v2-attendance',{}));
 const [tasks,setTasks]=useState(()=>load('studyplan-v2-tasks',defaultTasks));
 const [profile,setProfile]=useState(()=>load('studyplan-v2-profile',defaultProfile));
 const [selectedDate,setSelectedDate]=useState(todayKey());
 const [weekStart,setWeekStart]=useState(()=>mondayOf(new Date()));
 const [query,setQuery]=useState(''); const [subjectFilter,setSubjectFilter]=useState('Все предметы');
 const [period,setPeriod]=useState('Неделя'); const [showAddClass,setShowAddClass]=useState(false);
 const [taskInput,setTaskInput]=useState(''); const [taskPriority,setTaskPriority]=useState('Средний'); const [taskDue,setTaskDue]=useState(todayKey());
 const [taskFilter,setTaskFilter]=useState('Все');
 useEffect(()=>localStorage.setItem('studyplan-v2-custom-classes',JSON.stringify(classes)),[classes]);
 useEffect(()=>localStorage.setItem('studyplan-v2-attendance',JSON.stringify(attendance)),[attendance]);
 useEffect(()=>localStorage.setItem('studyplan-v2-tasks',JSON.stringify(tasks)),[tasks]);
 useEffect(()=>localStorage.setItem('studyplan-v2-profile',JSON.stringify(profile)),[profile]);
 const allClasses=useMemo(()=>[...baseSchedule,...classes].sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)),[classes]);
 const subjectNames=useMemo(()=>[...new Set(allClasses.map(c=>c.subject))].sort((a,b)=>a.localeCompare(b,'ru')),[allClasses]);
 const visibleClasses=useMemo(()=>allClasses.filter(c=>(subjectFilter==='Все предметы'||c.subject===subjectFilter)&&(`${c.title} ${c.subject} ${c.teacher} ${c.room}`.toLowerCase().includes(query.toLowerCase()))),[allClasses,subjectFilter,query]);
 const today=todayKey(); const todaysClasses=allClasses.filter(c=>c.date===today).sort((a,b)=>a.start.localeCompare(b.start));
 const weekDays=Array.from({length:5},(_,i)=>addDays(weekStart,i));
 const weekClasses=visibleClasses.filter(c=>c.date>=toKey(weekStart)&&c.date<=toKey(addDays(weekStart,4)));
 const selectedDayClasses=visibleClasses.filter(c=>c.date===selectedDate).sort((a,b)=>a.start.localeCompare(b.start));
 const toggleAttendance=(id,checked)=>setAttendance(prev=>({...prev,[id]:checked}));
 const addClass=item=>{setClasses(prev=>[...prev,item]);setSelectedDate(item.date);setWeekStart(mondayOf(parseKey(item.date)));setShowAddClass(false);};
 const addTask=e=>{e.preventDefault();if(!taskInput.trim())return;setTasks(prev=>[{id:`task-${Date.now()}`,title:taskInput.trim(),due:taskDue,priority:taskPriority,done:false},...prev]);setTaskInput('');};
 const taskCounts={all:tasks.length,done:tasks.filter(t=>t.done).length,open:tasks.filter(t=>!t.done).length};
 const stats=useMemo(()=>{
  const rangeStart=TERM_START,rangeEnd=TERM_END;
  const completed=allClasses.filter(c=>attendance[c.id]&&c.date>=rangeStart&&c.date<=today&&c.date<=rangeEnd);
  const todayDone=completed.filter(c=>c.date===today).length;
  const monday=toKey(mondayOf(new Date())); const sunday=toKey(addDays(mondayOf(new Date()),6));
  const weekDone=completed.filter(c=>c.date>=monday&&c.date<=sunday).length;
  const weekTotal=allClasses.filter(c=>c.date>=monday&&c.date<=sunday).length;
  const total=allClasses.filter(c=>c.date>=rangeStart&&c.date<=today&&c.date<=rangeEnd).length;
  const pct=total?Math.round(completed.length/total*100):0;
  return {completed:completed.length,total,pct,todayDone,todayTotal:todaysClasses.length,weekDone,weekTotal};
 },[allClasses,attendance,today,todaysClasses.length]);
 const goPeriod=p=>{setPeriod(p);if(p==='Сегодня')setSelectedDate(today);if(p==='Завтра')setSelectedDate(toKey(addDays(new Date(),1)));if(p==='Неделя')setWeekStart(mondayOf(parseKey(selectedDate)));};
 const moveWeek=amount=>{const next=addDays(weekStart,amount*7);setWeekStart(next);setSelectedDate(toKey(next));};
 const goCurrentWeek=()=>{const current=mondayOf(new Date());setWeekStart(current);setSelectedDate(today);};
 const weekType=weekTypeFor(weekStart);
 const dayGreeting=new Date().getHours()<12?'Доброе утро':new Date().getHours()<18?'Добрый день':'Добрый вечер';
 const pageHeader=activePage==='Главная'?`${dayGreeting}, Ксения!`:activePage;
 const pageDescription=activePage==='Главная'?'Твой учебный план на сегодня — всё важное под рукой.':'Управляй учебным временем и отслеживай свой прогресс.';
 const taskRows=tasks.filter(t=>taskFilter==='Все'||(taskFilter==='Активные'&&!t.done)||(taskFilter==='Выполненные'&&t.done)).sort((a,b)=>a.due.localeCompare(b.due));

 return <div className="app-shell"><Sidebar activePage={activePage} onNavigate={setActivePage}/><main className="main-area">
  <header className="topbar"><div className="breadcrumb">StudyPlan <span>/</span><b>{activePage}</b></div><div className="topbar-right"><span className="top-date">{new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long'}).format(new Date())}</span><div className="avatar small-avatar">КР</div></div></header>
  <div className="content-wrap">
   <section className="welcome-row"><div><div className="eyebrow">ТВОЁ УЧЕБНОЕ ПРОСТРАНСТВО</div><h1>{pageHeader}</h1><p>{pageDescription}</p></div><div className="welcome-illustration"><div className="sun">✦</div><div className="book-stack"><i/><i/><i/></div></div></section>
   {activePage==='Главная'&&<>
    <div className="home-summary"><div className="summary-icon">▦</div><div><span>СЕГОДНЯ · {new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(new Date())}</span><strong>{todaysClasses.length} {todaysClasses.length===1?'занятие':todaysClasses.length>=2&&todaysClasses.length<=4?'занятия':'занятий'}</strong><small>{todaysClasses.length?`Отмечено посещений: ${todaysClasses.filter(c=>attendance[c.id]).length}`:'Сегодня можно посвятить время самостоятельной работе'}</small></div></div>
    <div className="dashboard-grid home-grid"><section className="panel"><div className="section-title"><div><span className="eyebrow">ПЛАН НА ДЕНЬ</span><h2>Сегодняшнее расписание</h2><p>{fmtDate(today)}</p></div><button className="text-button" onClick={()=>{setActivePage('Расписание');setWeekStart(mondayOf(new Date()));setPeriod('Неделя');}}>Вся неделя →</button></div>
     {todaysClasses.length?<div className="class-list">{todaysClasses.map(c=><ClassCard key={c.id} item={c} attended={attendance[c.id]} onAttendanceChange={toggleAttendance}/>)}</div>:<div className="empty-state compact-empty"><div>☀</div><b>На сегодня занятий нет</b><p>Можно отдохнуть или заняться самостоятельной работой.</p></div>}
    </section><div className="right-column"><section className="panel next-panel"><div className="panel-heading"><div><h3>Ближайшие задачи</h3><p>{taskCounts.open} осталось выполнить</p></div><button className="text-button" onClick={()=>setActivePage('Задачи')}>Все задачи →</button></div>{tasks.filter(t=>!t.done).slice(0,4).map(t=><div className="task-mini" key={t.id}><span className="task-mini-dot"/><div><b>{t.title}</b><small>{fmtShort(t.due)}</small></div><em className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</em></div>)}</section><Calendar classes={allClasses} selectedDate={selectedDate} onSelectDate={d=>{setSelectedDate(d);setWeekStart(mondayOf(parseKey(d)));setActivePage('Расписание');}} compact/></div></div>
   </>}

   {activePage==='Расписание'&&<>
    <div className="schedule-toolbar"><div className="week-switch"><button onClick={()=>moveWeek(-1)}>‹</button><div><b>{fmtShort(toKey(weekStart))} — {fmtShort(toKey(addDays(weekStart,4)))}</b><span>{weekLabel(weekType)} · 2026</span></div><button onClick={()=>moveWeek(1)}>›</button><button className="today-button" onClick={goCurrentWeek}>Текущая неделя</button></div><AddClassButton onClick={()=>setShowAddClass(true)}/></div>
    <SearchBar query={query} onQueryChange={setQuery} subject={subjectFilter} onSubjectChange={setSubjectFilter} subjects={subjectNames}/>
    <div className="schedule-view-tabs"><ScheduleTabs activePeriod={period} onPeriodChange={goPeriod}/></div>
    <div className="schedule-layout"><section className="panel week-panel"><div className="panel-heading"><div><h2>{period==='Неделя'?'Расписание на неделю':period==='Месяц'?'Расписание за месяц':period==='Сегодня'?'Расписание на сегодня':'Расписание на завтра'}</h2><p>Отметь посещённые занятия галочкой</p></div><span className={`week-badge ${weekType}`}>{weekLabel(weekType)}</span></div>
     {period==='Неделя'?<div className="week-days">{weekDays.map((day,i)=>{const key=toKey(day),dayRows=weekClasses.filter(c=>c.date===key);return <div className="week-day" key={key}><div className="day-heading"><div><span>{daysRu[i]}</span><b>{fmtShort(key)}</b></div><small>{dayRows.length} пар</small></div>{dayRows.length?<div className="class-list">{dayRows.map(c=><ClassCard key={c.id} item={c} attended={attendance[c.id]} onAttendanceChange={toggleAttendance} onDelete={c.isBase?null:id=>setClasses(prev=>prev.filter(x=>x.id!==id))}/>)}</div>:<div className="day-empty">Занятий нет</div>}</div>})}</div>:<div className="class-list">{(period==='Месяц'?visibleClasses.filter(c=>c.date.slice(0,7)===selectedDate.slice(0,7)):visibleClasses.filter(c=>c.date===selectedDate)).map(c=><ClassCard key={c.id} item={c} attended={attendance[c.id]} onAttendanceChange={toggleAttendance} showDate={period==='Месяц'}/>)}</div>}
    </section><div className="right-column"><Calendar classes={allClasses} selectedDate={selectedDate} onSelectDate={d=>{setSelectedDate(d);setWeekStart(mondayOf(parseKey(d)));}}/><section className="panel selected-day-panel"><h3>{fmtDate(selectedDate)}</h3><p>{weekLabel(weekTypeFor(parseKey(selectedDate)))}</p>{selectedDayClasses.length?selectedDayClasses.map(c=><div className="selected-day-line" key={c.id}><b>{c.start}</b><span>{c.title}</span></div>):<p className="muted-empty">На выбранную дату занятий нет.</p>}</section></div></div>
   </>}

   {activePage==='Задачи'&&<section className="panel tasks-panel"><div className="section-title"><div><span className="eyebrow">ЛИЧНЫЙ СПИСОК</span><h2>Мои задачи</h2><p>{taskCounts.done} из {taskCounts.all} выполнено</p></div><div className="task-progress"><b>{taskCounts.all?Math.round(taskCounts.done/taskCounts.all*100):0}%</b><span>готово</span></div></div>
    <form className="task-add-form" onSubmit={addTask}><input value={taskInput} onChange={e=>setTaskInput(e.target.value)} placeholder="Напиши новую задачу..." required/><input type="date" value={taskDue} onChange={e=>setTaskDue(e.target.value)}/><select value={taskPriority} onChange={e=>setTaskPriority(e.target.value)}><option>Низкий</option><option>Средний</option><option>Высокий</option></select><button className="primary-button">＋ Добавить</button></form>
    <div className="filter-pills">{['Все','Активные','Выполненные'].map(f=><button key={f} className={taskFilter===f?'active':''} onClick={()=>setTaskFilter(f)}>{f}</button>)}</div>
    <div className="task-list">{taskRows.map(t=><div className={`task-row ${t.done?'done':''}`} key={t.id}><label className="task-checkbox"><input type="checkbox" checked={t.done} onChange={e=>setTasks(prev=>prev.map(x=>x.id===t.id?{...x,done:e.target.checked}:x))}/><span/></label><b>{t.title}</b><em className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</em><time>{fmtShort(t.due)}</time><button className="delete-icon" onClick={()=>setTasks(prev=>prev.filter(x=>x.id!==t.id))}>×</button></div>)}{!taskRows.length&&<div className="empty-state"><b>Задач пока нет</b><p>Добавь задачу в поле выше.</p></div>}</div>
   </section>}

   {activePage==='Предметы'&&<section className="panel subjects-panel"><div className="section-title"><div><span className="eyebrow">УЧЕБНЫЙ ПЛАН</span><h2>Предметы и формы контроля</h2><p>Дисциплины из твоего учебного плана</p></div><span className="count-badge">{subjectControls.length} дисциплин</span></div><div className="subject-list">{subjectControls.map((s,i)=><div className="subject-row" key={`${s.name}-${s.control}`}><span className="subject-number">{String(i+1).padStart(2,'0')}</span><div><b>{s.name}</b><small>{subjectNames.some(n=>s.name.includes(n)||n.includes(s.name))?'Есть в расписании':'Указан в списке учебных дисциплин'}</small></div><span className={`control-badge ${s.control.toLowerCase().includes('экзамен')?'exam':s.control.toLowerCase().includes('брк')?'brk':'credit'}`}>{s.control}</span></div>)}</div></section>}

   {activePage==='Статистика'&&<>
    <div className="stats-overview"><div className="stat-card"><span className="stat-label">Посещено занятий</span><strong>{stats.completed}</strong><small>За весь период обучения в расписании</small></div><div className="stat-card"><span className="stat-label">Посещаемость</span><strong>{stats.pct}%</strong><div className="progress-line"><i style={{width:`${stats.pct}%`}}/></div><small>Отмечено от общего числа пар</small></div><div className="stat-card"><span className="stat-label">Сегодня</span><strong>{stats.todayDone}/{stats.todayTotal}</strong><small>Посещено / запланировано</small></div><div className="stat-card"><span className="stat-label">На этой неделе</span><strong>{stats.weekDone}/{stats.weekTotal}</strong><small>Посещено / запланировано</small></div></div>
    <section className="panel stats-panel"><div className="section-title"><div><span className="eyebrow">ПОСЕЩАЕМОСТЬ</span><h2>История посещений</h2><p>Статистика обновляется, когда ты отмечаешь пары в расписании.</p></div></div><div className="stats-note"><span>✓</span><div><b>Как работает учёт</b><p>Открой вкладку «Расписание» и поставь галочку рядом с каждой посещённой парой. Снятие галочки отменяет отметку. Учёт ведётся локально в этом браузере.</p></div></div><div className="attendance-summary"><div><b>{stats.completed}</b><span>Отмечено посещений</span></div><div><b>{stats.total-stats.completed}</b><span>Осталось без отметки</span></div><div><b>{stats.total}</b><span>Всего пар за семестр</span></div></div></section>
   </>}

   {activePage==='Настройки'&&<section className="panel settings-panel"><div className="section-title"><div><span className="eyebrow">ПРОФИЛЬ СТУДЕНТА</span><h2>Личная информация</h2><p>Измени контактные данные — они сохранятся в этом браузере.</p></div></div><form className="settings-form" onSubmit={e=>{e.preventDefault();localStorage.setItem('studyplan-v2-profile',JSON.stringify(profile));alert('Изменения сохранены.')}}>
    <div className="profile-heading"><div className="avatar profile-avatar">КР</div><div><b>{profile.name}</b><span>{profile.course} · группа {profile.group}</span></div></div>
    <div className="form-grid"><label>ФИО<input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))}/></label><label>Группа<input value={profile.group} onChange={e=>setProfile(p=>({...p,group:e.target.value}))}/></label><label>Номер телефона<input type="tel" value={profile.phone} onChange={e=>setProfile(p=>({...p,phone:e.target.value}))} placeholder="+7 (___) ___-__-__"/></label><label>Электронная почта<input type="email" value={profile.email} onChange={e=>setProfile(p=>({...p,email:e.target.value}))} placeholder="name@example.com"/></label><label>Факультет<input value={profile.faculty} onChange={e=>setProfile(p=>({...p,faculty:e.target.value}))}/></label><label>Направление<input value={profile.specialty} onChange={e=>setProfile(p=>({...p,specialty:e.target.value}))}/></label><label className="full-field">Профиль обучения<input value={profile.profile} onChange={e=>setProfile(p=>({...p,profile:e.target.value}))}/></label></div><button className="primary-button">Сохранить изменения</button>
   </form></section>}
   <footer className="page-footer">© 2026 StudyPlan <span>Персональный планировщик учёбы · ИСТ-37</span></footer>
  </div>
 </main>{showAddClass&&<AddClassModal onClose={()=>setShowAddClass(false)} onAdd={addClass} subjects={subjectNames}/>}</div>;
}
