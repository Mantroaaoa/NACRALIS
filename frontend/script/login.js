const section       = document.getElementById('loginSection');
const loginContent  = document.getElementById('loginFormContent');
const signupContent = document.getElementById('signupFormContent');
const imageOverlay  = document.getElementById('imageOverlay');
const imageTitle    = document.getElementById('imageTitle');
const imageSubtitle = document.getElementById('imageSubtitle');

const FORM_EXIT_MS  = 350;
const FORM_ENTER_MS = 870;

let isAnimating = false;

function showToast(message, type = 'info') {
    let container = document.getElementById('nacralisToastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'nacralisToastContainer';
        container.className = 'nacralis-toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `nacralis-toast toast-${type}`;
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'warning' || type === 'error') icon = 'fa-circle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 350);
    }, 3000);
}

function togglePassword(inputId, toggleEl) {
    const input = document.getElementById(inputId);
    const icon  = toggleEl.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    }
}

function goToSignup() {
    if (isAnimating) return;
    isAnimating = true;

    loginContent.style.transition    = 'opacity 0.35s ease-in, transform 0.35s ease-in';
    loginContent.style.opacity       = '0';
    loginContent.style.transform     = 'translateY(50%)';
    loginContent.style.pointerEvents = 'none';

    setTimeout(() => {
        imageOverlay.style.opacity = '0';
        section.classList.add('signup-mode');

        setTimeout(() => {
            imageTitle.textContent    = 'Gabung ke Dunia NACRALIS';
            imageSubtitle.textContent = 'Bikin akun sekarang buat dapetin koleksi terbaru lebih awal, promo spesial, dan pengalaman belanja yang seru!';
            imageOverlay.style.opacity = '1';
        }, 280);

        setTimeout(() => {
            signupContent.style.transition  = 'none';
            signupContent.style.opacity     = '0';
            signupContent.style.transform   = 'translateY(50%)';

            void signupContent.offsetWidth;

            signupContent.style.transition  = 'opacity 0.5s ease-out, transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            signupContent.style.opacity     = '1';
            signupContent.style.transform   = 'translateY(0)';
            signupContent.style.pointerEvents = 'auto';

            isAnimating = false;
        }, FORM_ENTER_MS);

    }, FORM_EXIT_MS);
}

function goToLogin() {
    if (isAnimating) return;
    isAnimating = true;

    signupContent.style.transition   = 'opacity 0.35s ease-in, transform 0.35s ease-in';
    signupContent.style.opacity      = '0';
    signupContent.style.transform    = 'translateY(50%)';
    signupContent.style.pointerEvents = 'none';

    setTimeout(() => {
        imageOverlay.style.opacity = '0';
        section.classList.remove('signup-mode');

        setTimeout(() => {
            imageTitle.textContent    = 'Keindahan Laut di Setiap Sentuhan';
            imageSubtitle.textContent = 'Masuk dan jelajahi koleksi gelang kerang handmade kami yang cantik. Dibuat dengan cinta, cocok buat gayamu sehari-hari!';
            imageOverlay.style.opacity = '1';
        }, 280);

        setTimeout(() => {
            loginContent.style.transition  = 'none';
            loginContent.style.opacity     = '0';
            loginContent.style.transform   = 'translateY(50%)';

            void loginContent.offsetWidth;

            loginContent.style.transition  = 'opacity 0.5s ease-out, transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            loginContent.style.opacity     = '1';
            loginContent.style.transform   = 'translateY(0)';
            loginContent.style.pointerEvents = 'auto';

            isAnimating = false;
        }, FORM_ENTER_MS);

    }, FORM_EXIT_MS);
}

document.getElementById('goToSignup').addEventListener('click', e => {
    e.preventDefault();
    goToSignup();
});

document.getElementById('goToLogin').addEventListener('click', e => {
    e.preventDefault();
    goToLogin();
});

['loginGoogleBtn', 'loginFacebookBtn', 'loginGithubBtn', 'signupGoogleBtn', 'signupFacebookBtn', 'signupGithubBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('click', () => {
            showToast('Layanan login pihak ketiga sedang disiapkan, yuk gunakan email dulu!', 'info');
        });
    }
});

if (localStorage.getItem('nacralisUser')) {
    window.location.href = 'index.html';
}

document.getElementById('loginSubmitBtn').addEventListener('click', function(e) {
    e.preventDefault();
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        showToast('Mohon isi email dan password kamu ya!', 'warning');
        return;
    }

    localStorage.setItem('nacralisUser', JSON.stringify({ email, loginAt: Date.now() }));
    showToast('Berhasil masuk! Mengalihkan ke beranda...', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 600);
});

document.getElementById('signupSubmitBtn').addEventListener('click', function(e) {
    e.preventDefault();
    const email    = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const confirm  = document.getElementById('signupConfirm').value.trim();

    if (!email || !password || !confirm) {
        showToast('Mohon lengkapi semua kolom ya!', 'warning');
        return;
    }
    if (password !== confirm) {
        showToast('Password dan konfirmasi password belum cocok nih.', 'warning');
        return;
    }

    localStorage.setItem('nacralisUser', JSON.stringify({ email, loginAt: Date.now() }));
    showToast('Hore, akunmu berhasil dibuat! Mengalihkan...', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 600);
});
