function getRedirectTarget() {
  const params = new URLSearchParams(window.location.search);
  return params.get('redirect') || 'index.html';
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('form-msg');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
      setSession(data.token, data.user);
      msgEl.className = 'form-msg success';
      msgEl.textContent = 'Logged in! Redirecting…';
      setTimeout(() => window.location.href = getRedirectTarget(), 500);
    } catch (err) {
      msgEl.className = 'form-msg error';
      msgEl.textContent = err.message;
    }
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('form-msg');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const data = await apiRequest('/auth/register', { method: 'POST', body: { name, email, password } });
      setSession(data.token, data.user);
      msgEl.className = 'form-msg success';
      msgEl.textContent = 'Account created! Redirecting…';
      setTimeout(() => window.location.href = 'index.html', 500);
    } catch (err) {
      msgEl.className = 'form-msg error';
      msgEl.textContent = err.message;
    }
  });
}
