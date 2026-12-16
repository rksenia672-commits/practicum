export default function AddClassButton({onClick, label='Добавить занятие'}) { return <button className="primary-button" onClick={onClick}><span>＋</span>{label}</button>; }
