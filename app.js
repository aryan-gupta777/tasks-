(() => {
  "use strict";

  const STORAGE_KEY = "fsd02-task-list";

  // Supplied-style save/load helpers keep persistence in one place.
  function saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error("Could not save tasks:", error);
      return false;
    }
  }

  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter(task => task && typeof task.id === "string" && typeof task.text === "string")
        : [];
    } catch (error) {
      console.error("Could not load saved tasks:", error);
      return [];
    }
  }

  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const emptyState = document.querySelector("#empty-state");
  const count = document.querySelector("#task-count");
  const message = document.querySelector("#form-message");
  const clearButton = document.querySelector("#clear-button");
  const saveStatus = document.querySelector("#save-status");

  let tasks = loadTasks();

  function updateStatus(saved) {
    saveStatus.textContent = saved ? "Saved on this device" : "Could not save — check browser storage";
  }

  function persistAndRender() {
    updateStatus(saveTasks(tasks));
    renderTasks();
  }

  function renderTasks() {
    list.replaceChildren();

    tasks.forEach(task => {
      const item = document.createElement("li");
      item.className = "task-item";

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);
      deleteButton.addEventListener("click", () => {
        tasks = tasks.filter(current => current.id !== task.id);
        persistAndRender();
      });

      item.append(text, deleteButton);
      list.append(item);
    });

    const total = tasks.length;
    count.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
    emptyState.hidden = total !== 0;
    clearButton.hidden = total === 0;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();

    if (!text) {
      message.textContent = "Please enter a task before adding it.";
      input.focus();
      return;
    }

    tasks.push({ id: makeId(), text });
    input.value = "";
    message.textContent = "";
    persistAndRender();
    input.focus();
  });

  clearButton.addEventListener("click", () => {
    tasks = [];
    persistAndRender();
  });

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  renderTasks();
})();
