/* ==========================================================================
   ZENSTUDY TODO LIST MODULE (ES MODULE)
   ========================================================================== */

import { AppState, sound } from './app.js';

// Dom References
const todoForm = document.getElementById('todoForm');
const todoList = document.getElementById('todoList');
const dashboardTaskList = document.getElementById('dashboardTaskList');
const todoSortSelect = document.getElementById('todoSortSelect');
const filterTabs = document.querySelectorAll('.filter-tab');
const todoAddReminder = document.getElementById('todoAddReminder');
const todoReminderTimeGroup = document.getElementById('todoReminderTimeGroup');
const todoReminderTime = document.getElementById('todoReminderTime');

let activeFilter = 'all';

// Setup Event Listeners
if (todoForm) {
  todoForm.addEventListener('submit', handleAddTask);
}

if (todoSortSelect) {
  todoSortSelect.addEventListener('change', renderTasks);
}

if (todoAddReminder) {
  todoAddReminder.addEventListener('change', (e) => {
    if (e.target.checked) {
      todoReminderTimeGroup.classList.remove('hidden-field');
      todoReminderTime.required = true;
      // Pre-set date 1 hour ahead
      const nextHour = new Date();
      nextHour.setHours(nextHour.getHours() + 1);
      nextHour.setMinutes(0);
      todoReminderTime.value = nextHour.toISOString().slice(0, 16);
    } else {
      todoReminderTimeGroup.classList.add('hidden-field');
      todoReminderTime.required = false;
    }
  });
}

filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.getAttribute('data-filter');
    renderTasks();
  });
});

// Create/Add Task
function handleAddTask(e) {
  e.preventDefault();
  
  const title = document.getElementById('todoTitle').value.trim();
  const subject = document.getElementById('todoSubject').value.trim();
  const priority = document.getElementById('todoPriority').value;
  const dueDate = document.getElementById('todoDueDate').value;
  const setReminder = todoAddReminder.checked;
  const reminderTime = setReminder ? todoReminderTime.value : null;

  if (!title || !subject) return;

  const newTask = {
    id: 'task_' + Date.now(),
    title,
    subject,
    priority,
    dueDate: dueDate || null,
    reminderTime,
    completed: false,
    createdAt: new Date().toISOString()
  };

  AppState.tasks.push(newTask);
  AppState.saveTasks();
  
  // Audio Feedback
  sound.playClick();

  // Reset form
  todoForm.reset();
  todoReminderTimeGroup.classList.add('hidden-field');
  todoReminderTime.required = false;

  // Custom Event for reminder module
  if (setReminder && reminderTime) {
    window.dispatchEvent(new CustomEvent('reminder-scheduled', { detail: newTask }));
  }

  renderTasks();
}

// Complete Toggle
window.toggleTaskComplete = function(taskId) {
  const task = AppState.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    AppState.saveTasks();
    
    if (task.completed) {
      sound.playSuccess();
    } else {
      sound.playClick();
    }
    
    renderTasks();
  }
};

// Delete Task
window.deleteTask = function(taskId) {
  AppState.tasks = AppState.tasks.filter(t => t.id !== taskId);
  AppState.saveTasks();
  sound.playClick();
  renderTasks();
};

// Render Tasks List & Sync Dashboard
export function renderTasks() {
  if (!todoList) return;

  let filtered = [...AppState.tasks];

  // Apply Filter Tab
  if (activeFilter === 'pending') {
    filtered = filtered.filter(t => !t.completed);
  } else if (activeFilter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  }

  // Apply Sorting
  const sortBy = todoSortSelect ? todoSortSelect.value : 'dueDate';
  filtered.sort((a, b) => {
    if (sortBy === 'priority') {
      const weight = { high: 3, medium: 2, low: 1 };
      return weight[b.priority] - weight[a.priority];
    } else if (sortBy === 'subject') {
      return a.subject.localeCompare(b.subject);
    } else {
      // Due Date sorting (nulls go last)
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
  });

  // Main tasks panel rendering
  if (filtered.length === 0) {
    todoList.innerHTML = `
      <div class="card glass-card py-4 text-center">
        <div class="empty-state">
          <i data-lucide="check-circle-2"></i>
          <p>No study tasks matching this filter.</p>
        </div>
      </div>
    `;
    lucide.createIcons();
  } else {
    todoList.innerHTML = filtered.map(task => {
      const dateDisplay = task.dueDate 
        ? `<i data-lucide="calendar"></i> ${new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` 
        : '';
      
      const reminderDisplay = task.reminderTime
        ? `<i data-lucide="bell" class="color-warning"></i> Set`
        : '';

      return `
        <div class="task-item ${task.completed ? 'completed' : ''}" id="task-ui-${task.id}">
          <div class="task-item-left">
            <div class="task-checkbox" onclick="toggleTaskComplete('${task.id}')">
              <i data-lucide="check"></i>
            </div>
            <div class="task-details">
              <span class="task-title">${escapeHTML(task.title)}</span>
              <div class="task-meta">
                <span class="meta-subject">${escapeHTML(task.subject)}</span>
                <span class="badge badge-${task.priority}">${task.priority}</span>
                ${dateDisplay ? `<span class="meta-date">${dateDisplay}</span>` : ''}
                ${reminderDisplay ? `<span class="meta-reminder" title="Reminder set for ${new Date(task.reminderTime).toLocaleString()}">${reminderDisplay}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="task-item-right">
            <button class="btn-icon btn-icon-danger" onclick="deleteTask('${task.id}')" title="Delete Task">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  }

  // Dashboard Mini List syncing (only show 3 pending priority tasks)
  if (dashboardTaskList) {
    const pendingTasks = AppState.tasks.filter(t => !t.completed)
      .sort((a, b) => {
        const weight = { high: 3, medium: 2, low: 1 };
        return weight[b.priority] - weight[a.priority];
      })
      .slice(0, 3);

    if (pendingTasks.length === 0) {
      dashboardTaskList.innerHTML = `
        <div class="empty-state py-3">
          <i data-lucide="check" class="color-success"></i>
          <p class="text-sm">Excellent! No pending focus goals.</p>
        </div>
      `;
      lucide.createIcons();
    } else {
      dashboardTaskList.innerHTML = pendingTasks.map(task => {
        return `
          <div class="task-item">
            <div class="task-item-left">
              <div class="task-checkbox" onclick="toggleTaskComplete('${task.id}')">
                <i data-lucide="check"></i>
              </div>
              <div class="task-details">
                <span class="task-title" style="font-size:0.85rem;">${escapeHTML(task.title)}</span>
                <div class="task-meta">
                  <span class="meta-subject" style="font-size:0.7rem;">${escapeHTML(task.subject)}</span>
                  <span class="badge badge-${task.priority}" style="font-size:0.6rem; padding: 1px 6px;">${task.priority}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
      lucide.createIcons();
    }
  }
}

// Utility escape helper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// Init run
renderTasks();
