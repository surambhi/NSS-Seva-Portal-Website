async function loadHistory() {

    const res = await fetch("/get-login-history");
    const data = await res.json();

    const table = document.getElementById("historyTable");
    table.innerHTML = "";

    if (data.length === 0) {
        table.innerHTML = "<tr><td colspan='5'>No Data Found</td></tr>";
        return;
    }

    data.forEach(row => {
        table.innerHTML += `
            <tr>
                <td>${row.username}</td>
                <td>${row.login_date}</td>
                <td>${row.login_time}</td>
                <td>
    <button class="edit-btn" onclick="editRow(${row.id}, '${row.username}')">
        Edit
    </button>
</td>

<td>
    <button class="delete-btn" onclick="deleteRow(${row.id})">
        Delete
    </button>
</td>

            </tr>
        `;
    });
}


async function deleteRow(id) {

    if (!confirm("Are you sure you want to delete?")) return;

    await fetch(`/delete-history/${id}`, {
        method: "DELETE"
    });

    alert("Deleted successfully");

    loadHistory();
}


async function editRow(id, oldUsername) {

    const newUsername = prompt("Enter new username:", oldUsername);

    if (!newUsername) return;

    await fetch(`/edit-history/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername })
    });

    alert("Updated successfully");

    loadHistory();
}


function goBack() {
    window.location.href = "/admin-dashboard";
}

loadHistory();
