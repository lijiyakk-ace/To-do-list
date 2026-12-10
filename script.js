const STORAGE_KEY = "todo-list-tasks";
const THEME_STORAGE_KEY = "todo-list-theme";
const CATEGORIES = ["study", "assignment", "exam-prep", "personal"];
const form = document.querySelector("#task-form");
const input = document.querySelector("#new-task");
const categoryInput = document.querySelector("#task-category");
const priorityInput = document.querySelector("#task-priority");
const dueDateInput = document.querySelector("#task-due-date");
const taskList = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");
const filterButtons = document.querySelectorAll(".filter-button");
const itemsLeft = document.querySelector("#items-left");
const clearCompletedButton = document.querySelector("#clear-completed");
const searchInput = document.querySelector("#task-search");
const sortSelect = document.querySelector("#task-sort");
const themeToggle = document.querySelector("#theme-toggle");
const mascot = document.querySelector("#study-mascot");
const mascotMessage = document.querySelector("#mascot-message");
const motivateButton = document.querySelector("#motivate-button");

let tasks = loadTasks();
let currentFilter = "all";
let currentSort = "newest";
let mascotResetTimeout;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((task) => task && typeof task.text === "string").map((task) => {
          const id = String(task.id ?? `${Date.now()}-${Math.random()}`);
          return {
            id,
            text: task.text,
            completed: Boolean(task.completed),
            priority: ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium",
            dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
            category: CATEGORIES.includes(task.category) ? task.category : "study",
            createdAt: Number.isFinite(Number(task.createdAt))
              ? Number(task.createdAt)
              : (Number.parseInt(id, 10) || 0),
            completedAt: task.completedAt !== null && task.completedAt !== undefined && Number.isFinite(Number(task.completedAt))
              ? Number(task.completedAt)
              : null,
          };
        })
      : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderTasks() {
  taskList.replaceChildren();
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleTasks = tasks
    .filter((task) => {
      if (currentFilter === "active" && task.completed) return false;
      if (currentFilter === "completed" && !task.completed) return false;
      return task.text.toLocaleLowerCase().includes(query);
    })
    .map((task, index) => ({ task, index }))
    .sort((left, right) => {
      const a = left.task;
      const b = right.task;
      if (currentSort === "due-date") {
        if (!a.dueDate && b.dueDate) return 1;
        if (a.dueDate && !b.dueDate) return -1;
        if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      } else if (currentSort === "priority") {
        const rank = { high: 0, medium: 1, low: 2 };
        if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
      }
      return (b.createdAt - a.createdAt) || (left.index - right.index);
    })
    .map(({ task }) => task);

  for (const task of visibleTasks) {
    const item = document.createElement("li");
    const today = localDateString();
    const isOverdue = !task.completed && task.dueDate && task.dueDate < today;
    item.className = `task-item${task.completed ? " is-completed" : ""}${isOverdue ? " is-overdue" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      task.completedAt = task.completed ? Date.now() : null;
      saveTasks();
      renderTasks();
      if (task.completed) {
        const allDone = tasks.length > 0 && tasks.every((savedTask) => savedTask.completed);
        setMascotMood(allDone ? "celebrating" : "cheering", allDone
          ? "Look at you go! Every task is done. You deserve a happy little break!"
          : "One task down! Take a breath and celebrate that progress.");
      } else {
        setMascotMood("happy", "No rush. Every small step still counts.");
      }
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    text.title = "Double-click to edit";
    text.addEventListener("dblclick", () => {
      const editor = document.createElement("input");
      editor.className = "task-edit-input";
      editor.type = "text";
      editor.value = task.text;
      editor.setAttribute("aria-label", "Edit task");
      text.replaceWith(editor);
      editor.focus();
      editor.select();

      let finished = false;
      const finishEditing = (save) => {
        if (finished) return;
        finished = true;
        const updatedText = editor.value.trim();
        if (save && updatedText) task.text = updatedText;
        saveTasks();
        renderTasks();
      };

      editor.addEventListener("keydown", (event) => {
        if (event.key === "Enter") finishEditing(true);
        if (event.key === "Escape") finishEditing(false);
      });
      editor.addEventListener("blur", () => finishEditing(true));
    });

    const details = document.createElement("div");
    details.className = "task-details";
    details.append(text);

    const metadata = document.createElement("div");
    metadata.className = "task-metadata";
    const category = document.createElement("span");
    category.className = `category-badge category-${task.category}`;
    category.textContent = task.category === "exam-prep"
      ? "Exam Prep"
      : task.category.charAt(0).toUpperCase() + task.category.slice(1);
    metadata.append(category);

    const priority = document.createElement("span");
    priority.className = `priority-badge priority-${task.priority}`;
    priority.textContent = `${task.priority[0].toUpperCase()}${task.priority.slice(1)}`;
    metadata.append(priority);

    if (task.dueDate) {
      const dueDate = document.createElement("time");
      dueDate.className = "task-due-date";
      dueDate.dateTime = task.dueDate;
      const [year, month, day] = task.dueDate.split("-").map(Number);
      dueDate.textContent = new Date(year, month - 1, day).toLocaleDateString(undefined, {
        year: "numeric", month: "short", day: "numeric",
      });
      metadata.append(dueDate);
    }
    details.append(metadata);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, details, deleteButton);
    taskList.append(item);
  }

  emptyMessage.hidden = visibleTasks.length > 0;
  emptyMessage.textContent = tasks.length === 0
    ? "Your list is a fresh page. Add a task to begin!"
    : "No tasks match this search or filter.";

  const activeCount = tasks.filter((task) => !task.completed).length;
  itemsLeft.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
  renderStats();
}

function renderStats() {
  const today = localDateString();
  const todaysTasks = tasks.filter((task) => task.dueDate === today || localDateString(new Date(task.createdAt)) === today);
  const completedToday = todaysTasks.filter((task) => task.completed).length;
  const progress = todaysTasks.length ? Math.round((completedToday / todaysTasks.length) * 100) : 0;
  const progressTrack = document.querySelector(".progress-track");

  document.querySelector("#progress-percent").textContent = `${progress}%`;
  document.querySelector("#progress-fill").style.width = `${progress}%`;
  progressTrack.setAttribute("aria-valuenow", String(progress));
  document.querySelector("#progress-caption").textContent = todaysTasks.length
    ? `${completedToday} of ${todaysTasks.length} task${todaysTasks.length === 1 ? "" : "s"} for today completed.`
    : "No tasks planned for today yet. Add a task or set today as its due date.";
  document.querySelector("#stat-total").textContent = String(tasks.length);
  document.querySelector("#stat-completed").textContent = String(tasks.filter((task) => task.completed).length);
  document.querySelector("#stat-high").textContent = String(tasks.filter((task) => task.priority === "high").length);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({
    id: `${Date.now()}-${Math.random()}`,
    text,
    completed: false,
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    category: categoryInput.value,
    createdAt: Date.now(),
    completedAt: null,
  });
  saveTasks();
  input.value = "";
  categoryInput.value = "study";
  priorityInput.value = "medium";
  dueDateInput.value = "";
  currentFilter = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
  setMascotMood("happy", "Nice! Your task is on the list. You’re already making progress.");
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-selected", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

searchInput.addEventListener("input", renderTasks);
sortSelect.addEventListener("change", () => {
  currentSort = sortSelect.value;
  renderTasks();
});

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

let savedTheme = "light";
try {
  savedTheme = localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
} catch {
  savedTheme = "light";
}
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Keep the theme toggle working for this session if storage is unavailable.
  }
});

const studyQuotes = [
  "You don’t have to be perfect. Just begin.",
  "A little progress each day adds up to big results.",
  "Focus on the next small step. You can do that.",
  "Your future self is already proud of you for showing up.",
  "Take it one page, one problem, one breath at a time.",
];
let quoteIndex = -1;
motivateButton.addEventListener("click", () => {
  quoteIndex = (quoteIndex + 1) % studyQuotes.length;
  setMascotMood("cheering", studyQuotes[quoteIndex], 0);
});

function setMascotMood(mood, message, resetAfter = 5000) {
  window.clearTimeout(mascotResetTimeout);
  mascot.classList.remove("mood-happy", "mood-cheering", "mood-celebrating");
  mascot.classList.add(`mood-${mood}`);
  mascotMessage.textContent = message;
  if (resetAfter > 0) {
    mascotResetTimeout = window.setTimeout(() => {
      const allDone = tasks.length > 0 && tasks.every((task) => task.completed);
      if (allDone) {
        setMascotMood("celebrating", "All done! Take a moment to feel proud.", 0);
      } else {
        setMascotMood("happy", "Ready when you are! Pick one thing and let’s begin.", 0);
      }
    }, resetAfter);
  }
}

let timerRemaining = 25 * 60;
let timerInterval = null;
const timerDisplay = document.querySelector("#timer-display");
const timerStatus = document.querySelector("#timer-status");
const timerStart = document.querySelector("#timer-start");
const timerPause = document.querySelector("#timer-pause");
const timerReset = document.querySelector("#timer-reset");

function updateTimerDisplay() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

timerStart.addEventListener("click", () => {
  if (timerInterval || timerRemaining === 0) return;
  timerStatus.textContent = "You’re in focus mode. One step at a time.";
  timerStart.disabled = true;
  timerPause.disabled = false;
  timerInterval = window.setInterval(() => {
    timerRemaining -= 1;
    updateTimerDisplay();
    if (timerRemaining <= 0) {
      window.clearInterval(timerInterval);
      timerInterval = null;
      timerStart.disabled = true;
      timerPause.disabled = true;
      timerStatus.textContent = "Your focus session is complete. You did it! Take a little break.";
      setMascotMood("celebrating", "Focus session complete! I’m so proud of you.");
    }
  }, 1000);
});

timerPause.addEventListener("click", () => {
  if (!timerInterval) return;
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerStart.disabled = false;
  timerPause.disabled = true;
  timerStatus.textContent = "Paused. Your focus session will be here when you’re ready.";
});

timerReset.addEventListener("click", () => {
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = 25 * 60;
  updateTimerDisplay();
  timerStart.disabled = false;
  timerPause.disabled = true;
  timerStatus.textContent = "Ready for a 25-minute focus session?";
});

updateTimerDisplay();
renderTasks();
if (tasks.length > 0 && tasks.every((task) => task.completed)) {
  setMascotMood("celebrating", "All done! Take a moment to feel proud.", 0);
}
