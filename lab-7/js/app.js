(() => {
  const body = document.body;
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const toast = document.getElementById('toast');
  const menu = document.querySelector('.main-nav');
  const menuToggle = document.getElementById('menuToggle');
  let toastTimer;
  function setView(view) {
    body.classList.remove('view-auto', 'view-desktop', 'view-mobile');
    body.classList.add('view-' + view);
    viewButtons.forEach(button => {
      const active = button.dataset.view === view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  let workoutStarted = false;
  const startButton = document.getElementById('startWorkout');
  startButton.addEventListener('click', () => {
    workoutStarted = !workoutStarted;
    startButton.textContent = workoutStarted ? 'Ⅱ Приостановить' : '▶ Начать тренировку';
    document.querySelector('.status-pill').innerHTML = workoutStarted ? '<i></i> Тренировка идёт' : '<i></i> В процессе';
    showToast(workoutStarted ? 'Тренировка началась. Отличная работа!' : 'Тренировка приостановлена.');
  });
  document.getElementById('addWorkout').addEventListener('click', () => showToast('Новая тренировка добавлена в твой план!'));
  document.getElementById('weekButton').addEventListener('click', () => showToast('Показано расписание на ближайшие дни.'));
  document.getElementById('periodButton').addEventListener('click', () => showToast('Сейчас отображается статистика за последний месяц.'));
  menuToggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.textContent = '☰';
  }));
})();
