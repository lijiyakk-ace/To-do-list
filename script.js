const STORAGE_KEY = "todo-list-tasks";
const form = document.querySelector("#task-form");
const input = document.querySelector("#new-task");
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
const THEME_STORAGE_KEY = "todo-list-theme";

let tasks = loadTasks();
let currentFilter = "all";
let currentSort = "newest";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((task) => task && typeof task.text === "string").map((task) => ({
          id: String(task.id ?? `${Date.now()}-${Math.random()}`),
          text: task.text,
          completed: Boolean(task.completed),
          priority: ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium",
          dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
          createdAt: Number.isFinite(Number(task.createdAt))
            ? Number(task.createdAt)
            : (Number.parseInt(String(task.id), 10) || 0),
        }))
      : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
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
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const isOverdue = !task.completed && task.dueDate && task.dueDate < todayString;
    item.className = `task-item${task.completed ? " is-completed" : ""}${isOverdue ? " is-overdue" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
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

    const details = document.createElement("div");
    details.className = "task-details";
    details.append(text);

    const metadata = document.createElement("div");
    metadata.className = "task-metadata";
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
    item.append(checkbox, details, deleteButton);
    taskList.append(item);
  }

  emptyMessage.hidden = visibleTasks.length > 0;
  emptyMessage.textContent = tasks.length === 0
    ? "No tasks yet. Add one above to get started."
    : "No tasks match this search or filter.";

  const activeCount = tasks.filter((task) => !task.completed).length;
  itemsLeft.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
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
    createdAt: Date.now(),
  });
  saveTasks();
  input.value = "";
  priorityInput.value = "medium";
  dueDateInput.value = "";
  currentFilter = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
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

renderTasks();
