/* login.js */
let selectedRole = 'Employee';

function selectRole(role, el) {
  selectedRole = role;
  document.querySelectorAll('.role-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

function showAlert(msg, type = 'error') {
  const box = document.getElementById('alertBox');
  box.innerHTML = (type === 'error' ? '⚠️ ' : '✅ ') + msg;
  box.className = 'alert ' + type + ' show';
  if (type !== 'success') setTimeout(() => box.classList.remove('show'), 4000);
}

function loginUser() {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!email || !password) { showAlert('Please fill in all fields.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAlert('Enter a valid email address.'); return; }

  const users = JSON.parse(localStorage.getItem('qr_users') || '[]');
  const user  = users.find(u => u.email === email && u.password === password && u.role === selectedRole);

  if (!user) { showAlert('Invalid credentials or role mismatch.'); return; }

  localStorage.setItem('qr_current_user', JSON.stringify(user));
  showAlert('Login successful! Redirecting...', 'success');
  setTimeout(() => {
    window.location.href = user.role === 'Employee'
      ? 'employee_dashboard.html'
      : 'manager_hr_dashboard.html';
  }, 900);
}

function forgotPassword() {
  alert('Password Reset:\n\n1. Contact your HR department.\n2. Provide your registered email.\n3. HR will reset your password within 24 hours.');
}

document.addEventListener('keydown', e => { if (e.key === 'Enter') loginUser(); });
