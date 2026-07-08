/* register.js */
function showAlert(msg, type = 'error') {
  const box = document.getElementById('alertBox');
  box.innerHTML = (type === 'error' ? '⚠️ ' : '✅ ') + msg;
  box.className = 'alert ' + type + ' show';
  if (type !== 'success') setTimeout(() => box.classList.remove('show'), 4000);
}

function checkStrength(val) {
  const bar = document.getElementById('strengthBar');
  const lbl = document.getElementById('strengthLabel');
  let score = 0;
  if (val.length >= 6) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const lvl = [
    { w: '0%',   c: 'transparent', t: '' },
    { w: '33%',  c: '#ef4444',     t: 'Weak' },
    { w: '66%',  c: '#f97316',     t: 'Fair' },
    { w: '90%',  c: '#eab308',     t: 'Good' },
    { w: '100%', c: '#22c55e',     t: 'Strong' },
  ][Math.min(score, 4)];
  bar.style.width = lvl.w; bar.style.background = lvl.c;
  lbl.textContent = lvl.t; lbl.style.color = lvl.c;
}

function registerUser() {
  const firstName       = document.getElementById('firstName').value.trim();
  const lastName        = document.getElementById('lastName').value.trim();
  const email           = document.getElementById('email').value.trim();
  const phone           = document.getElementById('phone').value.trim();
  const role            = document.getElementById('role').value;
  const password        = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (!firstName || !lastName || !email || !phone || !role || !password || !confirmPassword) {
    showAlert('All fields are required.'); return;
  }
  if (!/^[A-Za-z\s]+$/.test(firstName) || !/^[A-Za-z\s]+$/.test(lastName)) {
    showAlert('Name must contain letters only.'); return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAlert('Enter a valid email address.'); return;
  }
  if (!/^\+?[0-9]{10,14}$/.test(phone.replace(/\s/g, ''))) {
    showAlert('Enter a valid phone number (10–14 digits).'); return;
  }
  if (password.length < 6) { showAlert('Password must be at least 6 characters.'); return; }
  if (password !== confirmPassword) { showAlert('Passwords do not match.'); return; }

  const users = JSON.parse(localStorage.getItem('qr_users') || '[]');
  if (users.find(u => u.email === email)) { showAlert('Email already registered.'); return; }

  users.push({ id: 'u' + Date.now(), name: firstName + ' ' + lastName, email, phone, role, password, createdAt: new Date().toLocaleDateString() });
  localStorage.setItem('qr_users', JSON.stringify(users));

  showAlert('Account created! Redirecting to login...', 'success');
  alert('✅ Account created successfully!\nYou can now log in.');
  setTimeout(() => window.location.href = 'login.html', 1200);
}
