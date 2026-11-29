const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const message = document.getElementById('message');

async function login() {
  message.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (email === '' || password === '') {
    message.textContent = 'Please enter email and password';
    return;
  }

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      window.location.href = '/dashboard.html';
    } else {
      message.textContent = data.error;
    }
  } catch (err) {
    message.textContent = 'Cannot connect to server';
  }
}

loginBtn.addEventListener('click', login);

passwordInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') login();
});