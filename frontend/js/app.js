const API_URL = "http://localhost:5000/api";

// 1. Add Task with Title, Description, Deadline & Status
async function addTask() {
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const deadline = document.getElementById("deadline").value;

    if (!title) {
        alert("Please enter task title");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                description,
                deadline,
                status: "pending"
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Failed to add task");
            return;
        }

        // Form reset
        document.getElementById("title").value = "";
        document.getElementById("description").value = "";
        document.getElementById("deadline").value = "";

        loadTasks();

    } catch (error) {
        console.error(error);
        alert("Server se connection nahi ho raha");
    }
}

// 2. Fetch and Display All Tasks
async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        const tasks = await response.json();

        const taskList = document.getElementById("taskList");
        taskList.innerHTML = "";

        tasks.forEach(task => {
            const div = document.createElement("div");
            div.className = `task-card ${task.status === "completed" ? "completed" : ""}`;

            const formattedDeadline = task.deadline 
                ? new Date(task.deadline).toLocaleDateString() 
                : "No deadline";

            div.innerHTML = `
                <div class="task-details">
                    <h3>${task.title}</h3>
                    <p>${task.description || "No description"}</p>
                    <p><strong>📅 Deadline:</strong> ${formattedDeadline}</p>
                    <p><strong>Status:</strong> <span class="badge ${task.status}">${task.status || "pending"}</span></p>
                </div>
                <div class="task-actions">
                    <button onclick="toggleStatus('${task._id}', '${task.status}')">
                        ${task.status === "completed" ? "Mark Pending" : "Mark Done"}
                    </button>
                    <button onclick="deleteTask('${task._id}')" class="btn-delete">Delete</button>
                </div>
                <hr style="margin: 15px 0; border: 0.5px solid #475569;" />
            `;

            taskList.appendChild(div);
        });

    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}

// 3. Toggle Status (Pending / Completed)
async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
        });
        loadTasks();
    } catch (error) {
        console.error("Status update error:", error);
    }
}

// 4. Delete Task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: "DELETE"
        });
        loadTasks();
    } catch (error) {
        console.error("Delete error:", error);
    }
}

// Initial Load
loadTasks();