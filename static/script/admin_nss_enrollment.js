// ------------------- Toggle Other Year -------------------
function toggleOther(select) {
    const otherInput = document.getElementById('otherYear');

    if (select.value === 'Other') {
        otherInput.style.display = 'block';
        otherInput.required = true;
    } else {
        otherInput.style.display = 'none';
        otherInput.required = false;
    }
}

// ------------------- Global Variables -------------------
let enrollmentData = [];

// ------------------- Load Records On Page Load -------------------
async function loadEnrollments() {
    try {
        const response = await fetch('/get-nss-enrollments');
        const data = await response.json();

        enrollmentData = data;
        renderTable(enrollmentData);
        populateDropdownYears(enrollmentData);

    } catch (err) {
        console.error("Load error:", err);
    }
}

// ------------------- Populate Dropdown Years -------------------
function populateDropdownYears(data) {

    const yearDropdown = document.getElementById('yearSelect');
    const filterDropdown = document.getElementById('filterYear');

    if (!yearDropdown || !filterDropdown) return;

    const uniqueYears = [...new Set(data.map(item => item.year))];

    uniqueYears.forEach(year => {

        const exists = Array.from(yearDropdown.options)
            .some(opt => opt.value === year);

        if (!exists) {

            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;

            const otherOption = Array.from(yearDropdown.options)
                .find(opt => opt.value === "Other");

            if (otherOption) {
                yearDropdown.insertBefore(option, otherOption);
            } else {
                yearDropdown.appendChild(option);
            }
        }

        const existsFilter = Array.from(filterDropdown.options)
            .some(opt => opt.value === year);

        if (!existsFilter) {
            const option2 = document.createElement('option');
            option2.value = year;
            option2.textContent = year;
            filterDropdown.appendChild(option2);
        }
    });
}

// ------------------- FORM SUBMIT -------------------
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById('enrollmentForm');

    if (form) {
        form.addEventListener('submit', async function (e) {

            e.preventDefault();

            const yearSelect = document.getElementById('yearSelect');
            let year = yearSelect.value;
            const otherYear = document.getElementById('otherYear').value.trim();

            if (year === 'Other' && otherYear) {
                year = otherYear;
            }

            const formData = new FormData(this);
            formData.delete('year');
            formData.append('year', year);

            try {
                const response = await fetch('/admin/admin_nss_enrollment', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.status === 'success') {

                    alert("✅ " + data.msg);

                    enrollmentData.unshift(data.record);
                    renderTable(enrollmentData);
                    populateDropdownYears(enrollmentData);

                    this.reset();
                    toggleOther(yearSelect);

                } else {
                    alert("❌ " + data.msg);
                }

            } catch (err) {
                console.error(err);
                alert("❌ Something went wrong!");
            }
        });
    }

    loadEnrollments();
});

// ------------------- Render Table -------------------
function renderTable(data) {

    const tbody = document.getElementById('enrollmentTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    data.forEach((item, index) => {

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.year}</td>
            <td>
                <a href="/view-nss-file/${item.enrollment_file}" target="_blank">
                    ${item.enrollment_file}
                </a>
            </td>
            <td>
                <a href="/view-nss-file/${item.registration_file}" target="_blank">
                    ${item.registration_file}
                </a>
            </td>
            <td>
                <button onclick="editRecord(${item.id})">Edit</button>
                <button onclick="deleteRecord(${item.id})">Delete</button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// ------------------- Delete Record -------------------
async function deleteRecord(id) {

    if (!confirm("Are you sure you want to delete?")) return;

    try {
        const response = await fetch(`/delete-nss-enrollment/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (data.status === "success") {
            alert("✅ Deleted Successfully");
            loadEnrollments();
        } else {
            alert("❌ " + data.msg);
        }

    } catch (err) {
        console.error(err);
        alert("❌ Delete failed");
    }
}

// ------------------- Edit Record -------------------
function editRecord(id) {

    const record = enrollmentData.find(item => item.id === id);
    if (!record) return;

    const newYear = prompt("Enter new year:", record.year);
    if (!newYear) return;

    updateRecord(id, newYear);
}

// ------------------- Update Record -------------------
async function updateRecord(id, year) {

    try {
        const response = await fetch(`/update-nss-enrollment/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ year: year })
        });

        const data = await response.json();

        if (data.status === "success") {
            alert("✅ Updated Successfully");
            loadEnrollments();
        } else {
            alert("❌ " + data.msg);
        }

    } catch (err) {
        console.error(err);
        alert("❌ Update failed");
    }
}