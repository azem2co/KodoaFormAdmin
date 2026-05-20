const API_URL = "https://sheetdb.io/api/v1/inghq54xs6f5d";
let volunteers = [];
let filteredVolunteers = [];

// DOM Elements
const tableBody = document.getElementById("table-body");
const searchInput = document.getElementById("search-input");
const genderFilter = document.getElementById("gender-filter");
const emptyState = document.getElementById("empty-state");
const modalOverlay = document.getElementById("modal-overlay");
const closeModal = document.getElementById("close-modal");
const modalDetails = document.getElementById("modal-details");
const modalName = document.getElementById("modal-name");

// Stats Elements
const statTotal = document.getElementById("stat-total");
const statGender = document.getElementById("stat-gender");
const statAge = document.getElementById("stat-age");

// Fetch Data
async function fetchData() {
  showSkeleton();
  try {
    const response = await fetch(API_URL);
    volunteers = await response.json();
    filteredVolunteers = [...volunteers];
    updateStats();
    renderTable();
  } catch (error) {
    console.error("Error fetching data:", error);
    tableBody.innerHTML =
      '<tr><td colspan="6" style="text-align:center; color: #ef4444;">Failed to load data. Please try again later.</td></tr>';
  }
}

function showSkeleton() {
  tableBody.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    const tr = document.createElement("tr");
    tr.className = "skeleton-row";
    tr.innerHTML = `
                    <td><div class="skeleton"></div></td>
                    <td><div class="skeleton"></div></td>
                    <td><div class="skeleton"></div></td>
                    <td><div class="skeleton"></div></td>
                    <td><div class="skeleton"></div></td>
                    <td><div class="skeleton"></div></td>
                `;
    tableBody.appendChild(tr);
  }
}

function updateStats() {
  const total = volunteers.length;
  const males = volunteers.filter(
    (v) => v.gender?.toLowerCase() === "male",
  ).length;
  const females = volunteers.filter(
    (v) => v.gender?.toLowerCase() === "female",
  ).length;

  const ages = volunteers.map((v) => parseInt(v.age)).filter((a) => !isNaN(a));
  const avgAge = ages.length
    ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1)
    : 0;

  statTotal.textContent = total;
  statGender.textContent = `${males} / ${females}`;
  statAge.textContent = avgAge;
}

function formatWhatsAppLink(phone, name) {
  if (!phone) return "#";
  let cleanPhone = phone.toString().replace(/\D/g, "");
  if (cleanPhone.startsWith("0")) {
    // Assuming a default country code if it starts with 0,
    // but usually, we just strip the leading 0 and hope for the best or use a common one.
    // For this demo, let's assume it's a generic conversion.
    cleanPhone = "963" + cleanPhone.substring(1); // Example for Syria, adjust as needed
  }
  const message = encodeURIComponent(`Hello ${name}, thank you for applying!`);
  return `https://wa.me/${cleanPhone}?text=${message}`;
}

function renderTable() {
  tableBody.innerHTML = "";

  if (filteredVolunteers.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  filteredVolunteers.forEach((v, index) => {
    const tr = document.createElement("tr");
    tr.addEventListener("click", (e) => {
      if (!e.target.closest(".wa-btn")) {
        openModal(v);
      }
    });

    const genderBadge =
      v.gender?.toLowerCase() === "male" ? "badge-male" : "badge-female";
    const waLink = formatWhatsAppLink(v.phone, v.fullName);

    tr.innerHTML = `
                    <td data-label="الاسم">${v.fullName || "N/A"}</td>

                    <td data-label="رقم الهاتف">${v.phone || "N/A"}</td>

                    <td data-label="العمر">${v.age || "N/A"}</td>

                    <td data-label="المستوى التعليمي">${v.education || "N/A"}</td>

                    <td data-label="الاهتمامات">${v.interests || "N/A"}</td>
                    <td data-label="اهتمامات أخرى">${v.otherInterest || "N/A"}</td>

                    <td data-label="مواهب">${v.skills || "N/A"}</td>
                    <td data-label="سبب الانضمام">${v.motivation || "N/A"}</td>
                    <td data-label="خبرات سابقة">${v.experience || "N/A"}</td>
                    <td data-label="WhatsApp">
                        ${v.phone ? `<a href="${waLink}" target="_blank" class="wa-btn"><i class="fab fa-whatsapp"></i></a>` : '<span style="color:var(--text-secondary)">-</span>'}
                    </td>
                `;
    tableBody.appendChild(tr);
  });
}

function openModal(v) {
  modalName.textContent = v.fullName || "Volunteer Details";

  const fields = [
    { label: "Phone", value: v.phone, full: false },
    { label: "Age", value: v.age, full: false },
    { label: "Gender", value: v.gender, full: false },
    { label: "Education", value: v.education, full: false },
    { label: "Interests", value: v.interests, full: true },
    { label: "Other Interests", value: v.otherInterest, full: true },
    { label: "Skills", value: v.skills, full: true },
    { label: "Motivation", value: v.motivation, full: true },
    { label: "Experience", value: v.experience, full: true },
    { label: "Pledge", value: v.pledge, full: true },
  ];

  modalDetails.innerHTML = fields
    .map(
      (f) => `
                <div class="detail-item ${f.full ? "full-width" : ""}">
                    <span class="detail-label">${f.label}</span>
                    <div class="detail-value">${f.value || "Not provided"}</div>
                </div>
            `,
    )
    .join("");

  modalOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModalFunc() {
  modalOverlay.classList.remove("active");
  document.body.style.overflow = "auto";
}

// Filtering Logic
function filterData() {
  const searchTerm = searchInput.value.toLowerCase();
  const genderTerm = genderFilter.value.toLowerCase();

  filteredVolunteers = volunteers.filter((v) => {
    const matchesSearch = v.fullName?.toLowerCase().includes(searchTerm);
    const matchesGender =
      genderTerm === "all" || v.gender?.toLowerCase() === genderTerm;
    return matchesSearch && matchesGender;
  });

  renderTable();
}

// Event Listeners
searchInput.addEventListener("input", filterData);
genderFilter.addEventListener("change", filterData);
closeModal.addEventListener("click", closeModalFunc);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModalFunc();
});

// Initialize
fetchData();
