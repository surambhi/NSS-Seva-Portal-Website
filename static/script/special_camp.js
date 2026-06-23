document.addEventListener("DOMContentLoaded", () => {

  const yearDropdown = document.getElementById("campYear");
  const campTableBody = document.querySelector(".camp-box tbody");
  const pptContainer = document.getElementById("pptContainer");

  function loadCampData(selectedYear) {

    fetch(`/get-camps?year=${selectedYear}`)
      .then(response => response.json())
      .then(camps => {

        campTableBody.innerHTML = "";
        pptContainer.innerHTML = "";

        if (!camps || camps.length === 0) {
          campTableBody.innerHTML =
            `<tr><td colspan="2">No Camp Data Available</td></tr>`;
          return;
        }

        // 🔥 Ensure exact year match
        const camp = camps.find(c => c.year == selectedYear);

        if (!camp) {
          campTableBody.innerHTML =
            `<tr><td colspan="2">No Camp Data Available</td></tr>`;
          return;
        }

        // ======================
        // TABLE DATA
        // ======================
        campTableBody.innerHTML = `
          <tr>
            <td>Details of Camp (${camp.year})</td>
            <td>
              ${camp.details
                ? `<a href="/view_camp_file/${camp.details}" target="_blank" class="view-btn">View</a>`
                : "No File"}
            </td>
          </tr>

          <tr>
            <td>Consolidated Form (${camp.year})</td>
            <td>
              ${camp.form
                ? `<a href="/view_camp_file/${camp.form}" target="_blank" class="view-btn">View</a>`
                : "No File"}
            </td>
          </tr>

          <tr>
            <td>Student Attendance (${camp.year})</td>
            <td>
              ${camp.attendance
                ? `<a href="/view_camp_file/${camp.attendance}" target="_blank" class="view-btn">View</a>`
                : "No File"}
            </td>
          </tr>
        `;

        // ======================
        // PPT SECTION (Only Selected Year)
        // ======================
        if (camp.ppt) {
          pptContainer.innerHTML = `
            <div style="margin-top:40px; background:white; padding:30px; border-radius:18px; box-shadow:0 8px 25px rgba(0,0,0,0.08);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;">
                <div>
                  <h4 style="margin-bottom:8px;">
                    Residential Camp PPT (${camp.year})
                  </h4>
                  <p style="margin:0;">
                    View NSS Residential Camp Presentation.
                  </p>
                </div>
                <a href="/view_camp_file/${camp.ppt}"
                   target="_blank"
                   class="view-btn">
                   View
                </a>
              </div>
            </div>
          `;
        } else {
          pptContainer.innerHTML = "";
        }

      })
      .catch(error => {
        console.error("Error loading camp data:", error);
        campTableBody.innerHTML =
          `<tr><td colspan="2">Error Loading Data</td></tr>`;
      });
  }

  // 🔥 Dropdown change event
  yearDropdown.addEventListener("change", () => {
    const selectedYear = yearDropdown.value;
    if (selectedYear) {
      loadCampData(selectedYear);
    }
  });

  // Optional: Load first year automatically on page load
  if (yearDropdown.value) {
    loadCampData(yearDropdown.value);
  }

  // Footer year
  const yearElement = document.getElementById("year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

});