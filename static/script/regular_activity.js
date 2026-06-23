let activities = [];
let currentGallery = [];
let currentIndex = 0;

// ---------------- LOAD ACTIVITIES ----------------
async function loadActivities() {
  try {
    const res = await fetch("/get-activities");
    activities = await res.json();

    const tableBody = document.getElementById("activityTableBody");
    const yearFilter = document.getElementById("yearFilter");

    // Get unique years and populate filter
    const years = [...new Set(activities.map(a => a.year))].sort().reverse();
    yearFilter.innerHTML = '<option value="">All Years</option>';
    years.forEach(y => {
      const opt = document.createElement("option");
      opt.value = y;
      opt.textContent = y;
      yearFilter.appendChild(opt);
    });

    renderTable(activities);

    yearFilter.onchange = function () {
      const selected = this.value;
      const filtered = selected ? activities.filter(a => a.year === selected) : activities;
      renderTable(filtered);
    };
  } catch (err) {
    console.error("Error loading activities:", err);
  }
}

// ---------------- RENDER TABLE ----------------
function renderTable(data) {
  const tableBody = document.getElementById("activityTableBody");
  tableBody.innerHTML = "";

  data.forEach((act, index) => {
    const reportHTML = act.report
      ? `<a href="/view_activity_file/${act.report}" target="_blank" class="download-btn">View</a>`
      : "No File";

    const galleryHTML = act.images
      ? `<button class="download-btn gallery-btn" data-index="${index}">View</button>`
      : "No Images";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${act.name}</td>
      <td>${reportHTML}</td>
      <td>${galleryHTML}</td>
    `;
    tableBody.appendChild(tr);
  });

  attachLightbox();
}

// ---------------- LIGHTBOX ----------------
function attachLightbox() {
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");

  // Open lightbox when gallery button is clicked
  document.querySelectorAll(".gallery-btn").forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.index);
      currentGallery = activities[idx].images.split(",");
      currentIndex = 0;
      lightboxImg.src = `/uploads/${currentGallery[currentIndex]}`;
      lightboxModal.style.display = "flex";
    };
  });

  // Close lightbox
  closeBtn.onclick = () => (lightboxModal.style.display = "none");
  lightboxModal.onclick = e => {
    if (e.target === lightboxModal) lightboxModal.style.display = "none";
  };

  // Previous image
  prevBtn.onclick = () => {
    if (currentGallery.length === 0) return;
    currentIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
    lightboxImg.src = `/uploads/${currentGallery[currentIndex]}`;
  };

  // Next image
  nextBtn.onclick = () => {
    if (currentGallery.length === 0) return;
    currentIndex = (currentIndex + 1) % currentGallery.length;
    lightboxImg.src = `/uploads/${currentGallery[currentIndex]}`;
  };
}

// ---------------- INIT ----------------
window.onload = () => loadActivities();