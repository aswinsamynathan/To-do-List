const COLORS = ['#5754e9', '#ff8a65', '#29b89a', '#ffc857', '#e85d75', '#5d9cec'];
const STORAGE_KEY = 'today-planning-tasks';
const input = document.querySelector('#taskInput');
const form = document.querySelector('#taskForm');
const list = document.querySelector('#taskList');
const picker = document.querySelector('#colorPicker');
const newColorButton = document.querySelector('#newColorButton');
let selectedColor = COLORS[0];
let draggedIndex = null;
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || [
  { title: 'Plan the day', color: COLORS[0], done: true },
  { title: 'Deep work session', color: COLORS[1], done: false },
  { title: 'Move your body', color: COLORS[2], done: false },
];

document.querySelector('#dateLabel').textContent = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date());
newColorButton.style.setProperty('--selected-color', selectedColor);

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function updateStats() {
  const done = tasks.filter(task => task.done).length;
  document.querySelector('#doneCount').textContent = `${done} done`;
  document.querySelector('#taskCount').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  document.querySelector('#emptyState').hidden = tasks.length > 0;
}
function render() {
  list.innerHTML = '';
  tasks.forEach((task, index) => {
    const card = document.createElement('article');
    card.className = `task-card${task.done ? ' done' : ''}`;
    card.draggable = true;
    card.style.setProperty('--task-color', task.color);
    card.innerHTML = `<button class="check-button" aria-label="Complete task">${task.done ? '●' : '○'}</button><span class="task-title"></span><button class="task-color" aria-label="Change task color"></button><span class="drag-handle" title="Drag to reorder">⠿</span>`;
    card.querySelector('.task-title').textContent = task.title;
    card.querySelector('.task-color').style.background = task.color;
    card.querySelector('.check-button').addEventListener('click', () => { if (!task.done) card.classList.add('complete-bounce'); task.done = !task.done; save(); render(); });
    card.querySelector('.task-color').addEventListener('click', event => openPicker(event.currentTarget, color => { task.color = color; save(); render(); }));
    card.addEventListener('dragstart', () => { draggedIndex = index; card.classList.add('dragging'); });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('dragover', event => event.preventDefault());
    card.addEventListener('drop', event => { event.preventDefault(); if (draggedIndex === null || draggedIndex === index) return; const [moved] = tasks.splice(draggedIndex, 1); tasks.splice(index, 0, moved); draggedIndex = null; save(); render(); });
    list.appendChild(card);
  });
  updateStats();
}
function openPicker(anchor, onSelect) {
  picker.innerHTML = COLORS.map(color => `<button class="color-dot${color === selectedColor ? ' selected' : ''}" style="background:${color}" data-color="${color}" aria-label="Choose ${color}"></button>`).join('');
  const box = anchor.getBoundingClientRect();
  picker.style.left = `${Math.min(window.innerWidth - 210, Math.max(12, box.left - 115))}px`;
  picker.style.top = `${box.bottom + 8}px`;
  picker.classList.add('open');
  picker.querySelectorAll('.color-dot').forEach(dot => dot.addEventListener('click', () => { selectedColor = dot.dataset.color; newColorButton.style.setProperty('--selected-color', selectedColor); onSelect(selectedColor); picker.classList.remove('open'); }));
}
newColorButton.addEventListener('click', () => openPicker(newColorButton, color => { selectedColor = color; newColorButton.style.setProperty('--selected-color', color); }));
document.addEventListener('click', event => { if (!picker.contains(event.target) && event.target !== newColorButton && !event.target.classList.contains('task-color')) picker.classList.remove('open'); });
form.addEventListener('submit', event => { event.preventDefault(); const title = input.value.trim(); if (!title) return; tasks.unshift({ title, color: selectedColor, done: false }); input.value = ''; save(); render(); input.focus(); });
render();
