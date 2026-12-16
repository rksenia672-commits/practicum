export const TERM_START = '2026-09-01';
export const TERM_END = '2026-12-31';
export const RED_ANCHOR_MONDAY = '2026-12-14';

const common = {
  monday: [
    { slot: 2, subject: 'Делопроизводство', teacher: 'Белякур Ольга Сергеевна', title: 'Делопроизводство' },
    { slot: 3, subject: 'Цифровой маркетинг и продвижение IT-проектов', teacher: 'Белякур Ольга Сергеевна' },
  ],
  tuesday: [
    { slot: 3, subject: 'Инструменты и методы моделирования бизнес-процессов', subgroup: '1 п/г', teacher: 'Релина Наталья Олеговна', room: '513 (I)' },
    { slot: 4, subject: 'Программирование мобильных устройств', subgroup: '1 п/г', teacher: 'Смирнов Владимир Иванович', room: '322 (II)' },
    { slot: 5, subject: 'Технологии программирования и создание WEB приложений', subgroup: '1 п/г', teacher: 'Уржумов Даниил Владимирович', room: '322 (II)' },
  ],
  wednesday: [
    { slot: 5, subject: 'Общая физическая подготовка', teacher: 'Гафитова Наталия Витальевна', room: 'с/з (IV)' },
  ],
  thursday: [
    { slot: 3, subject: 'Современные бизнес-модели и экономический анализ', teacher: 'Собоева Ирина Алексеевна', room: '522 (I)' },
  ],
  friday: [
    { slot: 2, subject: 'Информационно-учетное обеспечение бизнеса', teacher: 'Попова Наталия Николаевна', room: '515 (I)' },
    { slot: 3, subject: 'Инструменты и методы моделирования бизнес-процессов', subgroup: '2 п/г', teacher: 'Репина Наталья Олеговна', room: '513 (I)' },
    { slot: 4, subject: 'Моделирование систем', subgroup: '2 п/г', teacher: 'Ермохина Анастасия Сергеевна', room: '322 (II)' },
  ],
};

export const weekTemplates = {
  red: {
    monday: [
      { ...common.monday[0], room: '440а (I)' },
      { ...common.monday[1], room: '515 (I)' },
      { slot: 4, subject: 'Моделирование систем', subgroup: '1 п/г', teacher: 'Ермохина Анастасия Сергеевна', room: '322 (II)' },
    ],
    tuesday: [...common.tuesday],
    wednesday: [
      { slot: 2, subject: 'Моделирование систем', teacher: 'Дедов Андрей Николаевич', room: '433 (III)' },
      { slot: 3, subject: 'Технологии программирования и создание WEB приложений', teacher: 'Чесноков Сергей Евгеньевич', room: '433 (III)' },
      ...common.wednesday,
    ],
    thursday: [
      { slot: 1, subject: 'Программирование мобильных устройств', subgroup: '2 п/г', teacher: 'Смирнов Владимир Иванович', room: '322 (II)' },
      { slot: 2, subject: 'Технологии программирования и создание WEB приложений', subgroup: '2 п/г', teacher: 'Чесноков Сергей Евгеньевич', room: '322 (II)' },
      ...common.thursday,
      { slot: 4, subject: 'Инструменты и методы моделирования бизнес-процессов', teacher: 'Релина Ольга Михайловна', room: '412 (I)' },
    ],
    friday: [...common.friday],
  },
  blue: {
    monday: [
      { ...common.monday[0], room: '515 (I)' },
      { ...common.monday[1], room: '515 (I)' },
      { slot: 4, subject: 'Технологии программирования и создание WEB приложений', subgroup: '2 п/г', teacher: 'Чесноков Сергей Евгеньевич', room: '116 (II)' },
      { slot: 5, subject: 'Технологии программирования и создание WEB приложений', subgroup: '1 п/г', teacher: 'Уржумов Даниил Владимирович', room: '116 (II)' },
    ],
    tuesday: [...common.tuesday],
    wednesday: [
      { slot: 1, subject: 'Программирование мобильных устройств', teacher: 'Смирнов Владимир Иванович', room: '433 (III)' },
      { slot: 2, subject: 'Моделирование систем', teacher: 'Дедов Андрей Николаевич', room: '433 (III)' },
      { slot: 3, subject: 'Технологии программирования и создание WEB приложений', teacher: 'Чесноков Сергей Евгеньевич', room: '433 (III)' },
      ...common.wednesday,
    ],
    thursday: [
      { slot: 1, subject: 'Программирование мобильных устройств', subgroup: '2 п/г', teacher: 'Смирнов Владимир Иванович', room: '322 (II)' },
      { slot: 2, subject: 'Технологии программирования и создание WEB приложений', subgroup: '2 п/г', teacher: 'Чесноков Сергей Евгеньевич', room: '322 (II)' },
      ...common.thursday,
      { slot: 4, subject: 'Современные бизнес-модели и экономический анализ', teacher: 'Собоева Ирина Алексеевна', room: '412 (I)' },
    ],
    friday: [...common.friday],
  },
};

export const subjectControls = [
  { name: 'Инструменты и методы моделирования бизнес-процессов', control: 'БРК' },
  { name: 'Инструменты и методы моделирования бизнес-процессов', control: 'КР' },
  { name: 'Информационно-учетное обеспечение бизнеса', control: 'Зачёт' },
  { name: 'Моделирование систем', control: 'БРК' },
  { name: 'Программирование мобильных устройств', control: 'Экзамен' },
  { name: 'Современные бизнес-модели и экономический анализ', control: 'Зачёт' },
  { name: 'Технологии программирования и создание WEB приложений', control: 'Экзамен' },
  { name: 'Цифровой маркетинг и продвижение IT-проектов', control: 'Экзамен' },
  { name: 'Элективная дисциплина 1 (Делопроизводство)', control: 'Зачёт' },
  { name: 'Элективные дисциплины по физической культуре и спорту (Общая физическая подготовка)', control: 'Зачёт' },
];

export const standardTimes = {
  1: ['08:00','09:35'], 2: ['09:45','11:20'], 3: ['11:30','13:05'],
  4: ['13:30','15:05'], 5: ['15:15','16:50'], 6: ['17:00','18:35'],
  7: ['18:45','20:20'], 8: ['20:25','21:45'],
};
export const wednesdayTimes = {
  ...standardTimes, 4: ['13:15','14:00'], 5: ['14:30','16:05'],
  6: ['16:15','17:50'], 7: ['18:00','19:35'], 8: ['19:40','21:15'],
};

const pad = n => String(n).padStart(2,'0');
export const toKey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export const parseKey = key => new Date(`${key}T12:00:00`);
export const addDays = (date, n) => { const d = new Date(date); d.setDate(d.getDate()+n); return d; };
export const mondayOf = date => { const d = new Date(date); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; };
export const weekTypeFor = date => {
  const diff = Math.round((mondayOf(date)-parseKey(RED_ANCHOR_MONDAY))/604800000);
  return Math.abs(diff)%2===0 ? 'red' : 'blue';
};
export const weekLabel = type => type === 'red' ? 'Красная неделя' : 'Синяя неделя';

export function buildTermSchedule() {
  const start = parseKey(TERM_START), end = parseKey(TERM_END), result=[];
  const dayKeys = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  for (let d = new Date(start); d <= end; d = addDays(d,1)) {
    const weekday = d.getDay();
    if (weekday === 0 || weekday === 6) continue;
    const type = weekTypeFor(d), dayKey = dayKeys[weekday];
    const rows = weekTemplates[type][dayKey] || [];
    const times = weekday === 3 ? wednesdayTimes : standardTimes;
    rows.forEach((row, index) => {
      const [startTime,endTime] = times[row.slot];
      result.push({
        id: `base-${toKey(d)}-${row.slot}-${index}`,
        date: toKey(d), slot: row.slot, start: startTime, end: endTime,
        subject: row.subject, title: row.title || row.subject,
        subgroup: row.subgroup || '', teacher: row.teacher, room: row.room,
        weekType: type, isBase: true,
      });
    });
  }
  return result;
}
