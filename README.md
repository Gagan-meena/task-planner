# 📋 TaskPlanner — Offline-First Task Planner

A lightweight, modern, and privacy-focused Task Planner web application designed for fast task tracking with subtasks, hidden expandable notes/comments, and 100% offline `localStorage` persistence.

Easily deployable to **GitHub Pages** with zero build configuration!

---

## ✨ Features

1. **💾 Local Storage Persistence**: All your tasks, subtasks, completion statuses, and comments are saved automatically to your browser's `localStorage`. No server or login needed.
2. **➕ Quick Add (`+` Button & `N` Shortcut)**: Prominent `+` button in the header and mobile Floating Action Button (FAB), plus a quick keyboard shortcut (`N`) to add tasks on the fly.
3. **✅ Subtasks Checklist with Progress**: Break down tasks into subtasks with checkboxes, progress bar percentage, and inline quick-add support.
4. **💬 Hidden Comments / Notes (Revealed on Click)**: Keep your task list uncluttered. Task notes and comments remain tucked away until you click **"Notes & Comments"** on any task card.
5. **✨ Newest First by Default**: Newly created tasks automatically appear at the top of your list. You can also sort by Oldest, Priority, Due Date, or Alphabetically.
6. **🎯 Task Completion & Filters**: Checkboxes with smooth animations to mark tasks complete, with filter tabs (*All*, *Active*, *Completed*) and real-time search.
7. **🌓 Dark & Light Mode**: Seamless dark and light themes with automatic system preference detection.
8. **📦 Backup & Restore**: Export all your tasks to JSON or import them anytime.

---

## 🚀 How to Deploy on GitHub Pages

You can host this application for free on GitHub Pages in under a minute:

### Step 1: Create a GitHub Repository
1. Go to [GitHub](https://github.com) and click **New Repository**.
2. Name it (e.g., `task-planner` or `my-task-app`).
3. Set visibility to **Public** (or Private if you have GitHub Pro/Enterprise with Pages enabled).

### Step 2: Push the Files
In your project directory, run:
```bash
git init
git add .
git commit -m "Initial commit: TaskPlanner Web App"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPOSITORY_NAME>.git
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. In your GitHub repository, navigate to **Settings** > **Pages** (in the left sidebar).
2. Under **Build and deployment** -> **Source**, select **Deploy from a branch**.
3. Under **Branch**, select `main` (or `master`) and folder `/ (root)`.
4. Click **Save**.
5. Wait 10–30 seconds, and your live URL will be ready at:
   `https://<YOUR_USERNAME>.github.io/<YOUR_REPOSITORY_NAME>/`

---

## 💻 Running Locally

Simply open `index.html` in any web browser!

Or serve using Python / Node if you prefer:
```bash
# Using Python
python3 -m http.server 8080

# Using Node (npx)
npx -y serve .
```
Then visit `http://localhost:8080` in your browser.

---

## 📁 File Structure

```text
task-planner/
├── index.html        # Semantic HTML5 UI structure & accessible dialogs
├── style.css         # Modern design tokens, responsive layout & micro-animations
├── app.js            # Offline-first state management, local storage, subtasks & comments
└── README.md         # Documentation & GitHub Pages deployment guide
```
