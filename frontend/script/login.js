const section       = document.getElementById('loginSection');
const loginContent  = document.getElementById('loginFormContent');
const signupContent = document.getElementById('signupFormContent');
const imageOverlay  = document.getElementById('imageOverlay');
const imageTitle    = document.getElementById('imageTitle');
const imageSubtitle = document.getElementById('imageSubtitle');

const FORM_EXIT_MS  = 350;
const FORM_ENTER_MS = 870;

let isAnimating = false;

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
            imageTitle.textContent    = 'Join the World of NACRALIS';
            imageSubtitle.textContent = 'Create an account to unlock early access to new collections, exclusive rewards, and a tailored shopping experience.';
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
            imageTitle.textContent    = "Ocean's Beauty in Every Touch";
            imageSubtitle.textContent = 'Sign in to explore our exclusive handcrafted shell jewelry collection and enjoy a personalized shopping experience.';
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

// ── Redirect if already logged in ────────────────────────────────────────────
if (localStorage.getItem('nacralisUser')) {
    window.location.href = 'index.html';
}

// ── Login submit ─────────────────────────────────────────────────────────────
document.getElementById('loginSubmitBtn').addEventListener('click', function(e) {
    e.preventDefault();
    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
        alert('Mohon isi email dan password.');
        return;
    }

    // Save session
    localStorage.setItem('nacralisUser', JSON.stringify({ email, loginAt: Date.now() }));
    window.location.href = 'index.html';
});

// ── Sign Up submit ────────────────────────────────────────────────────────────
document.getElementById('signupSubmitBtn').addEventListener('click', function(e) {
    e.preventDefault();
    const email    = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const confirm  = document.getElementById('signupConfirm').value.trim();

    if (!email || !password || !confirm) {
        alert('Mohon isi semua kolom.');
        return;
    }
    if (password !== confirm) {
        alert('Password dan konfirmasi password tidak cocok.');
        return;
    }

    // Save session
    localStorage.setItem('nacralisUser', JSON.stringify({ email, loginAt: Date.now() }));
    window.location.href = 'index.html';
});
