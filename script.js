const STORAGE_KEY = "todo-list-tasks";
const THEME_STORAGE_KEY = "todo-list-theme";
const RANK_STORAGE_KEY = "todo-list-training-wins";
const STUDY_STATS_KEY = "todo-list-study-stats";
const SCRATCHPAD_KEY = "todo-list-scratchpad";
const CATEGORIES = ["study", "assignment", "exam-prep", "personal"];
const form = document.querySelector("#task-form");
const input = document.querySelector("#new-task");
const categoryInput = document.querySelector("#task-category");
const priorityInput = document.querySelector("#task-priority");
const dueDateInput = document.querySelector("#task-due-date");
const taskList = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");
const filterButtons = document.querySelectorAll(".filter-button");
const subjectFilterButtons = document.querySelectorAll(".subject-filter");
const itemsLeft = document.querySelector("#items-left");
const clearCompletedButton = document.querySelector("#clear-completed");
const searchInput = document.querySelector("#task-search");
const sortSelect = document.querySelector("#task-sort");
const themeToggle = document.querySelector("#theme-toggle");
const mascot = document.querySelector("#study-mascot");
const mascotStage = document.querySelector("#mascot-stage");
const mascotFallback = document.querySelector("#mascot-fallback");
const mascotMessage = document.querySelector("#mascot-message");
const motivateButton = document.querySelector("#motivate-button");
const scratchpad = document.querySelector("#study-scratchpad");
const scratchpadStatus = document.querySelector("#scratchpad-status");
const ambienceButtons = document.querySelectorAll(".ambience-button");
const ambienceStatus = document.querySelector("#ambience-status");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");

let tasks = loadTasks();
let currentFilter = "all";
let currentCategory = "all";
let currentSort = "newest";
let mascotResetTimeout;
let taskCompletionActive = false;
let taskCompletionTimeout;
let avatarRequestId = 0;
let trainingWins = loadTrainingWins();
let studyStats = loadStudyStats();

const studyRanks = [
  { name: "East Blue Rookie", threshold: 0 },
  { name: "Pirate Hunter", threshold: 5 },
  { name: "Santoryu Master", threshold: 15 },
  { name: "King of Hell", threshold: 30 },
];

function loadTrainingWins() {
  try {
    const savedWins = localStorage.getItem(RANK_STORAGE_KEY);
    if (savedWins !== null) return Math.max(0, Number.parseInt(savedWins, 10) || 0);
    const initialWins = tasks.filter((task) => task.completed).length;
    localStorage.setItem(RANK_STORAGE_KEY, String(initialWins));
    return initialWins;
  } catch {
    return tasks.filter((task) => task.completed).length;
  }
}

function saveTrainingWins() {
  try {
    localStorage.setItem(RANK_STORAGE_KEY, String(trainingWins));
  } catch {
    // Keep rank progress for this session if storage is unavailable.
  }
}

function loadStudyStats() {
  const today = localDateString();
  const emptyStats = { streakDays: 0, lastStudyDate: "", sessionDate: today, sessionsToday: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(STUDY_STATS_KEY) || "null");
    if (!saved || typeof saved !== "object") return emptyStats;
    return {
      streakDays: Math.max(0, Number.parseInt(saved.streakDays, 10) || 0),
      lastStudyDate: typeof saved.lastStudyDate === "string" ? saved.lastStudyDate : "",
      sessionDate: today,
      sessionsToday: saved.sessionDate === today ? Math.max(0, Number.parseInt(saved.sessionsToday, 10) || 0) : 0,
    };
  } catch {
    return emptyStats;
  }
}

function saveStudyStats() {
  try {
    localStorage.setItem(STUDY_STATS_KEY, JSON.stringify(studyStats));
  } catch {
    // Keep study stats for this session if storage is unavailable.
  }
}

function renderStudyStats() {
  const today = localDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const activeStreak = studyStats.lastStudyDate === today || studyStats.lastStudyDate === localDateString(yesterday)
    ? studyStats.streakDays
    : 0;
  document.querySelector("#study-streak").textContent = String(activeStreak);
  document.querySelector("#sessions-today").textContent = String(studyStats.sessionDate === today ? studyStats.sessionsToday : 0);
}

function recordPomodoroSession() {
  const today = localDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (studyStats.sessionDate !== today) {
    studyStats.sessionDate = today;
    studyStats.sessionsToday = 0;
  }
  studyStats.sessionsToday += 1;
  if (studyStats.lastStudyDate !== today) {
    studyStats.streakDays = studyStats.lastStudyDate === localDateString(yesterday)
      ? studyStats.streakDays + 1
      : 1;
    studyStats.lastStudyDate = today;
  }
  saveStudyStats();
  renderStudyStats();
}

function renderSubjectCounts() {
  const counts = Object.fromEntries(CATEGORIES.map((category) => [category, 0]));
  tasks.forEach((task) => { counts[task.category] += 1; });
  document.querySelectorAll("[data-subject-count]").forEach((badge) => {
    const category = badge.dataset.subjectCount;
    badge.textContent = String(category === "all" ? tasks.length : counts[category] || 0);
  });
}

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
      if (currentCategory !== "all" && task.category !== currentCategory) return false;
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
      if (task.completed) {
        trainingWins += 1;
        saveTrainingWins();
        taskCompletionActive = true;
        window.clearTimeout(taskCompletionTimeout);
        taskCompletionTimeout = window.setTimeout(() => {
          taskCompletionActive = false;
          updateMascotImage();
        }, 5000);
      } else {
        taskCompletionActive = false;
        window.clearTimeout(taskCompletionTimeout);
      }
      saveTasks();
      renderTasks();
      updateMascotImage();
      if (task.completed) {
        const allDone = tasks.length > 0 && tasks.every((savedTask) => savedTask.completed);
        const message = allDone
          ? "Nothing happened... except you crushed all your tasks!"
          : task.priority === "high"
            ? "Enma drawn. High-priority training complete—your bounty grows."
            : "One task down. Keep your eyes on the path ahead.";
        setSenseiMood(allDone ? "mood-celebrating" : "mood-cheering", message);
      } else {
        setSenseiMood("mood-ready", "No rush. Every small step still counts.");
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
    const swordTier = { low: "Wooden Shinai", medium: "Wado Ichimonji", high: "Enma" };
    priority.textContent = `${swordTier[task.priority]} · ${task.priority[0].toUpperCase()}${task.priority.slice(1)}`;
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
  renderRankStats();
  renderSubjectCounts();
}

function renderRankStats() {
  const rankIndex = studyRanks.reduce((current, rank, index) => trainingWins >= rank.threshold ? index : current, 0);
  const rank = studyRanks[rankIndex];
  const nextRank = studyRanks[rankIndex + 1];
  const rankStart = rank.threshold;
  const progress = nextRank
    ? Math.min(100, Math.round(((trainingWins - rankStart) / (nextRank.threshold - rankStart)) * 100))
    : 100;
  const progressTrack = document.querySelector(".progress-track");

  document.querySelector("#rank-name").textContent = rank.name;
  document.querySelector("#rank-next").textContent = nextRank ? `Next: ${nextRank.name}` : "Final rank achieved";
  document.querySelector("#bounty-value").textContent = new Intl.NumberFormat().format(trainingWins * 100_000);
  document.querySelector("#progress-fill").style.width = `${progress}%`;
  progressTrack.setAttribute("aria-valuenow", String(progress));
  document.querySelector("#progress-caption").textContent = nextRank
    ? `${trainingWins - rankStart} of ${nextRank.threshold - rankStart} training wins toward ${nextRank.name}.`
    : "You reached the summit. Keep training to grow your bounty.";
  document.querySelectorAll("[data-rank-step]").forEach((step) => {
    const stepIndex = Number(step.dataset.rankStep);
    step.classList.toggle("is-reached", stepIndex <= rankIndex);
    step.classList.toggle("is-current", stepIndex === rankIndex);
  });
  document.querySelector("#stat-total").textContent = String(tasks.length);
  document.querySelector("#stat-completed").textContent = String(tasks.filter((task) => task.completed).length);
  document.querySelector("#stat-high").textContent = String(tasks.filter((task) => task.priority === "high").length);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const selectedPriority = priorityInput.value;
  tasks.push({
    id: `${Date.now()}-${Math.random()}`,
    text,
    completed: false,
    priority: selectedPriority,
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
  currentCategory = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  subjectFilterButtons.forEach((button) => {
    const selected = button.dataset.categoryFilter === currentCategory;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
  if (selectedPriority === "high") {
    setSenseiMood("mood-focused", "High-priority target spotted. Enma is ready.");
  } else {
    setSenseiMood("mood-ready", "Task added. Keep your focus steady and your feet on the path.");
  }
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

subjectFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.categoryFilter;
    subjectFilterButtons.forEach((subjectButton) => {
      const selected = subjectButton === button;
      subjectButton.classList.toggle("is-selected", selected);
      subjectButton.setAttribute("aria-pressed", String(selected));
    });
    if (window.matchMedia("(max-width: 860px)").matches) setSidebarOpen(false);
    renderTasks();
  });
});

try {
  scratchpad.value = localStorage.getItem(SCRATCHPAD_KEY) || "";
} catch {
  scratchpadStatus.textContent = "Notes are only saved for this session";
}
scratchpad.addEventListener("input", () => {
  try {
    localStorage.setItem(SCRATCHPAD_KEY, scratchpad.value);
    scratchpadStatus.textContent = "Saved on this device";
  } catch {
    scratchpadStatus.textContent = "Could not save notes";
  }
});

function setSidebarOpen(isOpen) {
  document.body.classList.toggle("sidebar-open", isOpen);
  sidebarToggle.setAttribute("aria-expanded", String(isOpen));
  sidebarToggle.setAttribute("aria-label", isOpen ? "Close study menu" : "Open study menu");
  sidebarBackdrop.hidden = !isOpen;
}

sidebarToggle.addEventListener("click", () => {
  setSidebarOpen(sidebarToggle.getAttribute("aria-expanded") !== "true");
});
sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setSidebarOpen(false);
});
window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
  if (event.matches) setSidebarOpen(false);
});

let audioContext = null;
let ambienceNodes = [];

function stopAmbience() {
  ambienceNodes.forEach((node) => {
    try {
      node.stop?.();
      node.disconnect();
    } catch {
      // A node may already be stopped or disconnected.
    }
  });
  ambienceNodes = [];
}

async function setAmbience(mode) {
  stopAmbience();
  ambienceButtons.forEach((button) => {
    const selected = button.dataset.ambience === mode;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (mode === "mute") {
    ambienceStatus.textContent = "Sound is off";
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    ambienceButtons.forEach((button) => {
      const selected = button.dataset.ambience === "mute";
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    ambienceStatus.textContent = "Ambient sound is unavailable in this browser";
    return;
  }

  try {
    audioContext ||= new AudioContextClass();
    await audioContext.resume();
    const sampleRate = audioContext.sampleRate;
    const noiseBuffer = audioContext.createBuffer(1, sampleRate * 2, sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let index = 0; index < channel.length; index += 1) channel[index] = Math.random() * 2 - 1;

    const source = audioContext.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = mode === "rain" ? "highpass" : "lowpass";
    filter.frequency.value = mode === "rain" ? 650 : 420;
    if (mode === "rain") filter.Q.value = 0.35;
    const output = audioContext.createGain();
    output.gain.value = mode === "rain" ? 0.018 : 0.014;
    source.connect(filter);
    if (mode === "rain") {
      const rainTone = audioContext.createBiquadFilter();
      rainTone.type = "lowpass";
      rainTone.frequency.value = 5800;
      filter.connect(rainTone).connect(output);
      ambienceNodes.push(rainTone);
    } else {
      filter.connect(output);
    }
    output.connect(audioContext.destination);
    source.start();
    ambienceNodes.push(source, filter, output);

    if (mode === "wind") {
      const oscillator = audioContext.createOscillator();
      const modulation = audioContext.createGain();
      oscillator.frequency.value = 0.12;
      modulation.gain.value = 0.007;
      oscillator.connect(modulation).connect(output.gain);
      oscillator.start();
      ambienceNodes.push(oscillator, modulation);
    }
    ambienceStatus.textContent = mode === "rain" ? "Soft rain is playing" : "Soft wind is playing";
  } catch {
    stopAmbience();
    ambienceButtons.forEach((button) => {
      const selected = button.dataset.ambience === "mute";
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    ambienceStatus.textContent = "Could not start ambient sound";
  }
}

ambienceButtons.forEach((button) => {
  button.addEventListener("click", () => setAmbience(button.dataset.ambience));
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
  "Scars on the back are a swordsman’s shame—finish your syllabus!",
  "Don’t get lost on the way to your study goals!",
  "Nothing happened... except you crushed all your tasks!",
  "Three swords, one goal. Take the next step.",
  "Your training is paying off. Keep going, one task at a time.",
];
let quoteIndex = -1;
motivateButton.addEventListener("click", () => {
  quoteIndex = (quoteIndex + 1) % studyQuotes.length;
  setSenseiMood("mood-cheering", studyQuotes[quoteIndex]);
});

function setSenseiMood(mood, message, resetAfter = 5000) {
  window.clearTimeout(mascotResetTimeout);
  mascot.classList.remove("mood-ready", "mood-focused", "mood-cheering", "mood-celebrating");
  mascot.classList.add(mood);
  mascotStage.classList.remove("mood-ready", "mood-focused", "mood-cheering", "mood-celebrating");
  mascotStage.classList.add(mood);
  mascotFallback.classList.remove("mood-ready", "mood-focused", "mood-cheering", "mood-celebrating");
  mascotFallback.classList.add(mood);
  mascotMessage.textContent = message;
  if (resetAfter > 0) {
    mascotResetTimeout = window.setTimeout(() => {
      const allDone = tasks.length > 0 && tasks.every((task) => task.completed);
      if (allDone) {
        setSenseiMood("mood-celebrating", "Nothing happened... except you crushed all your tasks!", 0);
      } else {
        setSenseiMood("mood-ready", "Don’t get lost on the way to your study goals!", 0);
      }
    }, resetAfter);
  }
}

function showMascotFallback() {
  if (mascotStage.classList.contains("has-fallback")) return;
  mascotStage.classList.add("has-fallback");
  mascot.hidden = true;
  mascotFallback.hidden = false;
}

mascot.addEventListener("error", showMascotFallback, { once: true });

function updateMascotImage() {
  if (mascotStage.classList.contains("has-fallback")) return;
  const nextSource = timerInterval || taskCompletionActive ? "zoro-study.png" : "zoro-sleep.png";
  if (mascot.getAttribute("src") === nextSource) return;

  const requestId = ++avatarRequestId;
  const preload = new Image();
  preload.onload = () => {
    if (requestId !== avatarRequestId || mascotStage.classList.contains("has-fallback")) return;
    mascot.classList.add("is-switching");
    window.setTimeout(() => {
      if (requestId !== avatarRequestId || mascotStage.classList.contains("has-fallback")) return;
      mascot.src = nextSource;
      window.requestAnimationFrame(() => mascot.classList.remove("is-switching"));
    }, 90);
  };
  preload.onerror = showMascotFallback;
  preload.src = nextSource;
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
  setSenseiMood("mood-focused", "Focus round started. Keep your eyes on the goal.", 0);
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
      recordPomodoroSession();
      setSenseiMood("mood-celebrating", "Focus round complete! You trained like a swordsman.");
      updateMascotImage();
    }
  }, 1000);
  updateMascotImage();
});

timerPause.addEventListener("click", () => {
  if (!timerInterval) return;
  window.clearInterval(timerInterval);
  timerInterval = null;
  updateMascotImage();
  timerStart.disabled = false;
  timerPause.disabled = true;
  timerStatus.textContent = "Paused. Your focus session will be here when you’re ready.";
});

timerReset.addEventListener("click", () => {
  window.clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = 25 * 60;
  updateMascotImage();
  updateTimerDisplay();
  timerStart.disabled = false;
  timerPause.disabled = true;
  timerStatus.textContent = "Ready for a 25-minute focus round?";
  setSenseiMood("mood-ready", "Don’t get lost on the way to your study goals!", 0);
});

updateTimerDisplay();
renderStudyStats();
renderTasks();
if (tasks.length > 0 && tasks.every((task) => task.completed)) {
  setSenseiMood("mood-celebrating", "Nothing happened... except you crushed all your tasks!", 0);
}
