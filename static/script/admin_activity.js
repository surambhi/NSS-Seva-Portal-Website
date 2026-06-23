let editId = null;
let allActivities = [];

// ================= ENABLE YEAR INPUT =================
document.getElementById("activityName").addEventListener("input", function () {
    const yearSelect = document.getElementById("yearSelect");
    yearSelect.disabled = !this.value.trim();
});

// ================= LOAD YEARS INTO SELECT + FILTER =================
async function loadYears() {
    try {
        const res = await fetch("/get-years");
        const data = await res.json();

        const yearSelect = document.getElementById("yearSelect");
        const filterSelect = document.getElementById("filterYear");

        yearSelect.innerHTML = `<option value="">Select Year</option>`;
        filterSelect.innerHTML = `<option value="">All Years</option>`;

        data.forEach(row => {
            const option = document.createElement("option");
            option.value = row.year;
            option.textContent = row.year;
            yearSelect.appendChild(option);

            const filterOption = document.createElement("option");
            filterOption.value = row.year;
            filterOption.textContent = row.year;
            filterSelect.appendChild(filterOption);
        });

        // Add "Other" option at end
        const other = document.createElement("option");
        other.value = "Other";
        other.textContent = "Other (Type New Year)";
        yearSelect.appendChild(other);

    } catch (error) {
        console.error("Error loading years:", error);
    }
}

// ================= HANDLE "OTHER" YEAR =================
function checkOtherYear(value) {
    const otherInput = document.getElementById("otherYear");

    if (value === "Other") {
        otherInput.style.display = "block";
        otherInput.focus();
    } else {
        otherInput.style.display = "none";
        otherInput.value = "";
    }
}

// ================= GET YEAR VALUE =================
function getYearValue() {
    const select = document.getElementById("yearSelect");
    const other = document.getElementById("otherYear");

    if (select.value === "Other") {
        return other.value.trim();
    }
    return select.value;
}

// ================= LOAD ACTIVITIES =================
async function loadActivities() {
    try {
        const res = await fetch("/get-activities");
        const data = await res.json();
        allActivities = data;
        displayActivities(allActivities);
    } catch (error) {
        console.error("Error loading activities:", error);
    }
}

// ================= DISPLAY ACTIVITIES =================
function displayActivities(activities) {
    const table = document.querySelector("#activityTable tbody");
    table.innerHTML = "";

    activities.forEach((row, index) => {
        // Gallery thumbnails
        let galleryHTML = "No Images";
        if (row.images) {
            const imgs = row.images.split(",");
            galleryHTML = imgs.map(img => `
                <a href="/uploads/${img}" target="_blank">
                    <img src="/uploads/${img}"
                         style="width:50px;height:50px;object-fit:cover;margin-right:3px;border-radius:4px;">
                </a>
            `).join("");
        }

        // Report link
        let reportHTML = "No File";
        if (row.report) {
            reportHTML = `<a href="/view_activity_file/${row.report}" target="_blank">View PDF</a>`;
        }

        table.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${row.name}</td>
                <td>${row.year}</td>
                <td>${reportHTML}</td>
                <td>${galleryHTML}</td>
                <td>
                    <button onclick="setEdit(${row.id}, \`${row.name}\`, \`${row.year}\`)">
                        Edit
                    </button>
                </td>
                <td>
                    <button onclick="deleteActivity(${row.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

// ================= FILTER ACTIVITIES =================
function filterActivities() {
    const selectedYear = document.getElementById("filterYear").value;

    if (!selectedYear) {
        displayActivities(allActivities);
    } else {
        const filtered = allActivities.filter(act => act.year === selectedYear);
        displayActivities(filtered);
    }
}

// ================= SET EDIT =================
function setEdit(id, name, year) {
    editId = id;

    document.getElementById("activityName").value = name;
    document.getElementById("yearSelect").disabled = false;

    const select = document.getElementById("yearSelect");
    const otherInput = document.getElementById("otherYear");

    let found = false;

    Array.from(select.options).forEach(option => {
        if (option.value === year) {
            select.value = year;
            found = true;
        }
    });

    if (!found) {
        select.value = "Other";
        otherInput.style.display = "block";
        otherInput.value = year;
    } else {
        otherInput.style.display = "none";
        otherInput.value = "";
    }

    document.getElementById("addBtn").innerText = "Update Activity";
}

// ================= ADD OR UPDATE =================
async function addActivity() {
    const name = document.getElementById("activityName").value.trim();
    const year = getYearValue();
    const report = document.getElementById("activityReport").files[0];
    const images = document.getElementById("activityImages").files;

    if (!name || !year) {
        alert("Please fill all fields");
        return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("year", year);

    if (report) formData.append("report", report);

    for (let i = 0; i < images.length; i++) {
        formData.append("images", images[i]);
    }

    try {
        let url = "/add-activity";
        if (editId) url = `/edit-activity/${editId}`;

        const res = await fetch(url, {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (data.success) {
            alert(editId ? "Updated Successfully ✅" : "Added Successfully ✅");
            resetForm();
            await loadYears();
            await loadActivities();
            filterActivities();
        } else {
            alert("Something went wrong.");
        }

    } catch (error) {
        console.error("Error saving activity:", error);
        alert("Server error occurred.");
    }
}

// ================= DELETE =================
async function deleteActivity(id) {
    if (!confirm("Delete this activity?")) return;

    try {
        const res = await fetch(`/delete-activity/${id}`, {
            method: "DELETE"
        });

        const data = await res.json();

        if (data.success) {
            alert("Deleted Successfully ✅");
            await loadYears();
            await loadActivities();
            filterActivities();
        } else {
            alert("Delete failed.");
        }

    } catch (error) {
        console.error("Delete error:", error);
    }
}

// ================= RESET =================
function resetForm() {
    editId = null;

    document.getElementById("activityName").value = "";
    document.getElementById("yearSelect").value = "";
    document.getElementById("yearSelect").disabled = true;

    document.getElementById("otherYear").value = "";
    document.getElementById("otherYear").style.display = "none";

    document.getElementById("activityReport").value = "";
    document.getElementById("activityImages").value = "";

    document.getElementById("addBtn").innerText = "Add Activity";
}

// ================= AUTO LOAD =================
window.onload = async () => {
    resetForm();
    await loadYears();
    await loadActivities();
};