const tabs=['Сегодня','Завтра','Неделя','Месяц'];
export default function ScheduleTabs({activePeriod,onPeriodChange}) { return <div className="period-tabs">{tabs.map(tab=><button key={tab} className={activePeriod===tab?'selected':''} onClick={()=>onPeriodChange(tab)}>{tab}</button>)}</div>; }
