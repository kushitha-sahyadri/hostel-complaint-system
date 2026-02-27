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
  showMessage("Registration Successful! Redirecting to login...", "success");

  setTimeout(() => {
    window.location.href = "login.html";
  }, 2000);
}else {
      showMessage(data.message || "Registration failed", "error");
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
    console.log("LOGIN RESPONSE:", data); 

    if (response.ok) {
  localStorage.setItem("userName", data.name);
  localStorage.setItem("userRole", data.role);
  
  if (data.role === "admin") {
    window.location.href = "admin.html";
  } else {
    window.location.href = "student.html";
    

  }
} else {
      showLoginMessage(data.message || "Login failed", "error");
    }

  }
 
  catch (error) {
    console.error(error);
    showLoginMessage("Server error. Please try again.", "error");
  }
}
function showMessage(message, type) {
  const messageDiv = document.getElementById("registerMessage");
  if (!messageDiv) return;

  messageDiv.innerText = message;
  messageDiv.className = "form-message " + type;
  messageDiv.style.display = "block";

  setTimeout(() => {
    messageDiv.style.display = "none";
  }, 5000);
}
function showLoginMessage(message, type) {
  const messageDiv = document.getElementById("loginMessage");
  if (!messageDiv) return;

  messageDiv.innerText = message;
  messageDiv.className = "form-message " + type;
  messageDiv.style.display = "block";

  setTimeout(() => {
    messageDiv.style.display = "none";
  }, 5000);
}

/* ================= SUBMIT COMPLAINT ================= */
async function submitComplaint() {
  try {
    const response = await fetch(`${API}/complaints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: localStorage.getItem("userName"),
        category: document.getElementById("category").value,
        description: document.getElementById("description").value,
        priority: document.getElementById("priority").value
      })
    });

    if (response.ok) {
      
      document.getElementById("category").value = "";
      document.getElementById("description").value = "";
       loadMyComplaints();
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

/* ================= LOAD STUDENT COMPLAINTS ================= */

async function loadMyComplaints() {
  const res = await fetch(`${API}/complaints`);
  const data = await res.json();

  const currentUser = localStorage.getItem("userName");

  const myData = data.filter(c => c.studentName === currentUser);

  let rows = "";

  myData.forEach(c => {
    rows += `
      <tr>
        <td>${c.category}</td>
        <td>${c.description}</td>
        <td>${c.priority}</td>
        <td>
          ${c.status === "Pending" 
            ? `<span style="color:orange;">Pending</span>`
            : `<span style="color:lightgreen;">Resolved</span>`}
        </td>
      </tr>
    `;
  });

  document.getElementById("myComplaints").innerHTML = rows;
}
function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}