// Данные приложения хранятся в массиве объектов.
const categoryEmojis = {
  'Продукты': '🥑',
  'Для дома': '🏠',
  'Красота': '✨',
  'Другое': '📦'
};

const items = [
  { id: 1, name: 'Молоко', category: 'Продукты', bought: false },
  { id: 2, name: 'Хлеб', category: 'Продукты', bought: true },
  { id: 3, name: 'Средство для посуды', category: 'Для дома', bought: false }
];

let currentFilter = 'all';
let nextId = 4;

// Получаем элементы страницы через DOM.
const addForm = document.querySelector('#addForm');
const itemNameInput = document.querySelector('#itemName');
const itemCategorySelect = document.querySelector('#itemCategory');
const shoppingList = document.querySelector('#shoppingList');
const formMessage = document.querySelector('#formMessage');
const emptyState = document.querySelector('#emptyState');
const emptyTitle = document.querySelector('#emptyTitle');
const emptyText = document.querySelector('#emptyText');
const totalCount = document.querySelector('#totalCount');
const boughtCount = document.querySelector('#boughtCount');
const remainingCount = document.querySelector('#remainingCount');
const visibleCount = document.querySelector('#visibleCount');
const progressPercent = document.querySelector('#progressPercent');
const progressFill = document.querySelector('#progressFill');
const filterButtons = document.querySelectorAll('.filter-button');

// Формируем дату для шапки списка.
const dateElement = document.querySelector('#currentDate');
dateElement.textContent = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric'
}).format(new Date());

function showMessage(message, type = 'error') {
  formMessage.textContent = message;
  formMessage.classList.toggle('success', type === 'success');
}

function getVisibleItems() {
  if (currentFilter === 'todo') {
    return items.filter(item => !item.bought);
  }
  if (currentFilter === 'bought') {
    return items.filter(item => item.bought);
  }
  return items;
}

function renderItems() {
  // При каждом изменении состояния заново синхронизируем список с DOM.
  shoppingList.innerHTML = '';
  const visibleItems = getVisibleItems();

  visibleItems.forEach(item => {
    const listItem = document.createElement('li');
    listItem.className = `shopping-item${item.bought ? ' completed' : ''}`;
    listItem.dataset.id = item.id;

    const checkButton = document.createElement('button');
    checkButton.className = 'check-button';
    checkButton.type = 'button';
    checkButton.setAttribute('aria-label', item.bought ? 'Отменить отметку покупки' : 'Отметить купленным');
    checkButton.setAttribute('aria-pressed', String(item.bought));
    checkButton.textContent = item.bought ? '✓' : '';
    checkButton.addEventListener('click', () => toggleItem(item.id));

    const itemMain = document.createElement('div');
    itemMain.className = 'item-main';

    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = item.name;

    const category = document.createElement('span');
    category.className = 'item-category';
    category.textContent = `${categoryEmojis[item.category] || '📦'} ${item.category}`;

    itemMain.append(name, category);

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const status = document.createElement('span');
    status.className = 'item-status';
    status.textContent = item.bought ? 'Куплено' : 'Купить';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = '×';
    deleteButton.setAttribute('aria-label', `Удалить товар: ${item.name}`);
    deleteButton.addEventListener('click', () => deleteItem(item.id));

    actions.append(status, deleteButton);
    listItem.append(checkButton, itemMain, actions);
    shoppingList.append(listItem);
  });

  // Пустое состояние зависит от выбранного фильтра.
  const isEmpty = visibleItems.length === 0;
  emptyState.hidden = !isEmpty;
  if (isEmpty && items.length > 0) {
    emptyTitle.textContent = currentFilter === 'bought' ? 'Пока ничего не куплено' : 'Все товары уже куплены';
    emptyText.textContent = currentFilter === 'bought'
      ? 'Отметь товар как купленный, чтобы он появился здесь.'
      : 'Отлично! В списке не осталось покупок.';
  } else {
    emptyTitle.textContent = 'Пока здесь пусто';
    emptyText.textContent = 'Добавь первый товар — и список начнёт заполняться.';
  }

  updateStatistics();
}

function updateStatistics() {
  const bought = items.filter(item => item.bought).length;
  const remaining = items.length - bought;
  const percent = items.length === 0 ? 0 : Math.round((bought / items.length) * 100);

  totalCount.textContent = items.length;
  boughtCount.textContent = bought;
  remainingCount.textContent = remaining;
  visibleCount.textContent = getVisibleItems().length;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

function addItem(name, category) {
  const normalizedName = name.trim();

  if (!normalizedName) {
    showMessage('Введите название товара — поле не должно быть пустым.');
    itemNameInput.focus();
    return;
  }

  const duplicate = items.some(item => item.name.toLocaleLowerCase('ru-RU') === normalizedName.toLocaleLowerCase('ru-RU'));
  if (duplicate) {
    showMessage('Такой товар уже есть в списке. Проверьте название.');
    itemNameInput.focus();
    return;
  }

  items.push({
    id: nextId++,
    name: normalizedName,
    category,
    bought: false
  });

  currentFilter = 'all';
  updateFilterButtons();
  renderItems();
  addForm.reset();
  itemNameInput.focus();
  showMessage('Товар добавлен в список.', 'success');
}

function toggleItem(id) {
  const item = items.find(entry => entry.id === id);
  if (!item) {
    showMessage('Не удалось найти этот товар.');
    return;
  }
  item.bought = !item.bought;
  renderItems();
}

function deleteItem(id) {
  const itemIndex = items.findIndex(entry => entry.id === id);
  if (itemIndex === -1) {
    showMessage('Не удалось удалить товар: запись не найдена.');
    return;
  }
  items.splice(itemIndex, 1);
  renderItems();
}

function updateFilterButtons() {
  filterButtons.forEach(button => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

// Обработка отправки формы без перезагрузки страницы.
addForm.addEventListener('submit', event => {
  event.preventDefault();
  addItem(itemNameInput.value, itemCategorySelect.value);
});

// Переключение фильтров.
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderItems();
  });
});

// Первоначальное отображение приложения.
renderItems();
