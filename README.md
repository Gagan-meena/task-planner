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

---

## 🚀 How to Deploy on GitHub Pages

You can host this application for free on GitHub Pages in under a minute:

### 1. Create a Repository on GitHub
Go to [github.com/new](https://github.com/new) and create a new repository (e.g. `task-planner`).

### 2. Push Your Files
Run the following commands in your project folder:
```bash
git init
git add .
git commit -m "Initial commit: TaskPlanner web application"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPOSITORY_NAME>.git
git push -u origin main
```

### 3. Enable GitHub Pages
1. Go to your GitHub repository **Settings** → **Pages** (in the sidebar).
2. Under **Build and deployment** → **Source**, select **Deploy from a branch**.
3. Under **Branch**, select `main` and folder `/ (root)`.
4. Click **Save**.
5. Your live app will be ready at:
   ```
   https://<YOUR_USERNAME>.github.io/<YOUR_REPOSITORY_NAME>/
   ```

---

## 💻 Running Locally

Simply double-click [`index.html`](file:///home/gagan/Projects/task-planner/index.html) to open it in any browser!

Or serve locally with Python or Node:
```bash
# Using Python
python3 -m http.server 8080

# Using Node
npx -y serve .
```
Visit `http://localhost:8080`.

---

## 📁 File Structure

```text
task-planner/
├── .gitignore        # Ignored files for git (OS files, editor artifacts)
├── index.html        # Semantic HTML5 UI, accessible modals & components
├── style.css         # Modern design tokens, responsive layout, animations & themes
├── app.js            # Offline-first state management, dates, subtasks & comments
└── README.md         # Documentation & GitHub Pages deployment guide
```

---

## 📄 License

MIT License — Feel free to use, modify, and deploy for personal or commercial projects.
