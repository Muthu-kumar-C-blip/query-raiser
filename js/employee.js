/* employee.js */
let currentUser = null;

function init() {
  const stored = localStorage.getItem('qr_current_user');
  if (!stored) { window.location.href = 'login.html'; return; }
  currentUser = JSON.parse(stored);
  if (currentUser.role !== 'Employee') { window.location.href = 'manager_hr_dashboard.html'; return; }

  document.getElementById('sidebarName').textContent  = currentUser.name;
  document.getElementById('sidebarEmail').textContent = currentUser.email;
  document.getElementById('welcomeMsg').textContent   = 'Welcome, ' + currentUser.name.split(' ')[0] + '!';
  document.getElementById('todayDate').textContent    = new Date().toDateString();
  loadDashboard();
}

function showSection(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.s-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('sec-' + name).classList.add('active');
  el.classList.add('active');
  if (name === 'queries')   viewQueries();
  if (name === 'dashboard') loadDashboard();
}

function getAllQueries()  { return JSON.parse(localStorage.getItem('qr_queries') || '[]'); }
function getMyQueries()   { return getAllQueries().filter(q => q.employeeId === currentUser.id); }

function loadDashboard() {
  const mine = getMyQueries();
  document.getElementById('statTotal').textContent    = mine.length;
  document.getElementById('statPending').textContent  = mine.filter(q => q.status === 'Open' || q.status === 'In Progress').length;
  document.getElementById('statResolved').textContent = mine.filter(q => q.status === 'Resolved').length;
  document.getElementById('recentTable').innerHTML    = buildTable(mine.slice(-5).reverse());
}

function buildTable(list) {
  if (!list.length) return '<div class="empty-state"><div class="ei">📭</div><p>No queries found.</p></div>';
  return `<table>
    <thead><tr><th>ID</th><th>Subject</th><th>Department</th><th>Priority</th><th>Status</th><th>Date</th><th>Remarks</th></tr></thead>
    <tbody>${list.map(q => `<tr>
      <td>#${q.id.slice(-5)}</td>
      <td>${q.subject}</td>
      <td>${q.department}</td>
      <td><span class="badge ${q.priority.toLowerCase()}">${q.priority}</span></td>
      <td><span class="badge ${q.status.toLowerCase().replace(' ','-')}">${q.status}</span></td>
      <td>${q.date}</td>
      <td style="font-size:12px;color:#6b7280">${q.remarks || '—'}</td>
    </tr>`).join('')}</tbody>
  </table>`;
}

function raiseQuery() {
  const subject  = document.getElementById('querySubject').value.trim();
  const dept     = document.getElementById('queryDept').value;
  const desc     = document.getElementById('queryDesc').value.trim();
  const priority = document.getElementById('queryPriority').value;

  if (!subject)         { alert('Please enter a subject.'); return; }
  if (!dept)            { alert('Please select a department.'); return; }
  if (!desc)            { alert('Please enter a description.'); return; }
  if (subject.length < 5) { alert('Subject must be at least 5 characters.'); return; }
  if (desc.length < 10)   { alert('Description must be at least 10 characters.'); return; }

  const queries  = getAllQueries();
  const newQuery = {
    id: 'q' + Date.now(), employeeId: currentUser.id,
    employeeName: currentUser.name, employeeEmail: currentUser.email,
    subject, department: dept, description: desc, priority,
    status: 'Open', remarks: '', date: new Date().toLocaleDateString()
  };
  queries.push(newQuery);
  localStorage.setItem('qr_queries', JSON.stringify(queries));
  alert('✅ Query submitted!\nQuery ID: #' + newQuery.id.slice(-5));
  document.getElementById('querySubject').value  = '';
  document.getElementById('queryDept').value     = '';
  document.getElementById('queryDesc').value     = '';
  document.getElementById('queryPriority').value = 'Medium';
}

function viewQueries() {
  let list   = getMyQueries();
  const st   = document.getElementById('filterStatus').value;
  const dept = document.getElementById('filterDept').value;
  if (st)   list = list.filter(q => q.status === st);
  if (dept) list = list.filter(q => q.department === dept);
  document.getElementById('queriesTable').innerHTML = buildTable(list.reverse());
}

function logout() {
  if (confirm('Logout?')) { localStorage.removeItem('qr_current_user'); window.location.href = 'login.html'; }
}

init();
