import { useState } from 'react';
export default function AddClassModal({onClose,onAdd,subjects}) {
 const [form,setForm]=useState({subject:'',date:new Date().toISOString().slice(0,10),start:'09:45',end:'11:20',teacher:'',room:''});
 const update=(k,v)=>setForm(p=>({...p,[k]:v}));
 const submit=e=>{e.preventDefault();if(!form.subject.trim()||!form.date||form.start>=form.end)return;onAdd({...form,id:`custom-${Date.now()}`,title:form.subject,subgroup:'Добавлено вручную',isBase:false});};
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">РАСПИСАНИЕ</span><h2>Новое занятие</h2></div><button type="button" className="close-button" onClick={onClose}>×</button></div>
 <label>Предмет<input list="subject-options" value={form.subject} onChange={e=>update('subject',e.target.value)} required placeholder="Название дисциплины"/><datalist id="subject-options">{subjects.map(s=><option key={s} value={s}/>)}</datalist></label>
 <div className="form-two"><label>Дата<input type="date" value={form.date} onChange={e=>update('date',e.target.value)} required/></label><label>Аудитория<input value={form.room} onChange={e=>update('room',e.target.value)} placeholder="Например, 322 (II)"/></label></div>
 <div className="form-two"><label>Начало<input type="time" value={form.start} onChange={e=>update('start',e.target.value)} required/></label><label>Окончание<input type="time" value={form.end} onChange={e=>update('end',e.target.value)} required/></label></div>
 <label>Преподаватель<input value={form.teacher} onChange={e=>update('teacher',e.target.value)} placeholder="Фамилия Имя Отчество"/></label>
 <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Отмена</button><button className="primary-button" type="submit">Сохранить занятие</button></div>
 </form></div>;
}
