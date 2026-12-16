export default function SearchBar({ query, onQueryChange, subject, onSubjectChange, subjects }) {
  return <div className="search-row"><label className="search-box"><span>⌕</span><input value={query} onChange={e=>onQueryChange(e.target.value)} placeholder="Поиск занятий и предметов..."/><kbd>Ctrl K</kbd></label><select className="subject-select" value={subject} onChange={e=>onSubjectChange(e.target.value)}><option>Все предметы</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></div>;
}
