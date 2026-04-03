const config = window.APP_CONFIG || {};
const appNameEl = document.getElementById("app-name");
const taskListEl = document.getElementById("task-list");
const loadingEl = document.getElementById("loading");
const formMessageEl = document.getElementById("form-message");
const formEl = document.getElementById("task-form");
const refreshBtn = document.getElementById("refresh-btn");
const apiBaseUrl = config.API_BASE_URL || "/api/tasks";

appNameEl.textContent = config.APP_NAME || "DevOps Mini Project";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function loadTasks() {
  loadingEl.textContent = "Loading tasks...";
  taskListEl.innerHTML = "";

  try {
    const response = await fetch(apiBaseUrl);
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.message || "Failed to load tasks.");
    }

    const tasks = payload.data || [];

    if (tasks.length === 0) {
      loadingEl.textContent = "No tasks yet. Add your first task.";
      return;
    }

    loadingEl.textContent = "";
    taskListEl.innerHTML = tasks
      .map(
        (task) => `
          <article class="task-item ${task.is_done ? "done" : ""}">
            <div>
              <h3>${escapeHtml(task.title)}</h3>
              <p>${escapeHtml(task.description || "No description")}</p>
              <small>Status: <strong>${task.is_done ? "Done" : "Pending"}</strong></small>
            </div>
            <button data-id="${task.id}" data-done="${task.is_done}">
              ${task.is_done ? "Mark Pending" : "Mark Done"}
            </button>
          </article>
        `
      )
      .join("");

    document.querySelectorAll(".task-item button").forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.getAttribute("data-id");
        const currentDone = button.getAttribute("data-done") === "true";
        await updateTask(id, !currentDone);
      });
    });
  } catch (error) {
    loadingEl.textContent = error.message || "Failed to load tasks.";
  }
}

async function updateTask(id, isDone) {
  try {
    const response = await fetch(`${apiBaseUrl}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isDone }),
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.message || "Failed to update task.");
    }

    await loadTasks();
  } catch (error) {
    alert(error.message || "Failed to update task.");
  }
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessageEl.textContent = "";

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();

  try {
    const response = await fetch(apiBaseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, description }),
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.message || "Failed to create task.");
    }

    formEl.reset();
    formMessageEl.textContent = "Task created successfully.";
    await loadTasks();
  } catch (error) {
    formMessageEl.textContent = error.message || "Failed to create task.";
  }
});

refreshBtn.addEventListener("click", loadTasks);
loadTasks();
