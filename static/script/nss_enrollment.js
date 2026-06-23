document.addEventListener("DOMContentLoaded", () => {

    const yearSelect = document.getElementById('nssYear');
    const enrollmentCell = document.querySelector('tbody tr:nth-child(1) td:nth-child(2)');
    const registrationCell = document.querySelector('tbody tr:nth-child(2) td:nth-child(2)');

    const enrollmentData = JSON.parse(yearSelect.dataset.enrollments || '[]');
    const isAdmin = yearSelect.dataset.isAdmin === 'true';


    // ---------------- CREATE LINK ----------------
    function createLink(filename) {

        if (!filename) return document.createTextNode("No File");

        const a = document.createElement('a');

        // ✅ FIXED PATH
        a.href = `/view-nss-file/${filename}`;
        a.target = '_blank';
        a.className = isAdmin ? 'download-btn' : 'view-btn';
        a.textContent = isAdmin ? 'Download PDF' : 'View PDF';

        return a;
    }


    // ---------------- UPDATE LINKS ----------------
    function updateLinks(year) {

        let record = year
            ? enrollmentData.find(r => r.year === year)
            : enrollmentData[0] || null;

        enrollmentCell.innerHTML = '';
        registrationCell.innerHTML = '';

        if (record) {
            enrollmentCell.appendChild(createLink(record.enrollment_file));
            registrationCell.appendChild(createLink(record.registration_file));
        } else {
            enrollmentCell.textContent = 'No File';
            registrationCell.textContent = 'No File';
        }
    }


    // ---------------- REMOVE OLD OPTIONS ----------------
    while (yearSelect.options.length > 1) {
        yearSelect.remove(1);
    }


    // ---------------- POPULATE DROPDOWN ----------------
    const uniqueYears = [...new Set(enrollmentData.map(r => r.year))];

    uniqueYears.forEach(year => {
        const opt = document.createElement('option');
        opt.value = year;
        opt.textContent = year;
        yearSelect.appendChild(opt);
    });


    // ---------------- CHANGE EVENT ----------------
    yearSelect.addEventListener('change', () => {
        updateLinks(yearSelect.value);
    });


    // ---------------- INITIAL LOAD ----------------
    updateLinks(yearSelect.value);

});