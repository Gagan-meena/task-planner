/**
 * TaskPlanner — Simple, Fast, Offline-First Task Management
 * Features:
 * - LocalStorage persistence
 * - Subtasks with From/To date timelines
 * - Automatic "Failed" status when date has passed & task is incomplete
 * - Toggable comments drawer (Show / Hide)
 * - Toggable Import / Export options menu
 * - Confirmation dialog before clearing completed tasks
 * - Newest first sorting by default
 */

(function () {
  'use strict';

  // Constants & Storage Keys
  const STORAGE_KEY = 'task_planner_v1_tasks';
  const THEME_KEY = 'task_planner_theme';

  // Helper to format ISO Date YYYY-MM-DD
  function getOffsetDateStr(offsetDays = 0) {
    const d = new Date(Date.now() + offsetDays * 86400000);
    return d.toISOString().split('T')[0];
  }

  // Sample tasks for initial experience
  const DEFAULT_TASKS = [
    {
      id: 'sample-task-1',
      title: 'Build & Deploy Task Planner on GitHub Pages',
      priority: 'high',
      fromDate: getOffsetDateStr(0), // Today
      toDate: getOffsetDateStr(2),   // In 2 days
      completed: false,
      createdAt: Date.now() - 1000 * 60 * 15,
      subtasks: [
        { id: 'sub-1', title: 'Create repository on GitHub', fromDate: getOffsetDateStr(0), toDate: getOffsetDateStr(1), completed: true },
        { id: 'sub-2', title: 'Push code files (index.html, style.css, app.js)', fromDate: getOffsetDateStr(0), toDate: getOffsetDateStr(2), completed: false },
        { id: 'sub-3', title: 'Enable GitHub Pages in Settings > Pages', fromDate: getOffsetDateStr(1), toDate: getOffsetDateStr(2), completed: false }
      ],
      comments: [
        {
          id: 'com-1',
          text: 'Tip: GitHub Pages builds directly from your main branch root folder without needing any build tools!',
          createdAt: Date.now() - 1000 * 60 * 10
        }
      ]
    },
    {
      id: 'sample-task-2',
      title: 'Review Weekly Project Goals & Milestones',
      priority: 'normal',
      fromDate: getOffsetDateStr(-4),
      toDate: getOffsetDateStr(-1), // Past due -> Shows Failed status!
      completed: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 3,
      subtasks: [
        { id: 'sub-4', title: 'Check sprint progress', fromDate: getOffsetDateStr(-4), toDate: getOffsetDateStr(-2), completed: true },
        { id: 'sub-5', title: 'Update team backlog', fromDate: getOffsetDateStr(-2), toDate: getOffsetDateStr(-1), completed: false }
      ],
      comments: [
        {
          id: 'com-2',
          text: 'Comments are hidden by default to keep the view neat. Click "Show Comments" anytime to view or add details.',
          createdAt: Date.now() - 1000 * 60 * 60 * 2
        }
      ]
    }
  ];

  // Application State
  let tasks = [];
  let currentFilter = 'all'; // 'all' | 'active' | 'completed' | 'failed'
  let currentSort = 'newest'; // 'newest' | 'oldest' | 'toDate' | 'fromDate' | 'priority' | 'alphabetical'
  let searchQuery = '';
  let draftSubtasks = [];
  const openCommentDrawers = new Set(); // Track which comment drawers are open

  // DOM Elements
  const taskListEl = document.getElementById('taskList');
  const emptyStateEl = document.getElementById('emptyState');
  const emptyMessageEl = document.getElementById('emptyMessage');
  
  // Modal Task Elements
  const taskModalEl = document.getElementById('taskModal');
  const taskFormEl = document.getElementById('taskForm');
  const modalTitleEl = document.getElementById('modalTitle');
  const saveBtnTextEl = document.getElementById('saveBtnText');
  const editingTaskIdEl = document.getElementById('editingTaskId');
  const taskTitleInputEl = document.getElementById('taskTitleInput');
  const taskPriorityInputEl = document.getElementById('taskPriorityInput');
  const taskFromDateInputEl = document.getElementById('taskFromDateInput');
  const taskToDateInputEl = document.getElementById('taskToDateInput');
  const taskCommentsInputEl = document.getElementById('taskCommentsInput');
  const modalSubtasksListEl = document.getElementById('modalSubtasksList');
  const newSubtaskDraftInputEl = document.getElementById('newSubtaskDraftInput');
  const newSubtaskFromDateInputEl = document.getElementById('newSubtaskFromDateInput');
  const newSubtaskToDateInputEl = document.getElementById('newSubtaskToDateInput');
  const addDraftSubtaskBtnEl = document.getElementById('addDraftSubtaskBtn');
  
  // Button Triggers
  const openNewTaskModalBtnEl = document.getElementById('openNewTaskModalBtn');
  const emptyStateAddBtnEl = document.getElementById('emptyStateAddBtn');
  const fabBtnEl = document.getElementById('fabBtn');
  const closeModalBtnEl = document.getElementById('closeModalBtn');
  const cancelModalBtnEl = document.getElementById('cancelModalBtn');
  
  // Search & Filter Elements
  const searchInputEl = document.getElementById('searchInput');
  const clearSearchBtnEl = document.getElementById('clearSearchBtn');
  const filterTabsEls = document.querySelectorAll('.filter-tab');
  const sortSelectEl = document.getElementById('sortSelect');
  const themeToggleBtnEl = document.getElementById('themeToggleBtn');
  
  // Stats Counters
  const statCompletedEl = document.getElementById('statCompleted');
  const statTotalEl = document.getElementById('statTotal');
  const statProgressFillEl = document.getElementById('statProgressFill');
  const countAllEl = document.getElementById('countAll');
  const countActiveEl = document.getElementById('countActive');
  const countCompletedEl = document.getElementById('countCompleted');
  const countFailedEl = document.getElementById('countFailed');
  
  // Options & Dropdown
  const moreOptionsBtnEl = document.getElementById('moreOptionsBtn');
  const moreOptionsMenuEl = document.getElementById('moreOptionsMenu');
  const exportDataBtnEl = document.getElementById('exportDataBtn');
  const importFileInputEl = document.getElementById('importFileInput');
  const clearCompletedBtnEl = document.getElementById('clearCompletedBtn');
  
  // Confirmation Modal
  const confirmModalEl = document.getElementById('confirmModal');
  const confirmModalTitleEl = document.getElementById('confirmModalTitle');
  const confirmModalMessageEl = document.getElementById('confirmModalMessage');
  const closeConfirmModalBtnEl = document.getElementById('closeConfirmModalBtn');
  const cancelConfirmBtnEl = document.getElementById('cancelConfirmBtn');
  const acceptConfirmBtnEl = document.getElementById('acceptConfirmBtn');
  let confirmCallback = null;

  // Toast Container
  const toastContainerEl = document.getElementById('toastContainer');

  // ==========================================
  // Utility Helpers
  // ==========================================
  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  function formatRelativeTime(timestamp) {
    if (!timestamp) return '';
    const now = Date.now();
    const diffSec = Math.floor((now - timestamp) / 1000);

    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function formatDateHuman(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  /**
   * Check if a task has failed (due date passed and not completed)
   */
  function isTaskFailed(task) {
    if (task.completed) return false;
    if (!task.toDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = task.toDate.split('-').map(Number);
    const due = new Date(y, m - 1, d);
    return due < today;
  }

  /**
   * Check if a subtask has failed
   */
  function isSubtaskFailed(subtask) {
    if (subtask.completed) return false;
    if (!subtask.toDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = subtask.toDate.split('-').map(Number);
    const due = new Date(y, m - 1, d);
    return due < today;
  }

  function showToast(message, icon = '✓') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span> <span>${escapeHtml(message)}</span>`;
    toastContainerEl.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.2s, transform 0.2s';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 200);
    }, 2400);
  }

  function showConfirmDialog(title, message, onConfirm) {
    confirmModalTitleEl.textContent = title;
    confirmModalMessageEl.textContent = message;
    confirmCallback = onConfirm;
    confirmModalEl.showModal();
  }

  function closeConfirmDialog() {
    confirmModalEl.close();
    confirmCallback = null;
  }

  // ==========================================
  // LocalStorage Persistence
  // ==========================================
  function loadTasks() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        tasks = JSON.parse(data);
      } else {
        tasks = DEFAULT_TASKS;
        saveTasks();
      }
    } catch (e) {
      console.error('Error reading localStorage:', e);
      tasks = DEFAULT_TASKS;
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      updateStats();
    } catch (e) {
      console.error('Error writing to localStorage:', e);
      showToast('Error saving changes locally', '⚠️');
    }
  }

  // ==========================================
  // Theme Management
  // ==========================================
  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }

  // ==========================================
  // Task Operations & Filtering
  // ==========================================
  function getFilteredAndSortedTasks() {
    let result = tasks.filter(task => {
      const failed = isTaskFailed(task);

      // Status filter
      if (currentFilter === 'active' && (task.completed || failed)) return false;
      if (currentFilter === 'completed' && !task.completed) return false;
      if (currentFilter === 'failed' && !failed) return false;

      // Search query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(q);
        const matchesDates = (task.fromDate && task.fromDate.includes(q)) || (task.toDate && task.toDate.includes(q));
        const matchesSubtasks = task.subtasks && task.subtasks.some(st => st.title.toLowerCase().includes(q));
        const matchesComments = task.comments && task.comments.some(c => c.text.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDates && !matchesSubtasks && !matchesComments) {
          return false;
        }
      }
      return true;
    });

    // Default Sorting: Newest First
    const priorityWeights = { high: 3, normal: 2, low: 1 };

    result.sort((a, b) => {
      if (currentSort === 'newest') {
        return (b.createdAt || 0) - (a.createdAt || 0); // Newest First
      }
      if (currentSort === 'oldest') {
        return (a.createdAt || 0) - (b.createdAt || 0); // Oldest First
      }
      if (currentSort === 'toDate') {
        if (!a.toDate) return 1;
        if (!b.toDate) return -1;
        return a.toDate.localeCompare(b.toDate);
      }
      if (currentSort === 'fromDate') {
        if (!a.fromDate) return 1;
        if (!b.fromDate) return -1;
        return a.fromDate.localeCompare(b.fromDate);
      }
      if (currentSort === 'priority') {
        const pDiff = (priorityWeights[b.priority] || 2) - (priorityWeights[a.priority] || 2);
        if (pDiff !== 0) return pDiff;
        return (b.createdAt || 0) - (a.createdAt || 0);
      }
      if (currentSort === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    return result;
  }

  function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      showToast(task.completed ? 'Task marked complete!' : 'Task set to active');
    }
  }

  function deleteTask(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
      tasks.splice(taskIndex, 1);
      openCommentDrawers.delete(taskId);
      saveTasks();
      renderTasks();
      showToast('Task removed');
    }
  }

  function toggleSubtask(taskId, subtaskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.subtasks) return;
    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      subtask.completed = !subtask.completed;
      saveTasks();
      renderTasks();
    }
  }

  function addSubtask(taskId, title, fromDate = '', toDate = '') {
    const trimmed = title.trim();
    if (!trimmed) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    if (!task.subtasks) task.subtasks = [];

    task.subtasks.push({
      id: generateId(),
      title: trimmed,
      fromDate: fromDate || '',
      toDate: toDate || '',
      completed: false
    });

    saveTasks();
    renderTasks();
    showToast('Subtask added');
  }

  function deleteSubtask(taskId, subtaskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.subtasks) return;
    task.subtasks = task.subtasks.filter(s => s.id !== subtaskId);
    saveTasks();
    renderTasks();
  }

  function addComment(taskId, commentText) {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    if (!task.comments) task.comments = [];

    task.comments.push({
      id: generateId(),
      text: trimmed,
      createdAt: Date.now()
    });

    openCommentDrawers.add(taskId);
    saveTasks();
    renderTasks();
    showToast('Comment added');
  }

  function deleteComment(taskId, commentId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.comments) return;
    task.comments = task.comments.filter(c => c.id !== commentId);
    saveTasks();
    renderTasks();
  }

  // ==========================================
  // Render Views
  // ==========================================
  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const failed = tasks.filter(t => isTaskFailed(t)).length;
    const active = tasks.filter(t => !t.completed && !isTaskFailed(t)).length;

    statCompletedEl.textContent = completed;
    statTotalEl.textContent = total;
    countAllEl.textContent = total;
    countActiveEl.textContent = active;
    countCompletedEl.textContent = completed;
    countFailedEl.textContent = failed;

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    statProgressFillEl.style.width = `${percentage}%`;
  }

  function renderTasks() {
    updateStats();
    const visibleTasks = getFilteredAndSortedTasks();

    if (visibleTasks.length === 0) {
      taskListEl.innerHTML = '';
      emptyStateEl.hidden = false;
      if (searchQuery) {
        emptyMessageEl.textContent = `No tasks matching "${searchQuery}".`;
      } else if (currentFilter === 'active') {
        emptyMessageEl.textContent = 'Awesome! No pending active tasks.';
      } else if (currentFilter === 'completed') {
        emptyMessageEl.textContent = 'No tasks marked as completed yet.';
      } else if (currentFilter === 'failed') {
        emptyMessageEl.textContent = 'Great news! No tasks have failed or passed their deadline.';
      } else {
        emptyMessageEl.textContent = 'Your task list is empty. Click "+ New Task" to begin.';
      }
      return;
    }

    emptyStateEl.hidden = true;

    taskListEl.innerHTML = visibleTasks.map(task => {
      const subtasks = task.subtasks || [];
      const comments = task.comments || [];
      const completedSubtasksCount = subtasks.filter(s => s.completed).length;
      const subtasksPercentage = subtasks.length > 0 ? Math.round((completedSubtasksCount / subtasks.length) * 100) : 0;
      
      const failed = isTaskFailed(task);
      const isDrawerOpen = openCommentDrawers.has(task.id);

      // Date Range string
      let dateRangeBadge = '';
      if (task.fromDate || task.toDate) {
        const fromStr = task.fromDate ? formatDateHuman(task.fromDate) : 'Start';
        const toStr = task.toDate ? formatDateHuman(task.toDate) : 'Open';
        dateRangeBadge = `<span class="badge badge-date-range">🗓️ ${fromStr} → ${toStr}</span>`;
      }

      return `
        <article class="task-card ${task.completed ? 'is-completed' : ''} ${failed ? 'is-failed' : ''}" data-task-id="${task.id}">
          <div class="task-header">
            <!-- Main Task Checkbox -->
            <label class="checkbox-container" title="${task.completed ? 'Mark as active' : 'Mark as completed'}">
              <input type="checkbox" ${task.completed ? 'checked' : ''} class="task-checkbox" data-task-id="${task.id}" />
              <div class="custom-checkbox">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </label>

            <!-- Task Title and Badges -->
            <div class="task-main">
              <div class="task-title-row">
                <h3 class="task-title">${escapeHtml(task.title)}</h3>
                
                <div class="task-actions">
                  <button class="btn btn-icon edit-task-btn" data-task-id="${task.id}" title="Edit task" aria-label="Edit task">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 20h9"/>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                    </svg>
                  </button>
                  <button class="btn btn-icon delete-task-btn" data-task-id="${task.id}" title="Delete task" aria-label="Delete task">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="task-badges">
                ${failed ? '<span class="badge badge-status-failed">❌ Failed (Past Due)</span>' : ''}
                ${task.priority === 'high' ? '<span class="badge badge-priority-high">🔥 High</span>' : ''}
                ${task.priority === 'low' ? '<span class="badge badge-priority-low">🌱 Low</span>' : ''}
                ${dateRangeBadge}
                <span class="badge-time" title="Created ${new Date(task.createdAt).toLocaleString()}">${formatRelativeTime(task.createdAt)}</span>
              </div>
            </div>
          </div>

          <!-- Subtasks Section -->
          ${subtasks.length > 0 || !task.completed ? `
            <div class="subtasks-container">
              ${subtasks.length > 0 ? `
                <div class="subtasks-header">
                  <span>Subtasks (${completedSubtasksCount}/${subtasks.length})</span>
                  <div class="subtasks-progress-wrapper">
                    <div class="subtasks-progress-bar">
                      <div class="subtasks-progress-fill" style="width: ${subtasksPercentage}%"></div>
                    </div>
                    <span>${subtasksPercentage}%</span>
                  </div>
                </div>
                <ul class="subtask-list">
                  ${subtasks.map(st => {
                    const stFailed = isSubtaskFailed(st);
                    let stDateStr = '';
                    if (st.fromDate || st.toDate) {
                      const f = st.fromDate ? formatDateHuman(st.fromDate) : 'Start';
                      const t = st.toDate ? formatDateHuman(st.toDate) : 'Open';
                      stDateStr = `<span class="subtask-date-pill">${f} → ${t}</span>`;
                    }

                    return `
                      <li class="subtask-item ${st.completed ? 'is-completed' : ''} ${stFailed ? 'is-failed' : ''}">
                        <div class="subtask-left">
                          <label class="checkbox-container">
                            <input type="checkbox" ${st.completed ? 'checked' : ''} class="subtask-checkbox" data-task-id="${task.id}" data-subtask-id="${st.id}" />
                            <div class="custom-checkbox">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            </div>
                          </label>
                          <div class="subtask-info">
                            <span class="subtask-title">${escapeHtml(st.title)}</span>
                            ${stDateStr}
                            ${stFailed ? '<span class="subtask-failed-badge">❌ Failed</span>' : ''}
                          </div>
                        </div>
                        <button class="btn delete-subtask-btn" data-task-id="${task.id}" data-subtask-id="${st.id}" title="Remove subtask" aria-label="Remove subtask">
                          &times;
                        </button>
                      </li>
                    `;
                  }).join('')}
                </ul>
              ` : ''}

              <!-- Inline Quick Add Subtask -->
              <form class="quick-add-subtask-form" data-task-id="${task.id}">
                <div class="quick-add-subtask-row">
                  <input type="text" class="quick-subtask-input" placeholder="+ Add subtask..." maxlength="150" autocomplete="off" />
                  <button type="submit" class="btn btn-secondary btn-sm">Add</button>
                </div>
                <div class="quick-add-dates-row">
                  <span>Timeline (optional):</span>
                  <input type="date" class="quick-date-input quick-from-date" title="Subtask Start (From)" />
                  <span>→</span>
                  <input type="date" class="quick-date-input quick-to-date" title="Subtask Due (To)" />
                </div>
              </form>
            </div>
          ` : ''}

          <!-- Hidden Comments / Notes (Toggle on Click) -->
          <div class="comments-toggle-wrapper">
            <button type="button" class="comments-toggle-btn ${isDrawerOpen ? 'is-active' : ''}" data-task-id="${task.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span>${isDrawerOpen ? 'Hide Comments' : 'Show Comments'}</span>
              <span class="comments-count-pill">${comments.length}</span>
              <svg class="comments-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>

            <!-- Expandable Drawer (Controlled by isDrawerOpen) -->
            <div class="comments-drawer" data-task-id="${task.id}" ${isDrawerOpen ? '' : 'hidden'}>
              ${comments.length > 0 ? `
                <ul class="comment-list">
                  ${comments.map(c => `
                    <li class="comment-item">
                      <div class="comment-header">
                        <span>${formatRelativeTime(c.createdAt)}</span>
                        <button type="button" class="btn comment-delete-btn" data-task-id="${task.id}" data-comment-id="${c.id}" title="Delete comment" aria-label="Delete comment">
                          &times;
                        </button>
                      </div>
                      <div class="comment-text">${escapeHtml(c.text)}</div>
                    </li>
                  `).join('')}
                </ul>
              ` : `
                <p style="font-size: 0.8rem; color: var(--text-muted); text-align: center; margin: 0.25rem 0;">No comments or notes yet.</p>
              `}

              <!-- Add Comment Input -->
              <form class="add-comment-form" data-task-id="${task.id}">
                <input type="text" class="add-comment-input" placeholder="Write a note or comment..." maxlength="500" autocomplete="off" />
                <button type="submit" class="btn btn-primary btn-sm">Post</button>
              </form>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ==========================================
  // Modal Handling (Create / Edit Task)
  // ==========================================
  function openModal(taskToEdit = null) {
    taskFormEl.reset();
    draftSubtasks = [];

    if (taskToEdit) {
      modalTitleEl.textContent = 'Edit Task';
      saveBtnTextEl.textContent = 'Save Changes';
      editingTaskIdEl.value = taskToEdit.id;
      taskTitleInputEl.value = taskToEdit.title || '';
      taskPriorityInputEl.value = taskToEdit.priority || 'normal';
      taskFromDateInputEl.value = taskToEdit.fromDate || '';
      taskToDateInputEl.value = taskToEdit.toDate || '';
      taskCommentsInputEl.value = '';
      draftSubtasks = (taskToEdit.subtasks || []).map(s => ({ ...s }));
    } else {
      modalTitleEl.textContent = 'Add New Task';
      saveBtnTextEl.textContent = 'Add Task';
      editingTaskIdEl.value = '';
      taskPriorityInputEl.value = 'normal';
      taskFromDateInputEl.value = getOffsetDateStr(0);
      taskToDateInputEl.value = getOffsetDateStr(1);
      taskCommentsInputEl.value = '';
      draftSubtasks = [];
    }

    newSubtaskDraftInputEl.value = '';
    newSubtaskFromDateInputEl.value = '';
    newSubtaskToDateInputEl.value = '';
    renderModalSubtasks();
    taskModalEl.showModal();
    setTimeout(() => taskTitleInputEl.focus(), 50);
  }

  function closeModal() {
    taskModalEl.close();
  }

  function renderModalSubtasks() {
    if (draftSubtasks.length === 0) {
      modalSubtasksListEl.innerHTML = '<p style="font-size: 0.8rem; color: var(--text-muted); padding: 0.25rem 0;">No subtasks added yet.</p>';
      return;
    }

    modalSubtasksListEl.innerHTML = draftSubtasks.map((st, index) => {
      let datesStr = '';
      if (st.fromDate || st.toDate) {
        datesStr = `<span class="modal-subtask-dates">📅 ${st.fromDate || 'Start'} → ${st.toDate || 'Open'}</span>`;
      }
      return `
        <div class="modal-subtask-item">
          <div class="modal-subtask-info">
            <span class="modal-subtask-title">${escapeHtml(st.title)}</span>
            ${datesStr}
          </div>
          <button type="button" class="btn delete-draft-subtask-btn" data-index="${index}" style="color: var(--danger); font-size: 1.1rem; padding: 0 4px;" title="Remove">&times;</button>
        </div>
      `;
    }).join('');
  }

  function handleDraftSubtaskAdd() {
    const title = newSubtaskDraftInputEl.value.trim();
    if (title) {
      draftSubtasks.push({
        id: generateId(),
        title: title,
        fromDate: newSubtaskFromDateInputEl.value || '',
        toDate: newSubtaskToDateInputEl.value || '',
        completed: false
      });
      newSubtaskDraftInputEl.value = '';
      newSubtaskFromDateInputEl.value = '';
      newSubtaskToDateInputEl.value = '';
      renderModalSubtasks();
      newSubtaskDraftInputEl.focus();
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const title = taskTitleInputEl.value.trim();
    if (!title) return;

    const priority = taskPriorityInputEl.value;
    const fromDate = taskFromDateInputEl.value;
    const toDate = taskToDateInputEl.value;
    const initialComment = taskCommentsInputEl.value.trim();
    const editingId = editingTaskIdEl.value;

    if (editingId) {
      // Edit existing task
      const task = tasks.find(t => t.id === editingId);
      if (task) {
        task.title = title;
        task.priority = priority;
        task.fromDate = fromDate;
        task.toDate = toDate;
        task.subtasks = draftSubtasks;
        if (initialComment) {
          if (!task.comments) task.comments = [];
          task.comments.push({
            id: generateId(),
            text: initialComment,
            createdAt: Date.now()
          });
          openCommentDrawers.add(task.id);
        }
        showToast('Task updated successfully!');
      }
    } else {
      // Requirement: Newly created tasks are timestamped and placed at top (Newest First)
      const newTaskId = generateId();
      const newTask = {
        id: newTaskId,
        title: title,
        priority: priority,
        fromDate: fromDate,
        toDate: toDate,
        completed: false,
        createdAt: Date.now(),
        subtasks: draftSubtasks,
        comments: initialComment ? [
          {
            id: generateId(),
            text: initialComment,
            createdAt: Date.now()
          }
        ] : []
      };

      if (initialComment) {
        openCommentDrawers.add(newTaskId);
      }

      tasks.unshift(newTask);
      showToast('Task created!');
    }

    saveTasks();
    renderTasks();
    closeModal();
  }

  // ==========================================
  // Event Listeners & Delegation
  // ==========================================
  function setupEventListeners() {
    // Theme toggle
    themeToggleBtnEl.addEventListener('click', toggleTheme);

    // Modal open / close triggers
    openNewTaskModalBtnEl.addEventListener('click', () => openModal());
    emptyStateAddBtnEl.addEventListener('click', () => openModal());
    fabBtnEl.addEventListener('click', () => openModal());
    closeModalBtnEl.addEventListener('click', closeModal);
    cancelModalBtnEl.addEventListener('click', closeModal);

    // Close modal on click outside backdrop
    taskModalEl.addEventListener('click', (e) => {
      const rect = taskModalEl.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        closeModal();
      }
    });

    // Subtask draft in modal
    addDraftSubtaskBtnEl.addEventListener('click', handleDraftSubtaskAdd);
    newSubtaskDraftInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleDraftSubtaskAdd();
      }
    });

    modalSubtasksListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.delete-draft-subtask-btn');
      if (btn) {
        const index = parseInt(btn.getAttribute('data-index'), 10);
        if (!isNaN(index)) {
          draftSubtasks.splice(index, 1);
          renderModalSubtasks();
        }
      }
    });

    taskFormEl.addEventListener('submit', handleFormSubmit);

    // Global keyboard shortcut ('N' to open modal, 'Escape' to close)
    document.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'n' && !taskModalEl.open && !confirmModalEl.open && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        openModal();
      }
    });

    // Confirmation Modal Events
    closeConfirmModalBtnEl.addEventListener('click', closeConfirmDialog);
    cancelConfirmBtnEl.addEventListener('click', closeConfirmDialog);
    acceptConfirmBtnEl.addEventListener('click', () => {
      if (confirmCallback) {
        confirmCallback();
      }
      closeConfirmDialog();
    });

    confirmModalEl.addEventListener('click', (e) => {
      const rect = confirmModalEl.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        closeConfirmDialog();
      }
    });

    // Search and Filters
    searchInputEl.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      clearSearchBtnEl.hidden = !searchQuery;
      renderTasks();
    });

    clearSearchBtnEl.addEventListener('click', () => {
      searchInputEl.value = '';
      searchQuery = '';
      clearSearchBtnEl.hidden = true;
      searchInputEl.focus();
      renderTasks();
    });

    filterTabsEls.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabsEls.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        currentFilter = tab.getAttribute('data-filter');
        renderTasks();
      });
    });

    sortSelectEl.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderTasks();
    });

    // Toggable Options & Import/Export Dropdown
    moreOptionsBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = moreOptionsMenuEl.hidden;
      moreOptionsMenuEl.hidden = !isHidden;
      moreOptionsBtnEl.setAttribute('aria-expanded', String(!isHidden));
    });

    moreOptionsMenuEl.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent immediate close when clicking inside
    });

    document.addEventListener('click', () => {
      moreOptionsMenuEl.hidden = true;
      moreOptionsBtnEl.setAttribute('aria-expanded', 'false');
    });

    // Export Tasks as JSON
    exportDataBtnEl.addEventListener('click', () => {
      moreOptionsMenuEl.hidden = true;
      const dataStr = JSON.stringify(tasks, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `task-planner-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Tasks exported to JSON');
    });

    // Import Tasks from JSON
    importFileInputEl.addEventListener('change', (e) => {
      moreOptionsMenuEl.hidden = true;
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (Array.isArray(parsed)) {
            tasks = parsed;
            saveTasks();
            renderTasks();
            showToast('Tasks imported successfully!');
          } else {
            showToast('Invalid JSON file format', '⚠️');
          }
        } catch (err) {
          showToast('Could not read JSON file', '⚠️');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Clear Completed Tasks with Confirmation Modal
    clearCompletedBtnEl.addEventListener('click', () => {
      moreOptionsMenuEl.hidden = true;
      const completedCount = tasks.filter(t => t.completed).length;
      if (completedCount === 0) {
        showToast('No completed tasks to clear');
        return;
      }

      showConfirmDialog(
        'Clear Completed Tasks?',
        `Are you sure you want to permanently remove ${completedCount} completed task(s)? This action cannot be undone.`,
        () => {
          tasks = tasks.filter(t => !t.completed);
          saveTasks();
          renderTasks();
          showToast(`Cleared ${completedCount} completed tasks`);
        }
      );
    });

    // Dynamic Task List Event Delegation
    taskListEl.addEventListener('click', (e) => {
      // 1. Task complete checkbox
      const taskCheckbox = e.target.closest('.task-checkbox');
      if (taskCheckbox) {
        const taskId = taskCheckbox.getAttribute('data-task-id');
        toggleTaskComplete(taskId);
        return;
      }

      // 2. Subtask complete checkbox
      const subtaskCheckbox = e.target.closest('.subtask-checkbox');
      if (subtaskCheckbox) {
        const taskId = subtaskCheckbox.getAttribute('data-task-id');
        const subtaskId = subtaskCheckbox.getAttribute('data-subtask-id');
        toggleSubtask(taskId, subtaskId);
        return;
      }

      // 3. Delete task button
      const deleteBtn = e.target.closest('.delete-task-btn');
      if (deleteBtn) {
        const taskId = deleteBtn.getAttribute('data-task-id');
        const task = tasks.find(t => t.id === taskId);
        const title = task ? `"${task.title}"` : 'this task';
        
        showConfirmDialog(
          'Delete Task',
          `Are you sure you want to delete ${title}?`,
          () => deleteTask(taskId)
        );
        return;
      }

      // 4. Edit task button
      const editBtn = e.target.closest('.edit-task-btn');
      if (editBtn) {
        const taskId = editBtn.getAttribute('data-task-id');
        const task = tasks.find(t => t.id === taskId);
        if (task) openModal(task);
        return;
      }

      // 5. Delete subtask button
      const deleteSubtaskBtn = e.target.closest('.delete-subtask-btn');
      if (deleteSubtaskBtn) {
        const taskId = deleteSubtaskBtn.getAttribute('data-task-id');
        const subtaskId = deleteSubtaskBtn.getAttribute('data-subtask-id');
        deleteSubtask(taskId, subtaskId);
        return;
      }

      // 6. Delete comment button
      const deleteCommentBtn = e.target.closest('.comment-delete-btn');
      if (deleteCommentBtn) {
        const taskId = deleteCommentBtn.getAttribute('data-task-id');
        const commentId = deleteCommentBtn.getAttribute('data-comment-id');
        deleteComment(taskId, commentId);
        return;
      }

      // 7. Toggle comments visibility (Show / Hide Comments button)
      const commentsToggleBtn = e.target.closest('.comments-toggle-btn');
      if (commentsToggleBtn) {
        const taskId = commentsToggleBtn.getAttribute('data-task-id');
        if (openCommentDrawers.has(taskId)) {
          openCommentDrawers.delete(taskId);
        } else {
          openCommentDrawers.add(taskId);
        }
        renderTasks();
        return;
      }
    });

    // Form submission for Inline Quick Subtask & Inline Comment
    taskListEl.addEventListener('submit', (e) => {
      e.preventDefault();

      // Quick add subtask
      const quickSubtaskForm = e.target.closest('.quick-add-subtask-form');
      if (quickSubtaskForm) {
        const taskId = quickSubtaskForm.getAttribute('data-task-id');
        const input = quickSubtaskForm.querySelector('.quick-subtask-input');
        const fromInput = quickSubtaskForm.querySelector('.quick-from-date');
        const toInput = quickSubtaskForm.querySelector('.quick-to-date');

        if (input && taskId && input.value.trim()) {
          addSubtask(taskId, input.value, fromInput ? fromInput.value : '', toInput ? toInput.value : '');
          input.value = '';
          if (fromInput) fromInput.value = '';
          if (toInput) toInput.value = '';
        }
        return;
      }

      // Add comment form
      const addCommentForm = e.target.closest('.add-comment-form');
      if (addCommentForm) {
        const taskId = addCommentForm.getAttribute('data-task-id');
        const input = addCommentForm.querySelector('.add-comment-input');
        if (input && taskId && input.value.trim()) {
          addComment(taskId, input.value);
          input.value = '';
        }
        return;
      }
    });
  }

  // ==========================================
  // Initialization
  // ==========================================
  function init() {
    initTheme();
    loadTasks();
    setupEventListeners();
    renderTasks();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
