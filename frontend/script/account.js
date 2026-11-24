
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

const nacralisUser = JSON.parse(localStorage.getItem('nacralisUser') || 'null');
if (!nacralisUser) {
    window.location.href = 'login.html';
}

const PROFILE_KEY = 'nacralisProfile';
const PHOTO_KEY   = 'nacralisProfilePhoto';

function getProfile() {
    const currentEmail = nacralisUser ? nacralisUser.email || '' : '';
    const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');

    if (stored && stored.email && stored.email !== currentEmail) {
        localStorage.removeItem(PROFILE_KEY);
        localStorage.removeItem(PHOTO_KEY);
    } else if (stored) {
        return stored;
    }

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

function applyAvatar(el, initials, sizePx) {
    if (!el) return;
    sizePx = sizePx || 14;
    const photo = getPhoto();

    el.style.cssText += ';background:none;';

    if (photo) {
        el.style.backgroundImage    = 'url(' + photo + ')';
        el.style.backgroundSize     = 'cover';
        el.style.backgroundPosition = 'center';
        el.style.backgroundColor    = 'transparent';
        el.style.display            = 'flex';
        el.style.alignItems         = 'center';
        el.style.justifyContent     = 'center';
        el.textContent              = '';
    } else {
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

(function renderSidebar() {
    const p           = getProfile();
    const displayName = (p.firstName + ' ' + p.lastName).trim() || p.email;
    const initials    = ((p.firstName || p.email || '?')[0]).toUpperCase();

    const nameEl  = document.querySelector('.profile-name');
    const emailEl = document.querySelector('.profile-email');
    if (nameEl)  nameEl.textContent  = displayName;
    if (emailEl) emailEl.textContent = p.email;

    document.querySelectorAll('.profile-avatar-small, .avatar-small').forEach(av => {
        applyAvatar(av, initials, 14);
    });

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

(function initProfilePage() {
    const pageTitle = document.querySelector('.page-title');
    if (!pageTitle || pageTitle.textContent.trim() !== 'My Profile') return;

    const headerName  = document.querySelector('.user-main-info h2');
    const headerEmail = document.querySelector('.user-main-info p');
    const avatarLarge = document.querySelector('.avatar-large');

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

    function renderAll() {
        const pp       = getProfile();
        const fullName = (pp.firstName + ' ' + pp.lastName).trim() || pp.email;
        const initials = ((pp.firstName || pp.email || '?')[0]).toUpperCase();

        if (headerName)  headerName.textContent  = fullName;
        if (headerEmail) headerEmail.textContent  = pp.email;
        applyAvatar(avatarLarge, initials, 28);

        document.querySelectorAll('.profile-avatar-small, .avatar-small').forEach(av => {
            applyAvatar(av, initials, 14);
        });
        const nameEl  = document.querySelector('.profile-name');
        const emailEl = document.querySelector('.profile-email');
        if (nameEl)  nameEl.textContent  = fullName;
        if (emailEl) emailEl.textContent  = pp.email;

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

    const cameraBadge = document.querySelector('.camera-badge');
    if (cameraBadge && avatarLarge) {
        const fileInput = document.createElement('input');
        fileInput.type   = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);

        cameraBadge.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', () => {
            const file = fileInput.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = e => {
                savePhoto(e.target.result);
                renderAll();
            };
            reader.readAsDataURL(file);
        });
    }

    const btnEditPersonal = document.getElementById('btnEditPersonal');
    const modalPersonal   = document.getElementById('personalInfoModal');
    const closePersonal   = document.getElementById('closePersonalModalBtn');
    const cancelPersonal  = document.getElementById('cancelPersonalModalBtn');
    const formPersonal    = document.getElementById('personalInfoForm');

    const btnEditAddress  = document.getElementById('btnEditAddress');
    const modalAddress    = document.getElementById('profileAddressModal');
    const closeAddress    = document.getElementById('closeProfileAddressModalBtn');
    const cancelAddress   = document.getElementById('cancelProfileAddressModalBtn');
    const formAddress     = document.getElementById('profileAddressForm');

    if (btnEditPersonal && modalPersonal) {
        btnEditPersonal.addEventListener('click', () => {
            const pp = getProfile();
            document.getElementById('inputFirstName').value = pp.firstName || '';
            document.getElementById('inputLastName').value  = pp.lastName || '';
            document.getElementById('inputPhone').value     = pp.phone || '';
            document.getElementById('inputDob').value       = pp.dob || '';
            modalPersonal.classList.add('show');
        });
    }

    if (closePersonal && modalPersonal) closePersonal.addEventListener('click', () => modalPersonal.classList.remove('show'));
    if (cancelPersonal && modalPersonal) cancelPersonal.addEventListener('click', () => modalPersonal.classList.remove('show'));

    if (formPersonal && modalPersonal) {
        formPersonal.addEventListener('submit', (e) => {
            e.preventDefault();
            const pp = getProfile();
            pp.firstName = document.getElementById('inputFirstName').value.trim();
            pp.lastName  = document.getElementById('inputLastName').value.trim();
            pp.phone     = document.getElementById('inputPhone').value.trim();
            pp.dob       = document.getElementById('inputDob').value.trim();
            saveProfile(pp);
            renderAll();
            modalPersonal.classList.remove('show');
            showToast('Informasi pribadi berhasil diperbarui!', 'success');
        });
    }

    if (btnEditAddress && modalAddress) {
        btnEditAddress.addEventListener('click', () => {
            const pp = getProfile();
            document.getElementById('inputCountry').value = pp.country || '';
            document.getElementById('inputCity').value    = pp.city || '';
            document.getElementById('inputAddress').value = pp.address || '';
            modalAddress.classList.add('show');
        });
    }

    if (closeAddress && modalAddress) closeAddress.addEventListener('click', () => modalAddress.classList.remove('show'));
    if (cancelAddress && modalAddress) cancelAddress.addEventListener('click', () => modalAddress.classList.remove('show'));

    if (formAddress && modalAddress) {
        formAddress.addEventListener('submit', (e) => {
            e.preventDefault();
            const pp = getProfile();
            pp.country = document.getElementById('inputCountry').value.trim();
            pp.city    = document.getElementById('inputCity').value.trim();
            pp.address = document.getElementById('inputAddress').value.trim();
            saveProfile(pp);
            renderAll();
            modalAddress.classList.remove('show');
            showToast('Alamat berhasil diperbarui!', 'success');
        });
    }
})();

(function initDaftarAlamat() {
    const listContainer = document.getElementById('addressListContainer');
    const openAddBtn    = document.getElementById('openAddModalBtn');
    const modal         = document.getElementById('addressModal');
    const closeBtn      = document.getElementById('closeModalBtn');
    const cancelBtn     = document.getElementById('cancelModalBtn');
    const form          = document.getElementById('addressForm');

    if (!listContainer) return;

    const ADDRESS_KEY = 'nacralisAddresses';

    function getAddresses() {
        let stored = localStorage.getItem(ADDRESS_KEY);
        if (!stored) {
            const pp = getProfile();
            const initial = [
                {
                    id: 'addr-1',
                    label: 'Rumah',
                    name: (pp.firstName + ' ' + pp.lastName).trim() || 'Dharmantra',
                    phone: pp.phone || '085792571057',
                    fullAddress: pp.address || 'Jl. Tukad Citarum No. 2, Renon, Denpasar Timur, Bali',
                    isPrimary: true
                }
            ];
            localStorage.setItem(ADDRESS_KEY, JSON.stringify(initial));
            return initial;
        }
        try {
            return JSON.parse(stored) || [];
        } catch(e) {
            return [];
        }
    }

    function saveAddresses(arr) {
        localStorage.setItem(ADDRESS_KEY, JSON.stringify(arr));
    }

    function renderAddresses() {
        const addrs = getAddresses();
        listContainer.innerHTML = '';

        if (addrs.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state-box" style="padding: 60px 20px; background:#fff; border-radius:20px; text-align:center;">
                    <i class="fa-solid fa-map-location-dot" style="font-size:48px; color:#d1d5db; margin-bottom:8px;"></i>
                    <p style="font-size:16px; font-weight:600; color:#555; margin:0;">Belum ada alamat tersimpan</p>
                    <p style="font-size:13px; color:#888; margin:4px 0 0 0;">Yuk tambahkan alamat pengirimanmu agar belanja makin gampang!</p>
                </div>
            `;
            return;
        }

        addrs.forEach(addr => {
            const card = document.createElement('div');
            card.className = 'address-card';
            card.innerHTML = `
                <div class="address-card-top">
                    <span class="address-label">${addr.label}</span>
                    ${addr.isPrimary ? '<span class="primary-badge"><i class="fa-solid fa-circle-check"></i> Alamat Utama</span>' : ''}
                </div>
                <div class="address-recipient">${addr.name} (${addr.phone})</div>
                <div class="address-full">${addr.fullAddress}</div>
                <div class="address-actions">
                    ${!addr.isPrimary ? `<a class="address-action-link" onclick="setPrimaryAddress('${addr.id}')">Jadikan Utama</a>` : ''}
                    <a class="address-action-link" onclick="deleteAddress('${addr.id}')" style="color:#dc2626;">Hapus</a>
                </div>
            `;
            listContainer.appendChild(card);
        });
    }

    window.setPrimaryAddress = function(id) {
        const addrs = getAddresses();
        addrs.forEach(a => a.isPrimary = (a.id === id));
        saveAddresses(addrs);
        renderAddresses();
        showToast('Alamat utama berhasil diperbarui!', 'success');
    };

    window.deleteAddress = function(id) {
        let addrs = getAddresses();
        addrs = addrs.filter(a => a.id !== id);
        if (addrs.length > 0 && !addrs.some(a => a.isPrimary)) {
            addrs[0].isPrimary = true;
        }
        saveAddresses(addrs);
        renderAddresses();
        showToast('Alamat berhasil dihapus.', 'info');
    };

    if (openAddBtn && modal) {
        openAddBtn.addEventListener('click', () => {
            if (form) form.reset();
            modal.classList.add('show');
        });
    }

    function closeModal() {
        if (modal) modal.classList.remove('show');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const label = document.getElementById('labelAlamat').value.trim();
            const name  = document.getElementById('namaPenerima').value.trim();
            const phone = document.getElementById('noTelepon').value.trim();
            const full  = document.getElementById('alamatLengkap').value.trim();
            const isPrim = document.getElementById('isPrimary').checked;

            if (!label || !name || !phone || !full) {
                showToast('Mohon lengkapi semua kolom alamat ya!', 'warning');
                return;
            }

            const addrs = getAddresses();
            if (isPrim || addrs.length === 0) {
                addrs.forEach(a => a.isPrimary = false);
            }

            addrs.unshift({
                id: 'addr-' + Date.now(),
                label: label,
                name: name,
                phone: phone,
                fullAddress: full,
                isPrimary: isPrim || addrs.length === 0
            });

            saveAddresses(addrs);
            closeModal();
            renderAddresses();
            showToast('Alamat baru berhasil ditambahkan!', 'success');
        });
    }

    renderAddresses();
})();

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

(function initPesananSaya() {
    const container = document.getElementById('orderListContainer');
    if (!container) return;

    function renderOrders() {
        const orders = JSON.parse(localStorage.getItem('nacralisOrders') || '[]');
        container.innerHTML = '';

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-state-box" style="padding: 60px 20px;">
                    <i class="fa-solid fa-box-open" style="font-size:52px; color:#d1d5db; margin-bottom:4px;"></i>
                    <p style="font-size:16px; font-weight:600; color:#555; margin:0;">Belum ada pesanan nih!</p>
                    <p style="font-size:13px; color:#8c8c8c; margin:4px 0 20px 0;">Yuk, pilih gelang kerang favoritmu dan lakukan pembelian pertamamu.</p>
                </div>
            `;
            return;
        }

        orders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'order-card';

            const itemsHtml = (order.items || []).map(item => `
                <div class="order-item-row">
                    <img src="${item.img || 'assets/gelangPinkCerah1.jpeg'}" class="order-item-thumb" alt="${item.name}">
                    <div class="order-item-info">
                        <h4 class="order-item-title">${item.name}</h4>
                        <span class="order-item-meta">${item.color ? 'Warna: ' + item.color + ' • ' : ''}Jumlah: ${item.qty || 1}</span>
                    </div>
                    <div class="order-item-price">
                        Rp ${((item.qty || 1) * (item.price || 10000)).toLocaleString('id-ID')}
                    </div>
                </div>
            `).join('');

            card.innerHTML = `
                <div class="order-card-header">
                    <div class="order-id-badge">
                        <i class="fa-solid fa-receipt"></i>
                        <span>${order.id}</span>
                        <span style="font-size:12px; color:#888; font-weight:normal; margin-left:8px;">${order.date}</span>
                    </div>
                    <span class="order-status-badge">${order.status || 'Diproses'}</span>
                </div>
                <div class="order-card-body">
                    ${itemsHtml}
                </div>
                <div class="order-card-footer">
                    <span class="order-total-label">Total Pesanan:</span>
                    <span class="order-total-amount">Rp ${(order.total || 0).toLocaleString('id-ID')}</span>
                </div>
            `;
            container.appendChild(card);
        });
    }

    renderOrders();
})();

(function initDashboard() {
    const statsGrid = document.querySelector('.dashboard-stats-grid');
    if (!statsGrid) return;

    const favs    = JSON.parse(localStorage.getItem('favorites') || '[]');
    const reviews = JSON.parse(localStorage.getItem('user_reviews') || '[]');
    const orders  = JSON.parse(localStorage.getItem('nacralisOrders') || '[]');

    const statCards = statsGrid.querySelectorAll('.stat-card');
    if (statCards.length >= 3) {
        const orderNumEl = statCards[0].querySelector('.stat-number');
        if (orderNumEl) orderNumEl.textContent = orders.length;

        const favNumEl = statCards[1].querySelector('.stat-number');
        if (favNumEl) favNumEl.textContent = favs.length;

        const revNumEl = statCards[2].querySelector('.stat-number');
        if (revNumEl) revNumEl.textContent = reviews.length;
    }

    const contentCards = document.querySelectorAll('.content-card');
    contentCards.forEach(sec => {
        const titleEl = sec.querySelector('h3');
        if (titleEl && titleEl.textContent.trim() === 'Pesanan Terbaru') {
            const pEl = sec.querySelector('.empty-orders-text');
            if (orders.length > 0) {
                const latest = orders[0];
                if (pEl) pEl.remove();

                let orderPreview = sec.querySelector('.order-preview-box');
                if (!orderPreview) {
                    orderPreview = document.createElement('div');
                    orderPreview.className = 'order-preview-box';
                    sec.appendChild(orderPreview);
                }
                orderPreview.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #f0f2f5;">
                        <div>
                            <strong style="color:#1a7a5e; font-size:14px;">${latest.id}</strong>
                            <div style="font-size:12px; color:#888;">${latest.date} • ${latest.items ? latest.items.length : 0} item</div>
                        </div>
                        <span style="background:#e8f5f1; color:#1a7a5e; font-size:12px; padding:4px 12px; border-radius:20px; font-weight:600;">${latest.status || 'Diproses'}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px;">
                        <span style="font-size:13px; color:#666;">Total: <strong style="color:#1a7a5e;">Rp ${(latest.total || 0).toLocaleString('id-ID')}</strong></span>
                        <a href="pesananSaya.html" style="color:#2A9D8F; font-size:13px; font-weight:600; text-decoration:none;">Lihat Semua &rarr;</a>
                    </div>
                `;
            } else if (!pEl) {
                const emptyP = document.createElement('p');
                emptyP.className = 'empty-orders-text';
                emptyP.textContent = 'Belum ada pesanan terbaru nih. Yuk gas belanja!';
                sec.appendChild(emptyP);
            }
        }
    });
})();
