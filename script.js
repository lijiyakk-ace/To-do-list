const STORAGE_KEY = "todo-list-tasks";
const THEME_STORAGE_KEY = "todo-list-theme";
const RANK_STORAGE_KEY = "todo-list-training-wins";
const STUDY_STATS_KEY = "todo-list-study-stats";
const SCRATCHPAD_KEY = "todo-list-scratchpad";
const CALENDAR_EVENTS_KEY = "todo-list-calendar-events";
const VIEW_SESSION_KEY = "todo-list-active-view";
const PROFILE_STORAGE_KEY = "todo-list-profile";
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
const calendarGrid = document.querySelector("#deadline-calendar");
const calendarMonth = document.querySelector("#calendar-month");
const selectedDayPanel = document.querySelector("#selected-day-panel");
const selectedDayLabel = document.querySelector("#selected-day-label");
const calendarDayTasks = document.querySelector("#calendar-day-tasks");
const calendarDayEvents = document.querySelector("#calendar-day-events");
const calendarEventForm = document.querySelector("#calendar-event-form");
const calendarEventTitle = document.querySelector("#calendar-event-title");
const calendarEventType = document.querySelector("#calendar-event-type");
const upcomingDeadlines = document.querySelector("#upcoming-deadlines");
const calendarPrevious = document.querySelector("#calendar-previous");
const calendarNext = document.querySelector("#calendar-next");
const closeSelectedDay = document.querySelector("#close-selected-day");
const assignmentForm = document.querySelector("#assignment-form");
const assignmentTitle = document.querySelector("#assignment-title");
const assignmentType = document.querySelector("#assignment-type");
const assignmentDate = document.querySelector("#assignment-date");
const ASSIGNMENT_TYPES = ["assignment", "exam", "lab-record", "project"];
const profileOpenButton = document.querySelector("#profile-open");
const profileBackButton = document.querySelector("#profile-back");
const profileForm = document.querySelector("#profile-form");
const profileNameInput = document.querySelector("#profile-name");
const profileCourseInput = document.querySelector("#profile-course");
const profileGoalInput = document.querySelector("#profile-goal");
const profileSaveStatus = document.querySelector("#profile-save-status");
const wantedPoster = document.querySelector("#wanted-poster");
const posterPhoto = document.querySelector("#poster-photo");
const posterDisplayName = document.querySelector("#poster-display-name");
const posterBountyValue = document.querySelector("#poster-bounty-value");
const uploadPhotoButton = document.querySelector("#upload-photo");
const photoFileInput = document.querySelector("#photo-file");
const posterFilterButtons = document.querySelectorAll(".poster-filter-button[data-poster-filter]");
const downloadPosterButton = document.querySelector("#download-poster");
const viewTabs = document.querySelectorAll("[data-view-target]");
const appViews = document.querySelectorAll("[data-view]");
const validViews = ["daily", "exam", "deadlines", "stats", "profile"];
let previousView = "daily";

function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
    return {
      displayName: typeof saved.displayName === "string" ? saved.displayName : "Roronoa Zoro",
      course: typeof saved.course === "string" ? saved.course : "",
      goal: typeof saved.goal === "string" ? saved.goal : "",
      photo: typeof saved.photo === "string" ? saved.photo : "",
      filter: ["original", "vintage", "moss"].includes(saved.filter) ? saved.filter : "original",
    };
  } catch {
    return { displayName: "Roronoa Zoro", course: "", goal: "", photo: "", filter: "original" };
  }
}

let profileData = loadProfile();

function storedView() {
  try {
    const view = sessionStorage.getItem(VIEW_SESSION_KEY);
    return validViews.includes(view) ? view : "daily";
  } catch {
    return "daily";
  }
}

function setActiveView(viewName) {
  if (!validViews.includes(viewName)) return;
  document.body.dataset.activeView = viewName;
  viewTabs.forEach((tab) => {
    const selected = tab.dataset.viewTarget === viewName;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-current", selected ? "page" : "false");
  });
  appViews.forEach((view) => {
    const selected = view.dataset.view === viewName;
    view.hidden = !selected;
    view.classList.toggle("is-active", selected);
  });
  try {
    sessionStorage.setItem(VIEW_SESSION_KEY, viewName);
  } catch {
    // Keep view navigation available when session storage is unavailable.
  }
}

viewTabs.forEach((tab) => tab.addEventListener("click", () => {
  if (document.body.dataset.activeView === "profile") previousView = tab.dataset.viewTarget;
  setActiveView(tab.dataset.viewTarget);
  if (window.matchMedia("(max-width: 860px)").matches) setSidebarOpen(false);
}));
setActiveView(storedView());

profileOpenButton.addEventListener("click", () => {
  if (document.body.dataset.activeView !== "profile") previousView = document.body.dataset.activeView || "daily";
  setActiveView("profile");
  setSidebarOpen(false);
});
profileBackButton.addEventListener("click", () => setActiveView(validViews.includes(previousView) && previousView !== "profile" ? previousView : "daily"));

function saveProfile() {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData));
    profileSaveStatus.textContent = "Saved on this device";
  } catch {
    profileSaveStatus.textContent = "Profile saved for this session";
  }
}

function refreshPosterProfile() {
  const displayName = profileData.displayName.trim() || "Roronoa Zoro";
  profileNameInput.value = profileData.displayName;
  profileCourseInput.value = profileData.course;
  profileGoalInput.value = profileData.goal;
  posterDisplayName.textContent = displayName.toLocaleUpperCase();
  posterPhoto.src = profileData.photo || "zoro-study.png";
  wantedPoster.dataset.posterFilter = profileData.filter;
  posterFilterButtons.forEach((button) => {
    const selected = button.dataset.posterFilter === profileData.filter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

refreshPosterProfile();
profileForm.addEventListener("input", () => {
  profileData.displayName = profileNameInput.value;
  profileData.course = profileCourseInput.value;
  profileData.goal = profileGoalInput.value;
  posterDisplayName.textContent = profileData.displayName.trim().toLocaleUpperCase() || "RORONOA ZORO";
  saveProfile();
});
posterFilterButtons.forEach((button) => button.addEventListener("click", () => {
  profileData.filter = button.dataset.posterFilter;
  wantedPoster.dataset.posterFilter = profileData.filter;
  posterFilterButtons.forEach((filterButton) => {
    const selected = filterButton === button;
    filterButton.classList.toggle("is-selected", selected);
    filterButton.setAttribute("aria-pressed", String(selected));
  });
  saveProfile();
}));
uploadPhotoButton.addEventListener("click", () => photoFileInput.click());
photoFileInput.addEventListener("change", () => {
  const file = photoFileInput.files && photoFileInput.files[0];
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    const image = new Image();
    image.addEventListener("load", () => {
      const scale = Math.min(1, 1000 / image.width, 1000 / image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      context.fillStyle = "#dfd3be";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      profileData.photo = canvas.toDataURL("image/jpeg", .86);
      posterPhoto.src = profileData.photo;
      saveProfile();
    }, { once: true });
    image.addEventListener("error", () => { profileSaveStatus.textContent = "Could not load that photo"; }, { once: true });
    image.src = String(reader.result);
  }, { once: true });
  reader.addEventListener("error", () => { profileSaveStatus.textContent = "Could not read that photo"; }, { once: true });
  reader.readAsDataURL(file);
  photoFileInput.value = "";
});

function updatePosterBounty() {
  const bounty = trainingWins * 100_000;
  posterBountyValue.textContent = `${bounty.toLocaleString("en-US")}-`;
}

function coverImage(context, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.width - sourceWidth) / 2;
  const sourceY = (image.height - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

async function downloadWantedPoster() {
  downloadPosterButton.disabled = true;
  profileSaveStatus.textContent = "Preparing your poster…";
  try {
    const image = new Image();
    image.src = profileData.photo || "zoro-study.png";
    if (!image.complete || image.naturalWidth === 0) {
      await new Promise((resolve, reject) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", reject, { once: true });
      });
    }
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1400;
    const context = canvas.getContext("2d");
    context.fillStyle = "#dfd3be";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#3b2d22";
    context.lineWidth = 8;
    context.strokeRect(25, 25, 950, 1350);
    context.lineWidth = 2;
    context.strokeRect(42, 42, 916, 1316);
    context.save();
    context.translate(500, 190);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#3b2d22";
    let headingSize = 178;
    context.font = `900 ${headingSize}px Georgia, "Times New Roman", serif`;
    while (context.measureText("WANTED").width > 860 && headingSize > 110) {
      headingSize -= 4;
      context.font = `900 ${headingSize}px Georgia, "Times New Roman", serif`;
    }
    context.fillText("WANTED", 0, 0);
    context.restore();

    const portrait = { x: 95, y: 300, width: 810, height: 555 };
    context.fillStyle = "#3b2d22";
    context.fillRect(portrait.x - 7, portrait.y - 7, portrait.width + 14, portrait.height + 14);
    context.save();
    context.filter = profileData.filter === "vintage"
      ? "sepia(.72) saturate(.78) contrast(1.08)"
      : profileData.filter === "moss"
        ? "sepia(.15) saturate(.72) hue-rotate(-22deg) contrast(1.06)"
        : "none";
    coverImage(context, image, portrait.x, portrait.y, portrait.width, portrait.height);
    context.restore();
    context.strokeStyle = "#3b2d22";
    context.lineWidth = 4;
    context.strokeRect(portrait.x, portrait.y, portrait.width, portrait.height);

    context.fillStyle = "#3b2d22";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = '900 62px Georgia, "Times New Roman", serif';
    context.fillText("DEAD OR ALIVE", 500, 930);

    const displayName = (profileData.displayName.trim() || "Roronoa Zoro").toLocaleUpperCase();
    let nameSize = 94;
    context.font = `900 ${nameSize}px Georgia, "Times New Roman", serif`;
    while (context.measureText(displayName).width > 820 && nameSize > 46) {
      nameSize -= 3;
      context.font = `900 ${nameSize}px Georgia, "Times New Roman", serif`;
    }
    context.fillText("❧", 86, 1030);
    context.fillText(displayName, 500, 1030);
    context.fillText("❧", 914, 1030);

    const bounty = `${(trainingWins * 100_000).toLocaleString("en-US")}-`;
    context.font = '900 72px Georgia, "Times New Roman", serif';
    context.fillText(`฿ ${bounty}`, 500, 1150);

    context.strokeStyle = "rgba(59,45,34,.55)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(88, 1240);
    context.lineTo(912, 1240);
    context.stroke();
    context.textAlign = "left";
    context.font = '600 22px Georgia, "Times New Roman", serif';
    context.fillText("For outstanding service to the study seas.", 92, 1284);
    context.fillText("Issued by the Three-Sword Dojo.", 92, 1316);
    context.textAlign = "right";
    context.font = '900 66px Georgia, "Times New Roman", serif';
    context.fillText("MARINE", 910, 1310);
    context.textAlign = "center";
    context.font = 'bold 25px Georgia, "Times New Roman", serif';
    context.fillText("✦   ✧   ✦", 500, 1350);

    const link = document.createElement("a");
    link.download = `${displayName.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dojo"}-wanted-poster.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    profileSaveStatus.textContent = "Poster downloaded as PNG";
  } catch {
    profileSaveStatus.textContent = "Could not create the poster image";
  } finally {
    downloadPosterButton.disabled = false;
  }
}

downloadPosterButton.addEventListener("click", downloadWantedPoster);

let tasks = loadTasks();
let calendarEvents = loadCalendarEvents();
let calendarViewDate = new Date();
calendarViewDate.setDate(1);
let selectedCalendarDate = "";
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

function loadCalendarEvents() {
  try {
    const saved = JSON.parse(localStorage.getItem(CALENDAR_EVENTS_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((event) => event && typeof event.title === "string" && /^\d{4}-\d{2}-\d{2}$/.test(event.date)
          && ["submission", "exam", "reminder"].includes(event.type))
        .map((event) => ({
          id: String(event.id ?? `${Date.now()}-${Math.random()}`),
          title: event.title,
          date: event.date,
          type: event.type,
        }))
      : [];
  } catch {
    return [];
  }
}

function saveCalendarEvents() {
  try {
    localStorage.setItem(CALENDAR_EVENTS_KEY, JSON.stringify(calendarEvents));
  } catch {
    // Keep milestone edits for this session if storage is unavailable.
  }
}

function formatCalendarDate(dateKey, options = { month: "short", day: "numeric" }) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, options);
}

function daysUntil(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const today = new Date();
  const dueUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((dueUtc - todayUtc) / 86_400_000);
}

function renderCalendar() {
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const today = localDateString();
  const monthLabel = calendarViewDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  calendarMonth.textContent = monthLabel;
  calendarGrid.replaceChildren();

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let index = 0; index < firstWeekday; index += 1) {
    const spacer = document.createElement("span");
    spacer.className = "calendar-day-spacer";
    spacer.setAttribute("aria-hidden", "true");
    calendarGrid.append(spacer);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const tasksDue = tasks.filter((task) => task.dueDate === dateKey);
    const eventsDue = calendarEvents.filter((event) => event.date === dateKey);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    if (dateKey === today) button.classList.add("is-today");
    if (dateKey === selectedCalendarDate) button.classList.add("is-selected");
    button.setAttribute("aria-pressed", String(dateKey === selectedCalendarDate));
    const countsLabel = [
      tasksDue.length ? `${tasksDue.length} task${tasksDue.length === 1 ? "" : "s"} due` : "",
      eventsDue.length ? `${eventsDue.length} milestone${eventsDue.length === 1 ? "" : "s"}` : "",
    ].filter(Boolean).join(" and ");
    const dateLabel = formatCalendarDate(dateKey, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    button.setAttribute("aria-label", countsLabel ? `${dateLabel}, ${countsLabel}` : dateLabel);
    const number = document.createElement("span");
    number.className = "calendar-day-number";
    number.textContent = String(day);
    button.append(number);

    if (tasksDue.length || eventsDue.length) {
      const dots = document.createElement("span");
      dots.className = "calendar-day-dots";
      dots.setAttribute("aria-hidden", "true");
      if (tasksDue.length) {
        const taskDot = document.createElement("i");
        taskDot.className = `calendar-dot task-dot${tasksDue.some((task) => task.deadlineType) ? " assignment-dot" : ""}`;
        dots.append(taskDot);
      }
      if (eventsDue.length) {
        const eventDot = document.createElement("i");
        eventDot.className = "calendar-dot event-dot";
        dots.append(eventDot);
      }
      button.append(dots);
    }
    button.addEventListener("click", () => {
      selectedCalendarDate = dateKey;
      renderCalendar();
    });
    calendarGrid.append(button);
  }

  renderSelectedDay();
  renderUpcomingDeadlines();
}

function renderSelectedDay() {
  selectedDayPanel.hidden = !selectedCalendarDate;
  if (!selectedCalendarDate) return;
  selectedDayLabel.textContent = formatCalendarDate(selectedCalendarDate, {
    weekday: "long", month: "short", day: "numeric",
  });

  calendarDayTasks.replaceChildren();
  const tasksDue = tasks.filter((task) => task.dueDate === selectedCalendarDate);
  if (!tasksDue.length) {
    const empty = document.createElement("li");
    empty.className = "calendar-empty-item";
    empty.textContent = "No tasks due this day.";
    calendarDayTasks.append(empty);
  } else {
    tasksDue.forEach((task) => {
      const item = document.createElement("li");
      item.className = `calendar-task-entry${task.completed ? " is-completed" : ""}`;
      const detail = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = task.text;
      const category = document.createElement("small");
      category.textContent = task.deadlineType
        ? assignmentTypeLabel(task.deadlineType)
        : task.category === "exam-prep" ? "Exam Prep" : task.category[0].toUpperCase() + task.category.slice(1);
      detail.append(title, category);
      const actions = document.createElement("span");
      actions.className = "calendar-task-actions";
      const done = document.createElement("button");
      done.type = "button";
      done.className = "calendar-task-action";
      done.textContent = task.completed ? "Undo" : "Done";
      done.setAttribute("aria-label", `${task.completed ? "Reopen" : "Complete"} ${task.text}`);
      done.addEventListener("click", () => {
        task.completed = !task.completed;
        task.completedAt = task.completed ? Date.now() : null;
        if (task.completed) { trainingWins += 1; saveTrainingWins(); }
        saveTasks();
        renderTasks();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "calendar-task-action calendar-task-delete";
      remove.textContent = "Delete";
      remove.setAttribute("aria-label", `Delete ${task.text}`);
      remove.addEventListener("click", () => {
        tasks = tasks.filter((savedTask) => savedTask.id !== task.id);
        saveTasks();
        renderTasks();
      });
      actions.append(done, remove);
      item.append(detail, actions);
      calendarDayTasks.append(item);
    });
  }

  calendarDayEvents.replaceChildren();
  const eventsForDay = calendarEvents.filter((event) => event.date === selectedCalendarDate);
  if (!eventsForDay.length) {
    const empty = document.createElement("li");
    empty.className = "calendar-empty-item";
    empty.textContent = "No milestones marked.";
    calendarDayEvents.append(empty);
  } else {
    eventsForDay.forEach((event) => {
      const item = document.createElement("li");
      item.className = "calendar-event-entry";
      const detail = document.createElement("span");
      const title = document.createElement("strong");
      title.textContent = event.title;
      const type = document.createElement("small");
      type.textContent = event.type[0].toUpperCase() + event.type.slice(1);
      detail.append(title, type);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "calendar-delete-event";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Delete ${event.title}`);
      remove.addEventListener("click", () => {
        calendarEvents = calendarEvents.filter((savedEvent) => savedEvent.id !== event.id);
        saveCalendarEvents();
        renderCalendar();
      });
      item.append(detail, remove);
      calendarDayEvents.append(item);
    });
  }
}

function renderUpcomingDeadlines() {
  upcomingDeadlines.replaceChildren();
  const upcoming = [
    ...tasks
      .filter((task) => !task.completed && task.dueDate)
      .map((task) => ({ date: task.dueDate, title: task.text, type: task.deadlineType ? assignmentTypeLabel(task.deadlineType) : "Task" })),
    ...calendarEvents
      .filter((event) => ["submission", "exam"].includes(event.type))
      .map((event) => ({ date: event.date, title: event.title, type: event.type })),
  ].sort((left, right) => left.date.localeCompare(right.date) || left.title.localeCompare(right.title)).slice(0, 3);

  if (!upcoming.length) {
    const empty = document.createElement("li");
    empty.className = "calendar-empty-item";
    empty.textContent = "No upcoming deadlines.";
    upcomingDeadlines.append(empty);
    return;
  }

  upcoming.forEach((deadline) => {
    const item = document.createElement("li");
    item.className = "upcoming-deadline";
    const detail = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = deadline.title;
    const meta = document.createElement("small");
    meta.textContent = `${deadline.type} · ${formatCalendarDate(deadline.date)}`;
    detail.append(title, meta);
    const days = daysUntil(deadline.date);
    const countdown = document.createElement("span");
    countdown.className = "deadline-countdown";
    countdown.classList.add(days < 0 ? "is-overdue" : days === 0 ? "is-due-today" : days === 1 ? "is-tomorrow" : "is-upcoming");
    countdown.textContent = days < 0 ? "Overdue" : days === 0 ? "Due Today" : days === 1 ? "Tomorrow" : `${days} days left`;
    item.append(detail, countdown);
    upcomingDeadlines.append(item);
  });
}

calendarPrevious.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1);
  selectedCalendarDate = "";
  renderCalendar();
});
calendarNext.addEventListener("click", () => {
  calendarViewDate = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1);
  selectedCalendarDate = "";
  renderCalendar();
});
closeSelectedDay.addEventListener("click", () => {
  selectedCalendarDate = "";
  renderCalendar();
});
calendarEventForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = calendarEventTitle.value.trim();
  if (!selectedCalendarDate || !title) return;
  calendarEvents.push({
    id: `${Date.now()}-${Math.random()}`,
    title,
    date: selectedCalendarDate,
    type: calendarEventType.value,
  });
  saveCalendarEvents();
  calendarEventTitle.value = "";
  calendarEventType.value = "submission";
  renderCalendar();
  calendarEventTitle.focus();
});

function assignmentTypeLabel(type) {
  return ({ "lab-record": "Lab Record", assignment: "Assignment", exam: "Exam", project: "Project" })[type] || "Assignment";
}

assignmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = assignmentTitle.value.trim();
  const type = assignmentType.value;
  const date = assignmentDate.value;
  if (!title || !ASSIGNMENT_TYPES.includes(type) || !date) return;
  tasks.push({
    id: `${Date.now()}-${Math.random()}`,
    text: title,
    completed: false,
    priority: "medium",
    dueDate: date,
    category: type === "exam" ? "exam-prep" : "assignment",
    deadlineType: type,
    createdAt: Date.now(),
    completedAt: null,
  });
  saveTasks();
  assignmentForm.reset();
  currentFilter = "all";
  currentCategory = "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === "all";
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  subjectFilterButtons.forEach((button) => {
    const selected = button.dataset.categoryFilter === "all";
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  calendarViewDate = new Date(`${date}T00:00:00`);
  calendarViewDate.setDate(1);
  selectedCalendarDate = date;
  renderTasks();
  assignmentTitle.focus();
});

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
            deadlineType: ASSIGNMENT_TYPES.includes(task.deadlineType) ? task.deadlineType : "",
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

    if (task.deadlineType) {
      const assignmentKind = document.createElement("span");
      assignmentKind.className = "assignment-kind-badge";
      assignmentKind.textContent = assignmentTypeLabel(task.deadlineType);
      metadata.append(assignmentKind);
    }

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
  renderCalendar();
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
  updatePosterBounty();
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
  document.querySelector("#stats-completed-summary").textContent = String(tasks.filter((task) => task.completed).length);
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
