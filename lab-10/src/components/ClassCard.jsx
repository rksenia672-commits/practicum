export default function ClassCard({item,attended,onAttendanceChange,onDelete,showDate=false}) {
 return <article className={`class-card ${attended?'attended':''}`}>
  <label className="attendance-check" title="Отметить посещение"><input type="checkbox" checked={!!attended} onChange={e=>onAttendanceChange(item.id,e.target.checked)}/><span/></label>
  <div className="class-time"><b>{item.start}</b><span>{item.end}</span></div>
  <div className="class-main"><b>{item.title}</b><div className="class-meta"><span>{item.subgroup||'Занятие'}</span>{item.teacher&&<span>{item.teacher}</span>}{item.room&&<span>Ауд. {item.room}</span>}</div></div>
  {showDate&&<div className="class-date">{new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short'}).format(new Date(item.date+'T12:00:00'))}</div>}
  {onDelete&&<button className="delete-icon" onClick={()=>onDelete(item.id)} title="Удалить занятие">×</button>}
 </article>;
}
