class TodoApp {
  constructor() {
    this.tasks = this.loadTasks();
    this.currentFilter = "all";
    this.searchQuery = "";

    this.taskForm = document.getElementById("task-form");
    this.taskTitleInput = document.getElementById("task-title");
    this.taskCategoryInput = document.getElementById("task-category");
    this.taskPriorityInput = document.getElementById("task-priority");
    this.taskDateInput = document.getElementById("task-date");

    this.taskList = document.getElementById("task-list");
    this.emptyState = document.getElementById("empty-state");
    this.searchInput = document.getElementById("search-input");
    this.filterButtons = document.querySelectorAll(".filter-btn");
    this.clearCompletedBtn = document.getElementById("clear-completed");

    this.progressFill = document.getElementById("progress-fill");
    this.progressText = document.getElementById("progress-text");
    this.taskCounter = document.getElementById("task-counter");
    this.currentDateEl = document.getElementById("current-date");

    this.editModal = document.getElementById("edit-modal");
    this.editForm = document.getElementById("edit-form");
    this.editIdInput = document.getElementById("edit-id");
    this.editTitleInput = document.getElementById("edit-title");
    this.editCategoryInput = document.getElementById("edit-category");
    this.editPriorityInput = document.getElementById("edit-priority");
    this.editDateInput = document.getElementById("edit-date");
    this.closeModalBtn = document.getElementById("close-modal");
    this.cancelEditBtn = document.getElementById("cancel-edit");

    this.toastContainer = document.getElementById("toast-container");

    this.init();
  }

  init() {
    this.displayCurrentDate();
    this.bindEvents();
    this.render();
  }

  loadTasks() {
    try {
      const saved = localStorage.getItem("taskflow_tasks");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  saveTasks() {
    try {
      localStorage.setItem("taskflow_tasks", JSON.stringify(this.tasks));
    } catch (error) {
      this.showToast("No se pudo guardar en el navegador", "#ef4444");
    }
  }

  displayCurrentDate() {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    };
    this.currentDateEl.textContent = new Date().toLocaleDateString("es-ES", options);
  }

  getLocalDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  bindEvents() {
    this.taskForm.addEventListener("submit", (event) => {
      event.preventDefault();
      this.addTask();
    });

    this.searchInput.addEventListener("input", (event) => {
      this.searchQuery = event.target.value.toLowerCase().trim();
      this.render();
    });

    this.filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        this.filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
        this.currentFilter = button.dataset.filter;
        this.render();
      });
    });

    this.clearCompletedBtn.addEventListener("click", () => {
      this.clearCompleted();
    });

    this.editForm.addEventListener("submit", (event) => {
      event.preventDefault();
      this.saveEditedTask();
    });

    this.closeModalBtn.addEventListener("click", () => this.closeModal());
    this.cancelEditBtn.addEventListener("click", () => this.closeModal());

    this.editModal.addEventListener("click", (event) => {
      if (event.target === this.editModal) {
        this.closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !this.editModal.classList.contains("hidden")) {
        this.closeModal();
      }
    });
  }

  addTask() {
    const title = this.taskTitleInput.value.trim();
    if (!title) return;

    const newTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title,
      category: this.taskCategoryInput.value,
      priority: this.taskPriorityInput.value,
      dueDate: this.taskDateInput.value,
      completed: false
    };

    this.tasks.unshift(newTask);
    this.saveTasks();
    this.taskForm.reset();
    this.taskPriorityInput.value = "media";
    this.render();
    this.showToast("Tarea agregada");
  }

  toggleTask(id) {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) return;

    task.completed = !task.completed;
    this.saveTasks();
    this.render();
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter((item) => item.id !== id);
    this.saveTasks();
    this.render();
    this.showToast("Tarea eliminada", "#ef4444");
  }

  clearCompleted() {
    const completedCount = this.tasks.filter((item) => item.completed).length;
    if (completedCount === 0) {
      this.showToast("No hay tareas completadas", "#f59e0b");
      return;
    }

    this.tasks = this.tasks.filter((item) => !item.completed);
    this.saveTasks();
    this.render();
    this.showToast("Completadas eliminadas", "#10b981");
  }

  openEditModal(id) {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) return;

    this.editIdInput.value = task.id;
    this.editTitleInput.value = task.title;
    this.editCategoryInput.value = task.category;
    this.editPriorityInput.value = task.priority;
    this.editDateInput.value = task.dueDate || "";

    this.editModal.classList.remove("hidden");
    this.editTitleInput.focus();
  }

  closeModal() {
    this.editModal.classList.add("hidden");
    this.editForm.reset();
  }

  saveEditedTask() {
    const id = this.editIdInput.value;
    const newTitle = this.editTitleInput.value.trim();
    if (!newTitle) return;

    const taskIndex = this.tasks.findIndex((item) => item.id === id);
    if (taskIndex === -1) return;

    this.tasks[taskIndex] = {
      id: this.tasks[taskIndex].id,
      title: newTitle,
      category: this.editCategoryInput.value,
      priority: this.editPriorityInput.value,
      dueDate: this.editDateInput.value,
      completed: this.tasks[taskIndex].completed
    };

    this.saveTasks();
    this.closeModal();
    this.render();
    this.showToast("Tarea actualizada", "#10b981");
  }

  getFilteredTasks() {
    return this.tasks.filter((task) => {
      const matchesFilter =
        this.currentFilter === "all" ||
        (this.currentFilter === "completed" && task.completed) ||
        (this.currentFilter === "pending" && !task.completed);

      const matchesSearch =
        this.searchQuery === "" ||
        task.title.toLowerCase().includes(this.searchQuery) ||
        task.category.toLowerCase().includes(this.searchQuery);

      return matchesFilter && matchesSearch;
    });
  }

  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter((item) => item.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    this.progressFill.style.width = `${percentage}%`;
    this.progressText.textContent = `${percentage}%`;
    this.taskCounter.textContent = `${completed} de ${total} completadas`;
  }

  isOverdue(dueDate, completed) {
    if (!dueDate || completed) return false;
    return dueDate < this.getLocalDateString();
  }

  render() {
    this.updateStats();
    const filteredTasks = this.getFilteredTasks();
    this.taskList.textContent = "";

    if (filteredTasks.length === 0) {
      this.emptyState.classList.remove("hidden");
      return;
    }

    this.emptyState.classList.add("hidden");

    filteredTasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item priority-${task.priority}`;
      if (task.completed) {
        li.classList.add("completed");
      }

      const leftDiv = document.createElement("div");
      leftDiv.className = "task-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "custom-checkbox";
      checkbox.checked = Boolean(task.completed);
      checkbox.setAttribute("aria-label", "Marcar tarea");
      checkbox.addEventListener("change", () => this.toggleTask(task.id));

      const detailsDiv = document.createElement("div");
      detailsDiv.className = "task-details";

      const titleSpan = document.createElement("span");
      titleSpan.className = "task-title";
      titleSpan.textContent = task.title;

      const metaDiv = document.createElement("div");
      metaDiv.className = "task-meta";

      const catBadge = document.createElement("span");
      catBadge.className = "badge badge-cat";
      catBadge.textContent = task.category;

      const priorityBadge = document.createElement("span");
      priorityBadge.className = `badge badge-${task.priority}`;
      priorityBadge.textContent = `Prioridad ${task.priority}`;

      metaDiv.appendChild(catBadge);
      metaDiv.appendChild(priorityBadge);

      if (task.dueDate) {
        const overdue = this.isOverdue(task.dueDate, task.completed);
        const dateSpan = document.createElement("span");
        dateSpan.className = overdue ? "task-date overdue" : "task-date";

        const calIcon = document.createElement("i");
        calIcon.className = "ph ph-calendar-blank";

        const dateText = document.createTextNode(
          ` ${task.dueDate}${overdue ? " (Vencida)" : ""}`
        );

        dateSpan.appendChild(calIcon);
        dateSpan.appendChild(dateText);
        metaDiv.appendChild(dateSpan);
      }

      detailsDiv.appendChild(titleSpan);
      detailsDiv.appendChild(metaDiv);

      leftDiv.appendChild(checkbox);
      leftDiv.appendChild(detailsDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-action btn-edit";
      editBtn.title = "Editar";
      editBtn.innerHTML = `<i class="ph ph-pencil-simple"></i>`;
      editBtn.addEventListener("click", () => this.openEditModal(task.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-action btn-delete";
      deleteBtn.title = "Eliminar";
      deleteBtn.innerHTML = `<i class="ph ph-trash"></i>`;
      deleteBtn.addEventListener("click", () => this.deleteTask(task.id));

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(leftDiv);
      li.appendChild(actionsDiv);
      this.taskList.appendChild(li);
    });
  }

  showToast(message, color = "#6366f1") {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.style.borderLeftColor = color;
    toast.textContent = message;
    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2400);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TodoApp();
});