// ============================================
// SECMS - Smart Electricity Complaint & Management System
// script.js - Core JavaScript Logic
// ============================================

// ---- DATA INITIALIZATION ----
// Default dummy users stored in localStorage on first load
function initData() {
  if (!localStorage.getItem('secms_users')) {
    const users = [
      { id: 'u1', name: 'Ali Hassan', email: 'user@secms.com', password: '1234', role: 'user', phone: '0300-1234567' },
      { id: 'u2', name: 'Sara Khan', email: 'sara@secms.com', password: '1234', role: 'user', phone: '0301-7654321' }
    ];
    localStorage.setItem('secms_users', JSON.stringify(users));
  }

  if (!localStorage.getItem('secms_workers')) {
    const workers = [
      { id: 'w1', name: 'Tariq Mehmood', email: 'worker@secms.com', password: '1234', role: 'worker', area: 'Zone A' },
      { id: 'w2', name: 'Imran Butt', email: 'imran@secms.com', password: '1234', role: 'worker', area: 'Zone B' },
      { id: 'w3', name: 'Bilal Ahmed', email: 'bilal@secms.com', password: '1234', role: 'worker', area: 'Zone C' }
    ];
    localStorage.setItem('secms_workers', JSON.stringify(workers));
  }

  if (!localStorage.getItem('secms_admin')) {
    const admin = { id: 'a1', name: 'Admin SECMS', email: 'admin@secms.com', password: 'admin123', role: 'admin' };
    localStorage.setItem('secms_admin', JSON.stringify(admin));
  }

  if (!localStorage.getItem('secms_complaints')) {
    localStorage.setItem('secms_complaints', JSON.stringify([]));
  }
}

// ---- HELPER FUNCTIONS ----

// Generate unique ID
function generateId() {
  return 'CMP-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// Format date
function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Get complaints from localStorage
function getComplaints() {
  return JSON.parse(localStorage.getItem('secms_complaints') || '[]');
}

// Save complaints to localStorage
function saveComplaints(complaints) {
  localStorage.setItem('secms_complaints', JSON.stringify(complaints));
}

// Get workers list
function getWorkers() {
  return JSON.parse(localStorage.getItem('secms_workers') || '[]');
}

// Get current logged-in session
function getSession() {
  return JSON.parse(sessionStorage.getItem('secms_session') || 'null');
}

// Show notification
function showAlert(elId, message, type = 'success') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type}`;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

// Get problem type icon
function getProblemIcon(type) {
  const icons = {
    'No Light': '💡',
    'Low Voltage': '⚡',
    'Meter Issue': '📊',
    'Transformer Fault': '🔧',
    'Wire Damage': '🔌',
    'Other': '🛠️'
  };
  return icons[type] || '⚡';
}

// Get badge HTML
function getBadge(status) {
  const map = {
    'Pending': '<span class="badge badge-pending">⏳ Pending</span>',
    'In Progress': '<span class="badge badge-progress">🔧 In Progress</span>',
    'Completed': '<span class="badge badge-completed">✅ Completed</span>'
  };
  return map[status] || `<span class="badge">${status}</span>`;
}

// ---- AUTH FUNCTIONS ----

// User Login
function loginUser() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const users = JSON.parse(localStorage.getItem('secms_users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) { showAlert('loginAlert', '❌ Invalid email or password!', 'error'); return; }
  sessionStorage.setItem('secms_session', JSON.stringify({ ...user, role: 'user' }));
  window.location.href = 'user-dashboard.html';
}

// Worker Login
function loginWorker() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const workers = getWorkers();
  const worker = workers.find(w => w.email === email && w.password === password);
  if (!worker) { showAlert('loginAlert', '❌ Invalid credentials!', 'error'); return; }
  sessionStorage.setItem('secms_session', JSON.stringify({ ...worker, role: 'worker' }));
  window.location.href = 'worker-dashboard.html';
}

// Admin Login
function loginAdmin() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const admin = JSON.parse(localStorage.getItem('secms_admin') || 'null');
  if (!admin || admin.email !== email || admin.password !== password) {
    showAlert('loginAlert', '❌ Invalid admin credentials!', 'error'); return;
  }
  sessionStorage.setItem('secms_session', JSON.stringify({ ...admin, role: 'admin' }));
  window.location.href = 'admin-dashboard.html';
}

// Logout
function logout() {
  sessionStorage.removeItem('secms_session');
  window.location.href = 'index.html';
}

// Guard - redirect if not logged in
function requireAuth(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    window.location.href = `${role}-login.html`;
    return null;
  }
  return session;
}

// ---- USER DASHBOARD FUNCTIONS ----

function initUserDashboard() {
  const session = requireAuth('user');
  if (!session) return;

  // Set user name
  const nameEl = document.getElementById('userName');
  if (nameEl) nameEl.textContent = session.name;

  renderUserComplaints();
  updateUserStats();
}

function submitComplaint() {
  const session = getSession();
  if (!session) return;

  const name = document.getElementById('cName').value.trim();
  const type = document.getElementById('cType').value;
  const description = document.getElementById('cDesc').value.trim();
  const location = document.getElementById('cLocation').value.trim();

  if (!name || !type || !description || !location) {
    showAlert('complaintAlert', '⚠️ Please fill all fields!', 'error'); return;
  }

  const complaint = {
    id: generateId(),
    userId: session.id,
    userName: session.name,
    name, type, description, location,
    status: 'Pending',
    assignedTo: null,
    assignedWorkerName: null,
    note: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const complaints = getComplaints();
  complaints.unshift(complaint);
  saveComplaints(complaints);

  // Clear form
  document.getElementById('cName').value = '';
  document.getElementById('cType').value = '';
  document.getElementById('cDesc').value = '';
  document.getElementById('cLocation').value = '';

  showAlert('complaintAlert', '✅ Complaint submitted successfully! ID: ' + complaint.id, 'success');
  renderUserComplaints();
  updateUserStats();
}

function renderUserComplaints(filter = 'All', searchTerm = '') {
  const session = getSession();
  const complaints = getComplaints().filter(c => c.userId === session.id);
  const container = document.getElementById('complaintsContainer');
  if (!container) return;

  let filtered = complaints;
  if (filter !== 'All') filtered = filtered.filter(c => c.status === filter);
  if (searchTerm) filtered = filtered.filter(c =>
    c.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">📭</div><p>No complaints found</p></div>`;
    return;
  }

  container.innerHTML = filtered.map(c => `
    <div class="complaint-item fade-in">
      <div class="complaint-icon">${getProblemIcon(c.type)}</div>
      <div class="complaint-info">
        <div class="complaint-title">${c.type} — <span style="color:var(--text-muted);font-size:0.82rem;">${c.id}</span></div>
        <div class="complaint-meta">📍 ${c.location} &nbsp;•&nbsp; 📅 ${formatDate(c.createdAt)}</div>
        ${c.assignedWorkerName ? `<div class="complaint-meta" style="margin-top:3px;">👷 Worker: <span class="worker-badge">${c.assignedWorkerName}</span></div>` : ''}
        ${c.note ? `<div class="complaint-meta" style="margin-top:3px;color:#8b89a0">📝 ${c.note}</div>` : ''}
      </div>
      <div style="flex-shrink:0;">${getBadge(c.status)}</div>
    </div>
  `).join('');
}

function updateUserStats() {
  const session = getSession();
  const complaints = getComplaints().filter(c => c.userId === session.id);
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('statTotal', complaints.length);
  setEl('statPending', complaints.filter(c => c.status === 'Pending').length);
  setEl('statProgress', complaints.filter(c => c.status === 'In Progress').length);
  setEl('statCompleted', complaints.filter(c => c.status === 'Completed').length);
}

// ---- ADMIN DASHBOARD FUNCTIONS ----

function initAdminDashboard() {
  const session = requireAuth('admin');
  if (!session) return;
  const nameEl = document.getElementById('adminName');
  if (nameEl) nameEl.textContent = session.name;
  renderAdminComplaints();
  updateAdminStats();
  populateWorkerDropdowns();
}

function renderAdminComplaints(filter = 'All', searchTerm = '') {
  const complaints = getComplaints();
  const tbody = document.getElementById('complaintsTableBody');
  if (!tbody) return;

  let filtered = complaints;
  if (filter !== 'All') filtered = filtered.filter(c => c.status === filter);
  if (searchTerm) filtered = filtered.filter(c =>
    c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--text-muted);">No complaints found</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(c => `
    <tr>
      <td><code style="color:var(--primary);font-size:0.78rem;">${c.id}</code></td>
      <td>${c.userName}</td>
      <td>${getProblemIcon(c.type)} ${c.type}</td>
      <td>📍 ${c.location}</td>
      <td>${getBadge(c.status)}</td>
      <td>${c.assignedWorkerName ? `<span class="worker-badge">👷 ${c.assignedWorkerName}</span>` : '<span style="color:var(--text-muted);font-size:0.8rem;">Unassigned</span>'}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="openAssignModal('${c.id}')">Assign</button>
        <button class="btn btn-sm btn-success" onclick="updateComplaintStatus('${c.id}','Completed')" style="margin-left:4px;">✅</button>
      </td>
    </tr>
  `).join('');
}

function updateAdminStats() {
  const complaints = getComplaints();
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('statTotal', complaints.length);
  setEl('statPending', complaints.filter(c => c.status === 'Pending').length);
  setEl('statProgress', complaints.filter(c => c.status === 'In Progress').length);
  setEl('statCompleted', complaints.filter(c => c.status === 'Completed').length);
  // notification badge
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const badge = document.getElementById('notifBadge');
  if (badge) badge.textContent = pending;
}

function populateWorkerDropdowns() {
  const workers = getWorkers();
  const selects = document.querySelectorAll('.worker-select');
  selects.forEach(sel => {
    sel.innerHTML = '<option value="">-- Select Worker --</option>' +
      workers.map(w => `<option value="${w.id}">${w.name} (${w.area})</option>`).join('');
  });
}

let currentAssignId = null;
function openAssignModal(complaintId) {
  currentAssignId = complaintId;
  populateWorkerDropdowns();
  const modal = document.getElementById('assignModal');
  if (modal) modal.classList.add('open');
}

function closeAssignModal() {
  const modal = document.getElementById('assignModal');
  if (modal) modal.classList.remove('open');
  currentAssignId = null;
}

function assignWorker() {
  if (!currentAssignId) return;
  const sel = document.getElementById('workerSelect');
  const workerId = sel.value;
  if (!workerId) { alert('Please select a worker'); return; }

  const workers = getWorkers();
  const worker = workers.find(w => w.id === workerId);
  const complaints = getComplaints();
  const idx = complaints.findIndex(c => c.id === currentAssignId);
  if (idx === -1) return;

  complaints[idx].assignedTo = workerId;
  complaints[idx].assignedWorkerName = worker.name;
  complaints[idx].status = 'In Progress';
  complaints[idx].updatedAt = new Date().toISOString();
  saveComplaints(complaints);

  closeAssignModal();
  renderAdminComplaints();
  updateAdminStats();
  showAlert('adminAlert', `✅ Complaint assigned to ${worker.name}`, 'success');
}

function updateComplaintStatus(id, status) {
  const complaints = getComplaints();
  const idx = complaints.findIndex(c => c.id === id);
  if (idx === -1) return;
  complaints[idx].status = status;
  complaints[idx].updatedAt = new Date().toISOString();
  saveComplaints(complaints);
  renderAdminComplaints();
  updateAdminStats();
  showAlert('adminAlert', `✅ Status updated to ${status}`, 'success');
}

// ---- WORKER DASHBOARD FUNCTIONS ----

function initWorkerDashboard() {
  const session = requireAuth('worker');
  if (!session) return;
  const nameEl = document.getElementById('workerName');
  if (nameEl) nameEl.textContent = session.name;
  renderWorkerComplaints();
  updateWorkerStats(session.id);
}

function renderWorkerComplaints(filter = 'All', searchTerm = '') {
  const session = getSession();
  const complaints = getComplaints().filter(c => c.assignedTo === session.id);
  const container = document.getElementById('workerComplaintsContainer');
  if (!container) return;

  let filtered = complaints;
  if (filter !== 'All') filtered = filtered.filter(c => c.status === filter);
  if (searchTerm) filtered = filtered.filter(c =>
    c.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">🎉</div><p>No complaints assigned yet</p></div>`;
    return;
  }

  container.innerHTML = filtered.map(c => `
    <div class="card fade-in" style="margin-bottom:1rem;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="font-size:1.3rem;">${getProblemIcon(c.type)}</span>
            <strong>${c.type}</strong>
            ${getBadge(c.status)}
          </div>
          <div style="color:var(--text-muted);font-size:0.82rem;">
            🆔 ${c.id} &nbsp;•&nbsp; 👤 ${c.userName} &nbsp;•&nbsp; 📍 ${c.location}
          </div>
          <div style="color:var(--text-muted);font-size:0.82rem;margin-top:4px;">📅 ${formatDate(c.createdAt)}</div>
          <div style="margin-top:8px;font-size:0.88rem;color:var(--text);">${c.description}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${c.status !== 'In Progress' ? `<button class="btn btn-sm" style="background:rgba(59,130,246,0.15);color:var(--info);border:1px solid rgba(59,130,246,0.2);" onclick="updateWorkerStatus('${c.id}','In Progress')">🔧 In Progress</button>` : ''}
          ${c.status !== 'Completed' ? `<button class="btn btn-sm btn-success" onclick="openNoteModal('${c.id}')">✅ Mark Completed</button>` : ''}
        </div>
      </div>
      ${c.note ? `<div style="margin-top:10px;padding:8px 12px;background:var(--dark-3);border-radius:8px;font-size:0.82rem;color:var(--text-muted);">📝 Note: ${c.note}</div>` : ''}
    </div>
  `).join('');
}

function updateWorkerStats(workerId) {
  const complaints = getComplaints().filter(c => c.assignedTo === workerId);
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('statTotal', complaints.length);
  setEl('statProgress', complaints.filter(c => c.status === 'In Progress').length);
  setEl('statCompleted', complaints.filter(c => c.status === 'Completed').length);
}

function updateWorkerStatus(id, status) {
  const complaints = getComplaints();
  const idx = complaints.findIndex(c => c.id === id);
  if (idx === -1) return;
  complaints[idx].status = status;
  complaints[idx].updatedAt = new Date().toISOString();
  saveComplaints(complaints);
  const session = getSession();
  renderWorkerComplaints();
  updateWorkerStats(session.id);
  showAlert('workerAlert', `Status updated to ${status}`, 'success');
}

let noteComplaintId = null;
function openNoteModal(id) {
  noteComplaintId = id;
  const modal = document.getElementById('noteModal');
  if (modal) modal.classList.add('open');
}

function closeNoteModal() {
  const modal = document.getElementById('noteModal');
  if (modal) modal.classList.remove('open');
  noteComplaintId = null;
}

function submitCompletion() {
  if (!noteComplaintId) return;
  const note = document.getElementById('completionNote').value.trim();
  if (!note) { alert('Please add a completion note'); return; }

  const complaints = getComplaints();
  const idx = complaints.findIndex(c => c.id === noteComplaintId);
  if (idx === -1) return;
  complaints[idx].status = 'Completed';
  complaints[idx].note = note;
  complaints[idx].updatedAt = new Date().toISOString();
  saveComplaints(complaints);

  closeNoteModal();
  document.getElementById('completionNote').value = '';
  const session = getSession();
  renderWorkerComplaints();
  updateWorkerStats(session.id);
  showAlert('workerAlert', '✅ Complaint marked as completed!', 'success');
}

// ---- FILTER & SEARCH ----

// Active filter state
let activeFilter = 'All';

function setFilter(filter, dashboardType) {
  activeFilter = filter;
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  const search = document.getElementById('searchInput')?.value || '';
  if (dashboardType === 'user') renderUserComplaints(filter, search);
  else if (dashboardType === 'admin') renderAdminComplaints(filter, search);
  else if (dashboardType === 'worker') renderWorkerComplaints(filter, search);
}

function onSearch(dashboardType) {
  const search = document.getElementById('searchInput').value;
  if (dashboardType === 'user') renderUserComplaints(activeFilter, search);
  else if (dashboardType === 'admin') renderAdminComplaints(activeFilter, search);
  else if (dashboardType === 'worker') renderWorkerComplaints(activeFilter, search);
}

// ---- INIT on load ----
document.addEventListener('DOMContentLoaded', () => {
  initData();

  // Enter key on login
  document.querySelectorAll('.login-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const btn = document.querySelector('.login-btn');
        if (btn) btn.click();
      }
    });
  });
});