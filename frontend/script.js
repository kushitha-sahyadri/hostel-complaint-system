const API = "/api";

let allComplaints = [];

/* ================= REGISTER ================= */
async function register() {
  try {
    const response = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        role: document.getElementById("role").value
      })
    });

    const data = await response.json();

    if (response.ok) {
      alert("Registration Successful! Please login.");
      window.location.href = "login.html";
    } else {
      alert(data.message || "Registration failed");
    }
  } catch (error) {
    console.error(error);
    alert("Server error");
  }
}

/* ================= LOGIN ================= */
async function login() {
  try {
    const response = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
      })
    });

    const data = await response.json();

    if (response.ok) {
      if (data.role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "student.html";
      }
    } else {
      alert(data.message || "Login failed");
    }
  } catch (error) {
    console.error(error);
    alert("Server error");
  }
}

/* ================= SUBMIT COMPLAINT ================= */
async function submitComplaint() {
  try {
    const response = await fetch(`${API}/complaints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: "Student",
        category: document.getElementById("category").value,
        description: document.getElementById("description").value,
        priority: document.getElementById("priority").value
      })
    });

    if (response.ok) {
      alert("Complaint submitted successfully!");
      document.getElementById("category").value = "";
      document.getElementById("description").value = "";
    } else {
      alert("Submission failed");
    }
  } catch (error) {
    console.error(error);
    alert("Server error");
  }
}

/* ================= LOAD COMPLAINTS ================= */
async function loadComplaints() {
  const res = await fetch(`${API}/complaints`);
  allComplaints = await res.json();

  populateCategoryFilter();
  displayComplaints(allComplaints);
}

/* ================= DISPLAY TABLE ================= */
function displayComplaints(data) {
  let rows = "";

  data.forEach(c => {
    rows += `
      <tr>
        <td>${c.studentName}</td>
        <td>${c.category}</td>
        <td>${c.description}</td>
        <td>${c.priority}</td>
        <td>${c.status}</td>
        <td>
          ${c.status === "Pending" 
            ? `<button class="resolve-btn" onclick="updateStatus('${c._id}')">Resolve</button>` 
            : `<span style="color:lightgreen;font-weight:bold;">Resolved</span>`}
        </td>
      </tr>
    `;
  });

  document.getElementById("complaints").innerHTML = rows;
}

/* ================= UPDATE STATUS ================= */
async function updateStatus(id) {
  await fetch(`${API}/complaints/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Resolved" })
  });

  loadComplaints();
}

/* ================= FILTERS ================= */
function populateCategoryFilter() {
  const categorySet = new Set();
  allComplaints.forEach(c => categorySet.add(c.category));

  const select = document.getElementById("filterCategory");
  if (!select) return;

  select.innerHTML = `<option value="">All Categories</option>`;

  categorySet.forEach(cat => {
    select.innerHTML += `<option value="${cat}">${cat}</option>`;
  });
}

function applyFilters() {
  const category = document.getElementById("filterCategory").value;
  const status = document.getElementById("filterStatus").value;
  const priority = document.getElementById("filterPriority").value;

  let filtered = allComplaints;

  if (category) {
    filtered = filtered.filter(c => c.category === category);
  }

  if (status) {
    filtered = filtered.filter(c => c.status === status);
  }

  if (priority) {
    filtered = filtered.filter(c => c.priority === priority);
  }

  displayComplaints(filtered);
}