# 📋 TaskPlanner — Offline-First Task & Subtask Manager

A clean, responsive, and privacy-focused Task Planner web application with subtasks, date timelines, automatic failure tracking for overdue tasks, hidden comments, and 100% offline `localStorage` persistence.

Designed to be hosted directly on **GitHub Pages** with zero setup or build steps.

---

## ✨ Features

- **💾 Local Storage Persistence**: All tasks, subtask checklists, comments, and statuses persist automatically in your browser's `localStorage`.
- **➕ Easy Task Creation (`+` Button & `N` Shortcut)**:
  - Header `+ New Task` button
  - Fixed mobile Floating Action Button (FAB `+`)
  - Keyboard shortcut: Press <kbd>N</kbd> anywhere on the page to open the creator modal.
- **📅 From & To Dates Timeline**:
  - Set start (**From Date**) and deadline (**To Date**) for both main tasks and individual subtasks.
- **❌ Automatic "Failed" Status Detection**:
  - Tasks or subtasks that miss their deadline without being completed are automatically marked with a **`❌ Failed (Past Due)`** badge and highlighted.
  - Dedicated **"Failed"** filter tab with live count pill.
- **✅ Subtasks Checklist & Live Progress**:
  - Add subtasks with optional date timelines.
  - Checkboxes for each subtask with live visual progress bars (`X/Y (Z%)`).
  - Quick-add subtasks directly on any card without opening modals.
- **💬 Hidden Comments / Notes (Toggleable)**:
  - Keep your task board neat. Notes and comments stay tucked away until you click **"Show Comments"**.
  - Add multiple timestamped notes or comments per task.
- **✨ Newest First by Default**:
  - New tasks automatically appear at the top.
  - Additional sorting options: *Oldest First*, *Due Date (To)*, *Start Date (From)*, *Priority*, *Alphabetical*.
- **🛡️ Confirmation Dialogs**:
  - Prevents accidental loss when clearing completed tasks or deleting items.
- **📦 Backup & Restore (Toggle Menu)**:
  - Export all tasks to a `.json` backup file or import existing ones anytime.
- **🌓 Dark & Light Themes**:
  - Seamless toggle with automatic system theme detection.
