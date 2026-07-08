/* manager_hr.js */
let currentUser = null;
let editingId   = null;

function init() {
  const stored = localStorage.getItem('qr_current_user');
  if (!stored) { window.location.href = 'login.html'; return; }
  currentUser = JSON.parse(stored);
  if (currentUser.role === 'Employee') { window.location.href = 'employee_dashboard.html'; return; }

  document.getElementById('sidebarName').textContent  = currentUser.name;
  document.getElementById('sidebarEmail').textContent = currentUser.email;
  document.getElementById('roleLabel').textContent    = currentUser.role;
  document.getElementById('welcomeMsg').textContent   = 'Welcome, ' + currentUser.name.split(' ')[0] + '!';
  document.getElementById('todayDate').textContent    = new Date().toDateString();
  loadDashboard();
}

function getAll() { return JSON.parse(localStorage.getItem('qr_queries') || '[]'); }
function saveAll(q) { localStorage.setItem('qr_queries', JSON.stringify(q)); }

function showSection(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.s-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('sec-' + name).classList.add('active');
  el.classList.add('active');
  if (name === 'queries')   viewAllQueries();
  if (name === 'employees') loadEmployees();
  if (name === 'dashboard') loadDashboard();
}

function loadDashboard() {
  const all = getAll();
  const open = all.filter(q => q.status === 'Open').length;
  document.getElementById('statTotal').textContent      = all.length;
  document.getElementById('statOpen').textContent       = open;
  document.getElementById('statInProgress').textContent = all.filter(q => q.status === 'In Progress').length;
  document.getElementById('statResolved').textContent   = all.filter(q => q.status === 'Resolved').length;
  document.getElementById('openCount').textContent      = open;
  document.getElementById('dashTable').innerHTML        = buildTable(all.filter(q => q.status === 'Open').slice(0,8), true);
}

function buildTable(list, actions = false) {
  if (!list.length) return '<div class="empty-state"><div class="ei">📭</div><p>No queries found.</p></div>';
  const ah = actions ? '<th>Action</th>' : '';
  const rows = list.map(q => {
    const ac = actions ? `<td><button class="act-btn edit" onclick="openModal('${q.id}')">✏️ Update</button></td>` : '';
    return `<tr>
      <td>#${q.id.slice(-5)}</td>
      <td><div class="c-name">${q.employeeName}</div><div class="c-sub">${q.employeeEmail}</div></td>
      <td>${q.subject}</td>
      <td>${q.department}</td>
      <td><span class="badge ${q.priority.toLowerCase()}">${q.priority}</span></td>
      <td><span class="badge ${q.status.toLowerCase().replace(' ','-')}">${q.status}</span></td>
      <td>${q.date}</td>
      <td style="font-size:12px;color:#6b7280;max-width:140px">${q.remarks || '—'}</td>
      ${ac}
    </tr>`;
  }).join('');
  return `<table><thead><tr><th>ID</th><th>Employee</th><th>Subject</th><th>Dept.</th><th>Priority</th><th>Status</th><th>Date</th><th>Remarks</th>${ah}</tr></thead><tbody>${rows}</tbody></table>`;
}

function viewAllQueries() {
  let list = getAll();
  const s  = document.getElementById('searchQ').value.toLowerCase();
  const st = document.getElementById('filterStatus').value;
  const dp = document.getElementById('filterDept').value;
  const pr = document.getElementById('filterPri').value;
  if (s)  list = list.filter(q => q.subject.toLowerCase().includes(s) || q.employeeName.toLowerCase().includes(s));
  if (st) list = list.filter(q => q.status === st);
  if (dp) list = list.filter(q => q.department === dp);
  if (pr) list = list.filter(q => q.priority === pr);
  document.getElementById('allQueriesTable').innerHTML = buildTable(list.reverse(), true);
}

function loadEmployees() {
  const users   = JSON.parse(localStorage.getItem('qr_users') || '[]');
  const queries = getAll();
  if (!users.length) {
    document.getElementById('empTable').innerHTML = '<div class="empty-state"><div class="ei">👥</div><p>No employees registered yet.</p></div>';
    return;
  }
  const rows = users.map(u => `<tr>
    <td><div class="c-name">${u.name}</div></td>
    <td>${u.email}</td>
    <td>${u.phone || '—'}</td>
    <td><span class="badge ${u.role === 'Employee' ? 'emp' : 'mgr'}">${u.role}</span></td>
    <td>${u.createdAt || '—'}</td>
    <td>${queries.filter(q => q.employeeId === u.id).length}</td>
  </tr>`).join('');
  document.getElementById('empTable').innerHTML =
    `<table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th><th>Queries</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function openModal(qId) {
  editingId = qId;
  const q   = getAll().find(x => x.id === qId);
  if (!q) return;
  document.getElementById('queryDetail').innerHTML = `
    <div class="mi-row"><span class="mi-label">Employee</span><span class="mi-val">${q.employeeName}</span></div>
    <div class="mi-row"><span class="mi-label">Subject</span><span class="mi-val">${q.subject}</span></div>
    <div class="mi-row"><span class="mi-label">Department</span><span class="mi-val">${q.department}</span></div>
    <div class="mi-row"><span class="mi-label">Description</span><span class="mi-val">${q.description}</span></div>
    <div class="mi-row"><span class="mi-label">Status</span><span class="mi-val"><span class="badge ${q.status.toLowerCase().replace(' ','-')}">${q.status}</span></span></div>
  `;
  document.getElementById('modalStatus').value  = q.status;
  document.getElementById('modalRemarks').value = q.remarks || '';
  document.getElementById('updateModal').classList.add('show');
}

function closeModal() {
  document.getElementById('updateModal').classList.remove('show');
  editingId = null;
}

function saveUpdate() {
  const status  = document.getElementById('modalStatus').value;
  const remarks = document.getElementById('modalRemarks').value.trim();
  if (!remarks) { alert('Please add remarks before saving.'); return; }

  const queries = getAll();
  const idx     = queries.findIndex(q => q.id === editingId);
  if (idx !== -1) {
    queries[idx].status      = status;
    queries[idx].remarks     = remarks;
    queries[idx].respondedBy = currentUser.name;
    queries[idx].respondedAt = new Date().toLocaleDateString();
    saveAll(queries);
  }
  alert('✅ Query updated successfully!');
  closeModal();
  loadDashboard();
}

function filterQueries(criteria) {
  let list = getAll();
  if (criteria.status)     list = list.filter(q => q.status === criteria.status);
  if (criteria.department) list = list.filter(q => q.department === criteria.department);
  return list;
}

function updateQueryStatus(queryId, newStatus) {
  const queries = getAll();
  const idx = queries.findIndex(q => q.id === queryId);
  if (idx !== -1) { queries[idx].status = newStatus; saveAll(queries); }
}

function addRemarks(queryId, remarks) {
  const queries = getAll();
  const idx = queries.findIndex(q => q.id === queryId);
  if (idx !== -1) { queries[idx].remarks = remarks; saveAll(queries); }
}

function logout() {
  if (confirm('Logout?')) { localStorage.removeItem('qr_current_user'); window.location.href = 'login.html'; }
}

document.getElementById('updateModal').addEventListener('click', e => { if (e.target.id === 'updateModal') closeModal(); });

init();
