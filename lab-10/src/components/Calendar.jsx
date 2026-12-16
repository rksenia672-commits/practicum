import { useEffect, useMemo, useState } from 'react';
import { addDays, parseKey, toKey } from '../data/schedule.js';
const monthNames=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
export default function Calendar({classes=[],selectedDate,onSelectDate,compact=false}) {
  const [shownMonth,setShownMonth]=useState(()=>{const d=parseKey(selectedDate);return new Date(d.getFullYear(),d.getMonth(),1,12)});
  useEffect(()=>{const d=parseKey(selectedDate);setShownMonth(new Date(d.getFullYear(),d.getMonth(),1,12));},[selectedDate]);
  const days=useMemo(()=>{const first=new Date(shownMonth.getFullYear(),shownMonth.getMonth(),1,12);const offset=(first.getDay()+6)%7;const start=addDays(first,-offset);return Array.from({length:42},(_,i)=>addDays(start,i));},[shownMonth]);
  const countByDate=useMemo(()=>classes.reduce((acc,c)=>{acc[c.date]=(acc[c.date]||0)+1;return acc},{}),[classes]);
  return <section className={`panel calendar-panel ${compact?'compact-calendar':''}`}>
    <div className="panel-heading"><div><h3>Календарь</h3><p>Выбери день и посмотри план</p></div><span className="calendar-symbol">▦</span></div>
    <div className="calendar-month"><button onClick={()=>setShownMonth(new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1,12))}>‹</button><b>{monthNames[shownMonth.getMonth()]} {shownMonth.getFullYear()}</b><button onClick={()=>setShownMonth(new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1,12))}>›</button></div>
    <div className="calendar-grid calendar-weekdays">{['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=><span key={x}>{x}</span>)}</div>
    <div className="calendar-grid">{days.map(day=>{const key=toKey(day),outside=day.getMonth()!==shownMonth.getMonth();return <button key={key} className={`calendar-day ${outside?'outside':''} ${selectedDate===key?'chosen':''} ${countByDate[key]?'has-classes':''}`} onClick={()=>onSelectDate(key)}>{day.getDate()}{countByDate[key]>0&&<i/>}</button>})}</div>
  </section>;
}
