const items = [
  ['Главная','⌂'], ['Расписание','▦'], ['Задачи','✓'],
  ['Предметы','▤'], ['Статистика','▥'], ['Настройки','⚙'],
];
export default function Sidebar({ activePage, onNavigate }) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark">S</div><div><b>StudyPlan</b><span>Твой учебный ритм</span></div></div>
    <div className="side-caption">МЕНЮ</div>
    <nav>{items.map(([name,icon])=><button key={name} className={`nav-item ${activePage===name?'active':''}`} onClick={()=>onNavigate(name)}><span className="nav-icon">{icon}</span><span>{name}</span></button>)}</nav>
    <div className="sidebar-spacer" />
    <div className="side-promo"><div className="promo-icon">✦</div><b>Учись эффективнее</b><p>Планируй время и достигай целей.</p></div>
    <div className="profile-mini"><div className="avatar">КР</div><div><b>Ксения Романова</b><span>Студент · ИСТ-37</span></div></div>
  </aside>;
}
