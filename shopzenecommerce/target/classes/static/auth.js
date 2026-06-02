// ShopZen – Auth JS

function togglePassword(fieldId) {
    const input = document.getElementById(fieldId);
    const icon = document.getElementById('eye-' + fieldId);

    if (!input || !icon) return;

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// Password Strength
const passwordInput = document.getElementById('password');
const strengthFill = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');

if (passwordInput && strengthFill) {
    passwordInput.addEventListener('input', () => {
        const score = getStrengthScore(passwordInput.value);

        const levels = [
            { width: '0%', color: '#e0e0e0', label: '' },
            { width: '25%', color: '#ff4d4d', label: '⚠ Weak' },
            { width: '50%', color: '#ffaa00', label: '~ Fair' },
            { width: '75%', color: '#0080ff', label: '✓ Good' },
            { width: '100%', color: '#00b140', label: '✓✓ Strong' }
        ];

        const level = levels[score];

        strengthFill.style.width = level.width;
        strengthFill.style.background = level.color;

        if (strengthLabel) {
            strengthLabel.textContent = level.label;
            strengthLabel.style.color = level.color;
        }
    });
}

function getStrengthScore(password) {
    if (!password) return 0;

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
}

// Confirm Password
const confirmInput = document.getElementById('confirmPassword');
const matchMsg = document.getElementById('matchMsg');

if (confirmInput && matchMsg && passwordInput) {
    confirmInput.addEventListener('input', () => {

        if (confirmInput.value === '') {
            matchMsg.textContent = '';
            return;
        }

        if (confirmInput.value === passwordInput.value) {
            matchMsg.textContent = '✓ Passwords match';
            matchMsg.className = 'match-msg ok';
        } else {
            matchMsg.textContent = '✗ Passwords do not match';
            matchMsg.className = 'match-msg fail';
        }
    });
}

// Forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

if (loginForm) {
    loginForm.addEventListener('submit', function (e) {

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            e.preventDefault();
            showFlash('flashError', 'Please fill all fields');
            return;
        }

        // Redirect after successful login
        setTimeout(() => {
            window.location.href = "/";
        }, 1000);
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', function (e) {

        const pwd = document.getElementById('password').value;
        const confirm = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;

        if (pwd !== confirm) {
            e.preventDefault();
            showFlash('flashError', 'Passwords do not match');
            return;
        }

        if (!terms) {
            e.preventDefault();
            showFlash('flashError', 'Please accept Terms & Conditions');
            return;
        }

        // Redirect after successful registration
        setTimeout(() => {
            window.location.href = "/";
        }, 1000);
    });
}

// Flash Messages
function showFlash(id, msg) {
    const el = document.getElementById(id);

    if (!el) return;

    el.textContent = msg;
    el.style.display = 'block';

    setTimeout(() => {
        el.style.display = 'none';
    }, 4000);
}

// Phone Validation
const phoneInput = document.getElementById('phone');

if (phoneInput) {
    phoneInput.addEventListener('input', () => {
        phoneInput.value = phoneInput.value
            .replace(/\D/g, '')
            .slice(0, 10);
    });
}