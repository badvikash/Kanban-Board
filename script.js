let tasksData = {};

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");

const columns = [todo, progress, done];

const modal = document.querySelector(".modal");
const modalBG = document.querySelector(".bg");
const openModalBtn = document.querySelector("#toggle-modal");
const addTaskBtn = document.querySelector("#add-new-task");

let draggedTask = null;

function makeDraggable(task) {
  task.addEventListener("dragstart", () => {
    draggedTask = task;
  });
}

function updateCounts() {
  columns.forEach((column) => {
    column.querySelector(".right").textContent =
      column.querySelectorAll(".task").length;
  });
}

function saveTasks() {
  tasksData = {};

  columns.forEach((column) => {
    tasksData[column.id] = [...column.querySelectorAll(".task")].map(
      (task) => ({
        title: task.querySelector("h2").textContent,
        description: task.querySelector("p").textContent,
      })
    );
  });

  localStorage.setItem("tasksData", JSON.stringify(tasksData));
}

function refreshBoard() {
  updateCounts();
  saveTasks();
}

function createTask(title, description) {
  const task = document.createElement("div");

  task.classList.add("task");
  task.draggable = true;

  task.innerHTML = `
    <h2>${title}</h2>
    <p>${description}</p>
    <button>Delete</button>
  `;

  task.querySelector("button").addEventListener("click", () => {
    task.remove();
    refreshBoard();
  });

  makeDraggable(task);

  return task;
}

function loadTasks() {
  const savedTasks =
    JSON.parse(localStorage.getItem("tasksData")) || {};

  Object.entries(savedTasks).forEach(([columnId, tasks]) => {
    const column = document.getElementById(columnId);

    tasks.forEach(({ title, description }) => {
      column.appendChild(createTask(title, description));
    });
  });

  refreshBoard();
}

function addDrag(column) {
  column.addEventListener("dragenter", (e) => {
    e.preventDefault();
    column.classList.add("hover-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("hover-over");
  });

  column.addEventListener("dragover", (e) => {
    e.preventDefault();
  });

  column.addEventListener("drop", (e) => {
    e.preventDefault();

    if (draggedTask) {
      column.appendChild(draggedTask);
      refreshBoard();
    }

    column.classList.remove("hover-over");
  });
}

openModalBtn.addEventListener("click", () => {
  modal.classList.toggle("active");
});

modalBG.addEventListener("click", () => {
  modal.classList.remove("active");
});

addTaskBtn.addEventListener("click", () => {
  const title = document.querySelector("#task").value.trim();
  const description = document.querySelector("#des").value.trim();

  if (!title || !description) {
    alert("Please fill all fields");
    return;
  }

  todo.appendChild(createTask(title, description));

  document.querySelector("#task").value = "";
  document.querySelector("#des").value = "";

  modal.classList.remove("active");

  refreshBoard();
});

columns.forEach(addDrag);

loadTasks();