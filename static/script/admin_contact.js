document.addEventListener("DOMContentLoaded", () => {
    const tableBody = document.getElementById("feedbackTable");

    function loadMessages() {
        fetch("/get-contact-messages")
            .then(res => res.json())
            .then(data => {
                tableBody.innerHTML = "";

                data.forEach((msg, index) => {
                    const row = document.createElement("tr");

                    row.innerHTML = `
                        <td>${index + 1}</td>
                        <td>${msg.name}</td>
                        <td>${msg.email}</td>
                        <td>${msg.message}</td>
                        <td>${new Date(msg.created_at).toLocaleString()}</td>
                        <td>
                            <button class="edit-btn" data-id="${msg.id}">Edit</button>
                            <button class="delete-btn" data-id="${msg.id}">Delete</button>
                        </td>
                    `;

                    tableBody.appendChild(row);
                });
            });
    }

    // ✅ ONE event listener for entire table
    tableBody.addEventListener("click", function (e) {

        const btn = e.target;
        const row = btn.closest("tr");
        if (!row) return;

       const id = btn.getAttribute("data-id");

        // ================= DELETE =================
        if (btn.classList.contains("delete-btn")) {

            if (confirm("Are you sure you want to delete this message?")) {
                fetch(`/delete-contact-message/${id}`, { method: "DELETE" })
                    .then(res => res.json())
                    .then(resp => {
                        if (resp.success) loadMessages();
                    });
            }
        }

        // ================= EDIT =================
        if (btn.classList.contains("edit-btn")) {

            const nameCell = row.children[1];
            const emailCell = row.children[2];
            const messageCell = row.children[3];

            const oldName = nameCell.textContent;
            const oldEmail = emailCell.textContent;
            const oldMessage = messageCell.textContent;

            nameCell.innerHTML = `<input type="text" value="${oldName}" class="edit-name">`;
            emailCell.innerHTML = `<input type="email" value="${oldEmail}" class="edit-email">`;
            messageCell.innerHTML = `<input type="text" value="${oldMessage}" class="edit-message">`;

            btn.textContent = "Save";
            btn.classList.remove("edit-btn");
            btn.classList.add("save-btn");
        }

        // ================= SAVE =================
        else if (btn.classList.contains("save-btn")) {

            const newName = row.querySelector(".edit-name").value;
            const newEmail = row.querySelector(".edit-email").value;
            const newMessage = row.querySelector(".edit-message").value;

            fetch(`/update-contact-message/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: newName,
                    email: newEmail,
                    message: newMessage
                })
            })
            .then(res => res.json())
            .then(resp => {
                if (resp.success) loadMessages();
            });
        }

    });

    loadMessages();
});