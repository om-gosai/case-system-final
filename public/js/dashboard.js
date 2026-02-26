const token = localStorage.getItem("token");
if (!token) window.location.href = "login.html";

let currentPage = 1;
let editId = null;

/* ================= LOAD CASES ================= */

async function loadCases(page = 1) {
  currentPage = page;
  const search = document.getElementById("search").value;

  const res = await fetch(`/api/cases?page=${page}&search=${search}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    logout();
    return;
  }

  const data = await res.json();

  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  data.cases.forEach((c) => {
    tbody.innerHTML += `
<tr class="hover:bg-gray-50 transition duration-150">
  <td class="px-6 py-4">${c.caseNo}</td>
  <td class="px-6 py-4  text-gray-900">${c.name}</td>
  <td class="px-6 py-4">${c.village}</td>
  <td class="px-6 py-4">${c.phone}</td>
  <td class="px-6 py-4">${c.date}</td>
  <td class="px-6 py-4 text-center space-x-4">
    <button onclick="editCase('${c._id}','${c.caseNo}','${c.name}','${c.village}','${c.phone}','${c.date}')"
      class="text-indigo-600 hover:text-indigo-800 font-medium">
      Edit
    </button>
    <button onclick="deleteCase('${c._id}')"
      class="text-red-600 hover:text-red-800 font-medium">
      Delete
    </button>
  </td>
</tr>
`;
  });

  renderPagination(data.total);
}

/* ================= PAGINATION ================= */

function renderPagination(total) {
  const pages = Math.ceil(total / 8);
  const container = document.getElementById("pagination");

  if (pages <= 1) {
    container.innerHTML = "";
    return;
  }

  let html = `
    <div class="flex justify-center items-center space-x-2 mt-6">
  `;

  // ✅ PREVIOUS BUTTON
  html += `
    <button onclick="loadCases(${currentPage - 1})"
      ${currentPage === 1 ? "disabled" : ""}
      class="px-4 py-2 rounded-lg border text-sm font-medium
        ${
          currentPage === 1
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-white hover:bg-gray-100 text-gray-700"
        }">
      Prev
    </button>
  `;

  // ✅ PAGE NUMBERS
  for (let i = 1; i <= pages; i++) {
    html += `
      <button onclick="loadCases(${i})"
        class="px-4 py-2 rounded-lg border text-sm font-medium
          ${
            i === currentPage
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-white text-gray-700 hover:bg-gray-100"
          }">
        ${i}
      </button>
    `;
  }

  // ✅ NEXT BUTTON
  html += `
    <button onclick="loadCases(${currentPage + 1})"
      ${currentPage === pages ? "disabled" : ""}
      class="px-4 py-2 rounded-lg border text-sm font-medium
        ${
          currentPage === pages
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-white hover:bg-gray-100 text-gray-700"
        }">
      Next
    </button>
  `;

  html += `</div>`;

  container.innerHTML = html;
}

/* ================= ADD / EDIT ================= */

function openModal() {
  editId = null;
  document.getElementById("modalTitle").innerText = "Add Case";
  clearForm();
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modal").classList.add("flex");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function clearForm() {
  document.getElementById("caseNo").value = "";
  document.getElementById("name").value = "";
  document.getElementById("village").value = "";
  document.getElementById("phone").value = "";
  document.getElementById("date").value = "";
}

function editCase(id, caseNoVal, nameVal, villageVal, phoneVal, dateVal) {
  editId = id;
  document.getElementById("modalTitle").innerText = "Edit Case";
  caseNo.value = caseNoVal;
  name.value = nameVal;
  village.value = villageVal;
  phone.value = phoneVal;
  date.value = dateVal;
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modal").classList.add("flex");
}

async function saveCase() {
  const caseData = {
    caseNo: document.getElementById("caseNo").value,
    name: document.getElementById("name").value,
    village: document.getElementById("village").value,
    phone: document.getElementById("phone").value,
    date: document.getElementById("date").value,
  };

  // Basic validation
  if (
    !caseData.caseNo ||
    !caseData.name ||
    !caseData.village ||
    !caseData.phone ||
    !caseData.date
  ) {
    showToast("All fields are required", "bg-red-600");
    return;
  }

  let url = "/api/cases";
  let method = "POST";

  if (editId) {
    url = `/api/cases/${editId}`;
    method = "PUT";
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(caseData),
  });

  if (res.ok) {
    showToast("Saved Successfully");
    closeModal();
    loadCases(currentPage);
  } else {
    showToast("Error Saving Data", "bg-red-600");
  }
}

/* ================= DELETE ================= */

async function deleteCase(id) {
  if (!confirm("Are you sure?")) return;

  await fetch(`/api/cases/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  showToast("Deleted Successfully");
  loadCases(currentPage);
}

/* ================= TOAST ================= */

function showToast(message, color = "bg-green-600") {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.className = `fixed bottom-6 right-6 ${color} text-white px-4 py-2 rounded shadow-lg`;
  toast.classList.remove("hidden");

  setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}

/* ================= LOGOUT ================= */

function logout() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

window.onload = () => loadCases();
