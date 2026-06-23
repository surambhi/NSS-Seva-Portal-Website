document.addEventListener("DOMContentLoaded", () => {

    const campTableBody = document.getElementById("campTableBody");
    const campForm = document.getElementById("campForm");
    const submitBtn = document.getElementById("submitBtn");

    const yearSelect = document.getElementById("yearSelect");
    const otherYearInput = document.getElementById("otherYear");

    const filterYear = document.getElementById("filterYear");   // ⭐ FILTER

    let editId = null;


    // ================= LOAD YEARS =================
    async function loadYears() {

        try {

            const res = await fetch("/get-camp-years");
            const years = await res.json();

            yearSelect.innerHTML = `<option value="">-- Select Year --</option>`;

            // ⭐ also fill filter dropdown
            if (filterYear) {
                filterYear.innerHTML = `<option value="">All Years</option>`;
            }

            years.forEach(row => {

                const option = document.createElement("option");
                option.value = row.year;
                option.textContent = row.year;

                yearSelect.appendChild(option);

                // add to filter
                if (filterYear) {
                    const opt2 = document.createElement("option");
                    opt2.value = row.year;
                    opt2.textContent = row.year;
                    filterYear.appendChild(opt2);
                }
            });

            // Add Other option
            const otherOption = document.createElement("option");
            otherOption.value = "Other";
            otherOption.textContent = "Other (Type New Year)";
            yearSelect.appendChild(otherOption);

        } catch (err) {

            console.error("Year load error", err);
        }
    }


    // ================= HANDLE OTHER YEAR =================
    yearSelect.addEventListener("change", () => {

        if (yearSelect.value === "Other") {

            otherYearInput.style.display = "block";
            otherYearInput.focus();

        } else {

            otherYearInput.style.display = "none";
            otherYearInput.value = "";
        }
    });


    // ================= LOAD CAMPS =================
    async function loadCamps() {

        let selectedYear = "";

        if (filterYear) {
            selectedYear = filterYear.value;
        }

        let url = "/get-camps";

        if (selectedYear) {
            url += "?year=" + encodeURIComponent(selectedYear);
        }

        const res = await fetch(url);
        const camps = await res.json();

        campTableBody.innerHTML = "";

        camps.forEach((camp, index) => {

            campTableBody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${camp.year || "-"}</td>

                <td>${camp.details ? `<a href="/view_camp_file/${camp.details}" target="_blank">View</a>` : "No File"}</td>

                <td>${camp.form ? `<a href="/view_camp_file/${camp.form}" target="_blank">View</a>` : "No File"}</td>

                <td>${camp.attendance ? `<a href="/view_camp_file/${camp.attendance}" target="_blank">View</a>` : "No File"}</td>

                <td>${camp.ppt ? `<a href="/view_camp_file/${camp.ppt}" target="_blank">View</a>` : "No File"}</td>

                <td>
                    <button onclick="editCamp(${camp.id}, '${camp.year || ""}')">Edit</button>
                    <button onclick="deleteCamp(${camp.id})">Delete</button>
                </td>
            </tr>
            `;
        });
    }


    // ⭐ FILTER CHANGE EVENT
    if (filterYear) {
        filterYear.addEventListener("change", loadCamps);
    }


    // ================= EDIT =================
    window.editCamp = function (id, year) {

        editId = id;

        const options = Array.from(yearSelect.options);
        const exists = options.some(opt => opt.value === year);

        if (exists) {

            yearSelect.value = year;
            otherYearInput.style.display = "none";

        } else {

            yearSelect.value = "Other";
            otherYearInput.style.display = "block";
            otherYearInput.value = year;
        }

        submitBtn.innerText = "Update Camp";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };


    // ================= DELETE =================
    window.deleteCamp = async function (id) {

        if (!confirm("Delete this camp?")) return;

        const res = await fetch(`/delete_camp_ajax/${id}`, {
            method: "DELETE"
        });

        const data = await res.json();

        if (data.success) {

            alert("Deleted ✅");

            loadCamps();
            loadYears();

        } else {

            alert("Delete failed");
        }
    };


    // ================= GET YEAR VALUE =================
    function getYearValue() {

        if (yearSelect.value === "Other") {

            return otherYearInput.value.trim();
        }

        return yearSelect.value;
    }


    // ================= SUBMIT =================
    campForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const selectedYear = getYearValue();

        if (!selectedYear) {

            alert("Please enter year");
            return;
        }

        const formData = new FormData(campForm);
        formData.set("year", selectedYear);

        let url = "/add-camp";

        if (editId) {
            url = `/edit_camp/${editId}`;
        }

        const res = await fetch(url, {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (data.success) {

            alert(editId ? "Updated ✅" : "Added ✅");

            resetForm();
            loadCamps();
            loadYears();

        } else {

            alert("Error occurred");
        }
    });


    // ================= RESET =================
    function resetForm() {

        editId = null;

        campForm.reset();

        yearSelect.value = "";
        otherYearInput.value = "";
        otherYearInput.style.display = "none";

        submitBtn.innerText = "Add Camp";
    }


    // ================= INITIAL LOAD =================
    loadYears();
    loadCamps();

});
