'use strict';

// ---------- ストレージ (localStorage) ----------
const STORAGE_KEY = 'todo-app-v1';

const storage = {
  load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },
  save(todos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  },
};

// ---------- 状態 ----------
const state = {
  todos: storage.load(),
  filter: 'all',   // 'all' | 'active' | 'done'
  query: '',       // タスク名の絞り込み文字列
};

// ---------- 操作 ----------
function addTodo(text) {
  state.todos.push({ id: crypto.randomUUID(), text, done: false });
  commit();
}

function removeTodo(id) {
  state.todos = state.todos.filter(t => t.id !== id);
  commit();
}

function toggleTodo(id) {
  const todo = state.todos.find(t => t.id === id);
  if (todo) todo.done = !todo.done;
  commit();
}

function commit() {
  storage.save(state.todos);
  render();
}

// ---------- 絞り込み ----------
function visibleTodos() {
  const q = state.query.trim().toLowerCase();
  return state.todos.filter(t => {
    const byStatus =
      state.filter === 'all' ||
      (state.filter === 'done') === t.done;
    const byName = !q || t.text.toLowerCase().includes(q);
    return byStatus && byName;
  });
}

// ---------- 描画 ----------
const $ = id => document.getElementById(id);

function render() {
  const list = $('list');
  list.textContent = '';

  const shown = visibleTodos();
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'タスクはありません';
    list.append(li);
  }

  for (const t of shown) {
    const li = document.createElement('li');
    li.className = t.done ? 'done' : '';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.done;
    cb.setAttribute('aria-label', '完了にする');
    cb.addEventListener('change', () => toggleTodo(t.id));

    const label = document.createElement('span');
    label.textContent = t.text;

    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = '×';
    del.setAttribute('aria-label', '削除');
    del.addEventListener('click', () => removeTodo(t.id));

    li.append(cb, label, del);
    list.append(li);
  }

  const left = state.todos.filter(t => !t.done).length;
  $('count').textContent = `残り ${left} 件 / 全 ${state.todos.length} 件`;

  document.querySelectorAll('#filters button').forEach(b =>
    b.classList.toggle('active', b.dataset.filter === state.filter));
}

// ---------- イベント ----------
$('add-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('add-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addTodo(text);
});

$('filters').addEventListener('click', e => {
  const f = e.target.dataset.filter;
  if (!f) return;
  state.filter = f;
  render();
});

$('search').addEventListener('input', e => {
  state.query = e.target.value;
  render();
});

render();
