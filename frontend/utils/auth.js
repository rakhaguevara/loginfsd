// Konfigurasi API Backend
const API_URL = 'http://localhost:8080/spark/backend/controllers/auth.php';

// Fungsi untuk menampilkan pesan
function showMessage(message, type) {
    const messageEl = document.getElementById('message');
    if (!messageEl) return;

    messageEl.textContent = message;
    messageEl.className = `message show ${type}`;

    setTimeout(() => {
        messageEl.classList.remove('show');
    }, 5000);
}

// Fungsi toggle password
function initPasswordToggle() {
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');

    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.textContent = type === 'password' ? '👁️' : '🙈';
        });
    }

    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            const confirmPasswordInput = document.getElementById('confirm_password');
            const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPasswordInput.setAttribute('type', type);
            this.textContent = type === 'password' ? '👁️' : '🙈';
        });
    }
}

// Validasi email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

// Tampilkan error field
function showFieldError(fieldId, message) {
    const errorEl = document.getElementById(`${fieldId}Error`);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
}

// Hapus error field
function clearFieldError(fieldId) {
    const errorEl = document.getElementById(`${fieldId}Error`);
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
    }
}

// Hapus semua error
function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}

// Toggle loading button
function toggleButtonLoading(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const spinner = button.querySelector('.spinner');

    if (isLoading) {
        button.disabled = true;
        button.classList.add('loading');
        if (btnText) btnText.style.opacity = '0';
        if (spinner) spinner.style.display = 'block';
    } else {
        button.disabled = false;
        button.classList.remove('loading');
        if (btnText) btnText.style.opacity = '1';
        if (spinner) spinner.style.display = 'none';
    }
}

// ------------------ LOGIN FORM ------------------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                showFieldError('email', 'Format email tidak valid');
            } else {
                clearFieldError('email');
            }
        });
        emailInput.addEventListener('input', function() {
            clearFieldError('email');
        });
    }

    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            clearFieldError('password');
        });
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAllErrors();

        const submitBtn = document.getElementById('submitBtn');
        const formData = new FormData(loginForm);
        const email = formData.get('email');
        const password = formData.get('password');

        let hasError = false;

        if (!email) {
            showFieldError('email', 'Email harus diisi');
            hasError = true;
        } else if (!validateEmail(email)) {
            showFieldError('email', 'Format email tidak valid');
            hasError = true;
        }

        if (!password) {
            showFieldError('password', 'Password harus diisi');
            hasError = true;
        }

        if (hasError) return;

        toggleButtonLoading(submitBtn, true);

        try {
            const response = await fetch(`${API_URL}/auth.php?action=login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: email, password })
            });

            const result = await response.json();

            if (result.success) {
                // Simpan session
                if (result.user) localStorage.setItem('user_data', JSON.stringify(result.user));

                showMessage('Login berhasil! Mengalihkan...', 'success');
                setTimeout(() => {
                    window.location.href = '../frontend/welcome.html';
                }, 1500);
            } else {
                showMessage(result.message || 'Login gagal', 'error');
                toggleButtonLoading(submitBtn, false);
            }
        } catch (error) {
            console.error(error);
            showMessage('Terjadi kesalahan. Silakan coba lagi.', 'error');
            toggleButtonLoading(submitBtn, false);
        }
    });
}

// ------------------ REGISTER FORM ------------------
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    const fullnameInput = document.getElementById('fullname');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm_password');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearAllErrors();

        const submitBtn = document.getElementById('submitBtn');
        const formData = new FormData(registerForm);
        const fullname = formData.get('fullname');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirm_password');
        const terms = formData.get('terms');

        let hasError = false;

        if (!fullname || fullname.length < 3) { showFieldError('fullname', 'Nama lengkap minimal 3 karakter'); hasError = true; }
        if (!email) { showFieldError('email', 'Email harus diisi'); hasError = true; }
        else if (!validateEmail(email)) { showFieldError('email', 'Format email tidak valid'); hasError = true; }
        if (!password) { showFieldError('password', 'Password harus diisi'); hasError = true; }
        else if (password.length < 6) { showFieldError('password', 'Password minimal 6 karakter'); hasError = true; }
        if (!confirmPassword) { showFieldError('confirmPassword', 'Konfirmasi password harus diisi'); hasError = true; }
        else if (password !== confirmPassword) { showFieldError('confirmPassword', 'Password tidak cocok'); hasError = true; }
        if (!terms) { showMessage('Anda harus menyetujui Syarat & Ketentuan', 'error'); hasError = true; }

        if (hasError) return;

        toggleButtonLoading(submitBtn, true);

        try {
            const response = await fetch(`${API_URL}/auth.php?action=register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: fullname, email, password })
            });

            const result = await response.json();

            if (result.success) {
                // Simpan session
                if (result.user_id) localStorage.setItem('user_data', JSON.stringify({ id: result.user_id, email, username: fullname }));

                showMessage('Registrasi berhasil! Mengalihkan...', 'success');
                setTimeout(() => {
                    window.location.href = '../frontend/welcome.html';
                }, 1500);
            } else {
                showMessage(result.message || 'Registrasi gagal', 'error');
                toggleButtonLoading(submitBtn, false);
            }
        } catch (error) {
            console.error(error);
            showMessage('Terjadi kesalahan. Silakan coba lagi.', 'error');
            toggleButtonLoading(submitBtn, false);
        }
    });
}

// ------------------ GOOGLE LOGIN ------------------
const googleLoginBtn = document.getElementById('googleLogin');
const googleRegisterBtn = document.getElementById('googleRegister');

if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', () => {
        window.location.href = 'http://localhost:8080/spark/backend/controllers/googleAuthController.php?action=start';
    });
}

if (googleRegisterBtn) {
    googleRegisterBtn.addEventListener('click', () => {
        window.location.href = 'http://localhost:8080/spark/backend/controllers/googleAuthController.php?action=start';
    });
}

// ------------------ LOGOUT ------------------
function logout() {
    localStorage.removeItem('user_data');
    window.location.href = 'login.html';
}

// ------------------ CHECK AUTH ------------------
function checkAuth() {
    const userData = localStorage.getItem('user_data');
    if (!userData) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ------------------ INIT ------------------
document.addEventListener('DOMContentLoaded', initPasswordToggle);
