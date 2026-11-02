/**
 * account.js — Shared logic for all account/dashboard pages.
 *
 * Fixes:
 *  - Profile synced to current login email (resets if email mismatch)
 *  - Photo upload actually works (CSS order fixed)
 *  - Avatar default = solid grey, no gradient
 *  - Change Account clears profile + photo + user, redirects to login
 */

/* ═══════════════════════════════════════════════════════════════════════════
   1.  Auth guard
═══════════════════════════════════════════════════════════════════════════ */
const nacralisUser = JSON.parse(localStorage.getItem('nacralisUser') || 'null');
if (!nacralisUser) {
    window.location.href = 'login.html';
}

/* ═══════════════════════════════════════════════════════════════════════════
   2.  Profile helpers  (synced to logged-in email)
═══════════════════════════════════════════════════════════════════════════ */
const PROFILE_KEY = 'nacralisProfile';
const PHOTO_KEY   = 'nacralisProfilePhoto';

function getProfile() {
    const currentEmail = nacralisUser ? nacralisUser.email || '' : '';
    const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');

    // ── If stored profile belongs to a DIFFERENT email, reset it ──────────
    if (stored && stored.email && stored.email !== currentEmail) {
        localStorage.removeItem(PROFILE_KEY);
        localStorage.removeItem(PHOTO_KEY);
    } else if (stored) {
        return stored;
    }

    // Build fresh profile from login email
    const emailName = currentEmail.split('@')[0] || '';
    const parts     = emailName.split(/[._\-]/);
    const firstName = parts[0] ? capitalise(parts[0]) : '';
    const lastName  = parts[1] ? capitalise(parts[1]) : '';

    const fresh = {
        firstName, lastName,
        email   : currentEmail,
        phone   : '',
        dob     : '',
        country : '',
        city    : '',
        address : ''
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(fresh));
    return fresh;
}

function saveProfile(p) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

function capitalise(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function getPhoto() {
    return localStorage.getItem(PHOTO_KEY) || null;
}

function savePhoto(base64) {
    localStorage.setItem(PHOTO_KEY, base64);
}

/* ═══════════════════════════════════════════════════════════════════════════
   3.  Avatar helper — solid grey default, photo if uploaded
═══════════════════════════════════════════════════════════════════════════ */
function applyAvatar(el, initials, sizePx) {
    if (!el) return;
    sizePx = sizePx || 14;
    const photo = getPhoto();

    // Reset everything first
    el.style.cssText += ';background:none;';

    if (photo) {
        // Show photo
        el.style.backgroundImage    = 'url(' + photo + ')';
        el.style.backgroundSize     = 'cover';
        el.style.backgroundPosition = 'center';
        el.style.backgroundColor    = 'transparent';
        el.style.display            = 'flex';
        el.style.alignItems         = 'center';
        el.style.justifyContent     = 'center';
        el.textContent              = '';
    } else {
        // Show initials on solid grey
        el.style.backgroundImage    = 'none';
        el.style.backgroundColor    = '#b0b8c1';
        el.style.display            = 'flex';
        el.style.alignItems         = 'center';
        el.style.justifyContent     = 'center';
        el.style.color              = '#fff';
        el.style.fontWeight         = '700';
        el.style.fontSize           = sizePx + 'px';
        el.textContent              = initials;
    }
}

/* ═══════════════════════════════════════════════════════════════════════════
   4.  Sidebar — user info, dropdown, Change Account = logout
═══════════════════════════════════════════════════════════════════════════ */
(function renderSidebar() {
    const p           = getProfile();
    const displayName = (p.firstName + ' ' + p.lastName).trim() || p.email;
    const initials    = ((p.firstName || p.email || '?')[0]).toUpperCase();

    // Text labels
    const nameEl  = document.querySelector('.profile-name');
    const emailEl = document.querySelector('.profile-email');
    if (nameEl)  nameEl.textContent  = displayName;
    if (emailEl) emailEl.textContent = p.email;

    // Small sidebar avatars
    document.querySelectorAll('.profile-avatar-small, .avatar-small').forEach(av => {
        applyAvatar(av, initials, 14);
    });

    // Dropdown toggle
    const toggleBtn = document.getElementById('profileToggleBtn');
    const dropdown  = document.getElementById('profileDropdown');
    if (toggleBtn && dropdown) {
        toggleBtn.addEventListener('click', e => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
            toggleBtn.classList.toggle('active');
        });
        document.addEventListener('click', e => {
            if (!toggleBtn.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.remove('show');
                toggleBtn.classList.remove('active');
            }
        });

        // "Change Account" → logout
        dropdown.querySelectorAll('a.profile-menu-dropdown-item').forEach(link => {
            if (link.textContent.trim() === 'Change Account') {
                link.addEventListener('click', e => {
                    e.preventDefault();
                    localStorage.removeItem('nacralisUser');
                    localStorage.removeItem(PROFILE_KEY);
                    localStorage.removeItem(PHOTO_KEY);
                    window.location.href = 'login.html';
                });
            }
        });
    }
})();

/* ═══════════════════════════════════════════════════════════════════════════
   5.  My Profile page
═══════════════════════════════════════════════════════════════════════════ */
(function initProfilePage() {
    const pageTitle = document.querySelector('.page-title');
    if (!pageTitle || pageTitle.textContent.trim() !== 'My Profile') return;

    const headerName  = document.querySelector('.user-main-info h2');
    const headerEmail = document.querySelector('.user-main-info p');
    const avatarLarge = document.querySelector('.avatar-large');

    // Ensure grid IDs
    document.querySelectorAll('.content-card').forEach(sec => {
        const title = sec.querySelector('h3')?.textContent?.trim();
        if (title === 'Personal Information') {
            const g = sec.querySelector('.info-grid');
            if (g && !g.id) g.id = 'personalInfoGrid';
        } else if (title === 'Adress' || title === 'Address') {
            const g = sec.querySelector('.info-grid');
            if (g && !g.id) g.id = 'addressGrid';
        }
    });

    // ── Render ────────────────────────────────────────────────────────────
    function renderAll() {
        const pp       = getProfile();
        const fullName = (pp.firstName + ' ' + pp.lastName).trim() || pp.email;
        const initials = ((pp.firstName || pp.email || '?')[0]).toUpperCase();

        // Header card
        if (headerName)  headerName.textContent  = fullName;
        if (headerEmail) headerEmail.textContent  = pp.email;
        applyAvatar(avatarLarge, initials, 28);

        // Sidebar
        document.querySelectorAll('.profile-avatar-small, .avatar-small').forEach(av => {
            applyAvatar(av, initials, 14);
        });
        const nameEl  = document.querySelector('.profile-name');
        const emailEl = document.querySelector('.profile-email');
        if (nameEl)  nameEl.textContent  = fullName;
        if (emailEl) emailEl.textContent  = pp.email;

        // Personal info grid
        const pVals = {
            'First Name'   : pp.firstName || '—',
            'Last Name'    : pp.lastName  || '—',
            'Date of Birth': pp.dob       || '—',
            'Email Adress' : pp.email     || '—',
            'Phone Number' : pp.phone     || '—'
        };
        document.querySelectorAll('#personalInfoGrid .info-item').forEach(item => {
            const lbl = item.querySelector('.info-label')?.textContent?.trim();
            const val = item.querySelector('.info-value');
            if (lbl && val && pVals[lbl] !== undefined) val.textContent = pVals[lbl];
        });

        // Address grid
        const aVals = {
            'Country'    : pp.country || '—',
            'City'       : pp.city    || '—',
            'Full Adress': pp.address || '—'
        };
        document.querySelectorAll('#addressGrid .info-item').forEach(item => {
            const lbl = item.querySelector('.info-label')?.textContent?.trim();
            const val = item.querySelector('.info-value');
            if (lbl && val && aVals[lbl] !== undefined) val.textContent = aVals[lbl];
        });
    }

    renderAll();

    // ── Photo upload ──────────────────────────────────────────────────────
    const cameraBadge = document.querySelector('.camera-badge');
    if (cameraBadge && avatarLarge) {
        const fileInput = document.createElement('input');
        fileInput.type    = 'file';
        fileInput.accept  = 'image/*';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);

        cameraBadge.style.cursor = 'pointer';
        cameraBadge.title        = 'Ganti foto profil';
        cameraBadge.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', () => {
            const file = fileInput.files[0];
            if (!file) return;

            // Compress to max 200KB via canvas before storing
            const img = new Image();
            const url = URL.createObjectURL(file);
            img.onload = () => {
                URL.revokeObjectURL(url);
                const maxPx  = 400;
                const ratio  = Math.min(maxPx / img.width, maxPx / img.height, 1);
                const canvas = document.createElement('canvas');
                canvas.width  = img.width  * ratio;
                canvas.height = img.height * ratio;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                const base64 = canvas.toDataURL('image/jpeg', 0.75);
                savePhoto(base64);
                renderAll();    // immediately shows the photo
            };
            img.src = url;
            fileInput.value = '';
        });
    }

    // ── Edit modal ────────────────────────────────────────────────────────
    function fieldHtml(label, id, value, type) {
        type = type || 'text';
        return '<div style="margin-bottom:14px;">' +
            '<label style="display:block;font-size:12px;color:#888;margin-bottom:4px;">' + label + '</label>' +
            '<input id="' + id + '" type="' + type + '" value="' + (value || '') + '" ' +
            'style="width:100%;padding:9px 12px;border:1.5px solid #ddd;border-radius:8px;' +
            'font-size:14px;font-family:Poppins,sans-serif;box-sizing:border-box;' +
            'outline:none;transition:border 0.2s;"' +
            ' onfocus="this.style.borderColor=\'#1a7a5e\'" onblur="this.style.borderColor=\'#ddd\'">' +
            '</div>';
    }

    function openModal(html, onSave) {
        const overlay = document.createElement('div');
        overlay.style.cssText =
            'position:fixed;inset:0;background:rgba(0,0,0,0.45);' +
            'display:flex;align-items:center;justify-content:center;z-index:9999;';
        overlay.innerHTML =
            '<div style="background:#fff;border-radius:16px;padding:32px;' +
            'min-width:340px;max-width:500px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.2);">' +
            '<h3 style="margin:0 0 20px;font-size:18px;color:#1a7a5e;">Edit Informasi</h3>' +
            '<div id="mf">' + html + '</div>' +
            '<div style="display:flex;gap:10px;margin-top:24px;justify-content:flex-end;">' +
            '<button id="mCancel" style="padding:9px 20px;border:1.5px solid #ccc;border-radius:8px;' +
            'background:#fff;cursor:pointer;font-size:14px;">Batal</button>' +
            '<button id="mSave" style="padding:9px 24px;background:#1a7a5e;color:#fff;' +
            'border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600;">Simpan</button>' +
            '</div></div>';
        document.body.appendChild(overlay);
        overlay.querySelector('#mCancel').onclick = () => overlay.remove();
        overlay.querySelector('#mSave').onclick   = () => { onSave(overlay); overlay.remove(); };
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    }

    document.querySelectorAll('.btn-edit').forEach((btn, i) => {
        btn.addEventListener('click', () => {
            const pp = getProfile();
            if (i === 0) {
                const html =
                    fieldHtml('First Name',    'ef_fn',  pp.firstName) +
                    fieldHtml('Last Name',     'ef_ln',  pp.lastName)  +
                    fieldHtml('Tanggal Lahir', 'ef_dob', pp.dob, 'date') +
                    fieldHtml('Email',         'ef_em',  pp.email, 'email') +
                    fieldHtml('Phone Number',  'ef_ph',  pp.phone);
                openModal(html, overlay => {
                    pp.firstName = overlay.querySelector('#ef_fn').value.trim();
                    pp.lastName  = overlay.querySelector('#ef_ln').value.trim();
                    pp.dob       = overlay.querySelector('#ef_dob').value.trim();
                    pp.email     = overlay.querySelector('#ef_em').value.trim();
                    pp.phone     = overlay.querySelector('#ef_ph').value.trim();
                    saveProfile(pp);
                    renderAll();
                });
            } else {
                const html =
                    fieldHtml('Country',      'ef_co', pp.country) +
                    fieldHtml('City',         'ef_ci', pp.city)    +
                    fieldHtml('Full Address', 'ef_ad', pp.address);
                openModal(html, overlay => {
                    pp.country = overlay.querySelector('#ef_co').value.trim();
                    pp.city    = overlay.querySelector('#ef_ci').value.trim();
                    pp.address = overlay.querySelector('#ef_ad').value.trim();
                    saveProfile(pp);
                    renderAll();
                });
            }
        });
    });
})();

/* ═══════════════════════════════════════════════════════════════════════════
   6.  Search box
═══════════════════════════════════════════════════════════════════════════ */
(function initSearch() {
    const inp  = document.querySelector('.search-box input');
    const icon = document.querySelector('.search-box .fa-magnifying-glass');
    if (!inp) return;
    function go() {
        const q = inp.value.trim();
        if (q) window.location.href = 'index.html?search=' + encodeURIComponent(q) + '#product';
    }
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    if (icon) { icon.addEventListener('click', go); icon.style.cursor = 'pointer'; }
})();
