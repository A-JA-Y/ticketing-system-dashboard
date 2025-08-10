let tickets = [
  {
    id: "t1",
    title: "Design Landing Page",
    description:
      "Create a modern and engaging design for the new landing page.",
    stage: "todo",
  },
  {
    id: "t2",
    title: "Develop User Authentication",
    description:
      "Implement user signup, login, and password reset functionalities.",
    stage: "in-progress",
  },
  {
    id: "t3",
    title: "Fix Bug in Dashboard",
    description: "Dashboard data is not loading correctly for certain users.",
    stage: "todo",
  },
  {
    id: "t4",
    title: "Prepare Q3 Report",
    description:
      "Compile all sales and marketing data for the quarterly report.",
    stage: "done",
  },
  {
    id: "t5",
    title: "Set up CI/CD Pipeline",
    description:
      "Automate build and deployment processes for the main application.",
    stage: "in-progress",
  },
];

localStorage.setItem("tickets", JSON.stringify(tickets));


let currentDraggingTicketId = null;

const todoColumn = document.getElementById("tickets-todo");
const inProgressColumn = document.getElementById("tickets-in-progress");
const doneColumn = document.getElementById("tickets-done");
const addTicketBtn = document.getElementById("addTicketBtn");
const ticketModal = document.getElementById("ticketModal");
const modalTitle = document.getElementById("modal-title");
const ticketForm = document.getElementById("ticketForm");
const ticketIdInput = document.getElementById("ticketId");
const ticketTitleInput = document.getElementById("ticketTitle");
const ticketDescriptionInput = document.getElementById("ticketDescription");
const ticketStageSelect = document.getElementById("ticketStage");
const cancelBtn = document.getElementById("cancelBtn");

function renderTickets() {
  todoColumn.innerHTML = "";
  inProgressColumn.innerHTML = "";
  doneColumn.innerHTML = "";

  tickets.forEach((ticket) => {
    const ticketCard = document.createElement("div");
    ticketCard.id = `ticket-${ticket.id}`;
    ticketCard.classList.add("kanban-ticket-card");
    ticketCard.setAttribute("draggable", "true");
    ticketCard.setAttribute("data-ticket-id", ticket.id);

    ticketCard.innerHTML = `
                    <h3 class="text-lg font-semibold mb-1">${ticket.title}</h3>
                    <p class="text-sm text-gray-700">${ticket.description}</p>
                    <div class="ticket-actions">
                        <button class="ticket-action-btn edit" data-id="${ticket.id}">Edit</button>
                        <button class="ticket-action-btn delete" data-id="${ticket.id}">Delete</button>
                    </div>
                `;

    ticketCard.addEventListener("dragstart", handleDragStart);

    ticketCard
      .querySelector(".edit")
      .addEventListener("click", () => openEditModal(ticket.id));
    ticketCard
      .querySelector(".delete")
      .addEventListener("click", () => deleteTicket(ticket.id));

    if (ticket.stage === "todo") {
      todoColumn.appendChild(ticketCard);
    } else if (ticket.stage === "in-progress") {
      inProgressColumn.appendChild(ticketCard);
    } else if (ticket.stage === "done") {
      doneColumn.appendChild(ticketCard);
    }
  });
}

function openCreateModal() {
  modalTitle.textContent = "Create New Ticket";
  ticketIdInput.value = "";
  ticketForm.reset();
  ticketModal.classList.add("open");
}

function openEditModal(ticketId) {
  const ticket = tickets.find((t) => t.id === ticketId);
  if (ticket) {
    modalTitle.textContent = "Edit Ticket";
    ticketIdInput.value = ticket.id;
    ticketTitleInput.value = ticket.title;
    ticketDescriptionInput.value = ticket.description;
    ticketStageSelect.value = ticket.stage;
    ticketModal.classList.add("open");
  }
}

function closeModal() {
  ticketModal.classList.remove("open");
}

function handleTicketFormSubmit(event) {
  event.preventDefault();

  const id = ticketIdInput.value;
  const title = ticketTitleInput.value.trim();
  const description = ticketDescriptionInput.value.trim();
  const stage = ticketStageSelect.value;

  if (!title) {
    alert("Ticket title cannot be empty!");
    return;
  }

  if (id) {
    const ticketIndex = tickets.findIndex((t) => t.id === id);
    if (ticketIndex > -1) {
      tickets[ticketIndex] = {
        ...tickets[ticketIndex],
        title,
        description,
        stage,
      };
    }
  } else {
    const newId =
      "t" +
      (tickets.length
        ? Math.max(...tickets.map((t) => parseInt(t.id.substring(1)))) + 1
        : 1);
    tickets.push({ id: `t${newId}`, title, description, stage });
  }

  renderTickets();
  closeModal();
}

function deleteTicket(ticketId) {
  if (confirm("Are you sure you want to delete this ticket?")) {
    tickets = tickets.filter((ticket) => ticket.id !== ticketId);
    renderTickets();
}

}

function handleDragStart(event) {
  currentDraggingTicketId = event.target.dataset.ticketId;
  event.dataTransfer.setData("text/plain", currentDraggingTicketId);
  event.dataTransfer.effectAllowed = "move";
  event.target.classList.add("opacity-50");
}

function handleDragOver(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
}

function handleDragEnter(event) {
  event.preventDefault();
  const column = event.currentTarget;
  column.classList.add("ring-4", "ring-blue-400", "ring-inset");
}

function handleDragLeave(event) {
  const column = event.currentTarget;
  column.classList.remove("ring-4", "ring-blue-400", "ring-inset");
}

function handleDrop(event) {
  event.preventDefault();
  const dropTargetColumn = event.currentTarget;
  const newStage = dropTargetColumn.dataset.stage;

  dropTargetColumn.classList.remove("ring-4", "ring-blue-400", "ring-inset");

  const draggedTicket = tickets.find((t) => t.id === currentDraggingTicketId);
  if (draggedTicket && draggedTicket.stage !== newStage) {
    draggedTicket.stage = newStage;
    renderTickets();
  }

  const draggedElement = document.getElementById(
    `ticket-${currentDraggingTicketId}`
  );
  if (draggedElement) {
    draggedElement.classList.remove("opacity-50");
  }
  currentDraggingTicketId = null;
}

function handleDragEnd(event) {
  event.target.classList.remove("opacity-50");
  currentDraggingTicketId = null;
  document.querySelectorAll(".kanban-column").forEach((col) => {
    col.classList.remove("ring-4", "ring-blue-400", "ring-inset");
  });
}

addTicketBtn.addEventListener("click", openCreateModal);
cancelBtn.addEventListener("click", closeModal);
ticketModal.addEventListener("click", (event) => {
  if (event.target === ticketModal) {
    closeModal();
  }
});
ticketForm.addEventListener("submit", handleTicketFormSubmit);

document.querySelectorAll(".kanban-column").forEach((column) => {
  column.addEventListener("dragover", handleDragOver);
  column.addEventListener("drop", handleDrop);
  column.addEventListener("dragenter", handleDragEnter);
  column.addEventListener("dragleave", handleDragLeave);
});

document.addEventListener("dragend", handleDragEnd);

document.addEventListener("DOMContentLoaded", renderTickets);

function alert(message) {
  const modal = document.createElement("div");
  modal.classList.add("modal-overlay", "open");
  modal.innerHTML = `
                <div class="modal-content !w-auto !max-w-xs">
                    <h3 class="modal-header !text-xl !mb-4">Alert</h3>
                    <p class="text-gray-700 mb-6 text-center">${message}</p>
                    <div class="modal-footer !justify-center">
                        <button class="modal-btn save" onclick="this.closest('.modal-overlay').remove()">OK</button>
                    </div>
                </div>
            `;
  document.body.appendChild(modal);
}

function confirm(message) {
  return new Promise((resolve) => {
    const modal = document.createElement("div");
    modal.classList.add("modal-overlay", "open");
    modal.innerHTML = `
                    <div class="modal-content !w-auto !max-w-xs">
                        <h3 class="modal-header !text-xl !mb-4">Confirm</h3>
                        <p class="text-gray-700 mb-6 text-center">${message}</p>
                        <div class="modal-footer !justify-center">
                            <button class="modal-btn cancel" onclick="this.closest('.modal-overlay').remove(); resolve(false);">Cancel</button>
                            <button class="modal-btn save" onclick="this.closest('.modal-overlay').remove(); resolve(true);">Confirm</button>
                        </div>
                    </div>
                `;
    document.body.appendChild(modal);
  });
}

window.alert = alert;
window.confirm = confirm;
