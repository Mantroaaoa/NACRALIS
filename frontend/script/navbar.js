/**
 * navbar.js — Reusable navbar auth state handler
 * Checks localStorage for "nacralisUser".
 * If logged in  → replaces Login button with profile icon + cart icon.
 * If logged out → shows Login button as usual.
 */
(function () {
    const user = JSON.parse(localStorage.getItem('nacralisUser') || 'null');

    // Find the navRight list — works for any page
    const navRight = document.querySelector('.navRight');
    if (!navRight) return;

    // Find the Login <li> — it contains an anchor with class "navLogin"
    const loginLi = navRight.querySelector('li:has(.navLogin)') ||
                    Array.from(navRight.querySelectorAll('li'))
                         .find(li => li.querySelector('.navLogin'));

    if (!loginLi) return;

    if (user) {
        // ── Logged in: swap Login with profile + cart icons ──────────────────
        loginLi.remove();   // remove the Login li

        // Cart badge count
        function getCartCount() {
            const cart = JSON.parse(localStorage.getItem('nacralisCart') || '[]');
            return cart.reduce((s, i) => s + (i.qty || 1), 0);
        }

        // Cart icon li
        const cartLi = document.createElement('li');
        cartLi.className = 'navItem navCartItem';
        cartLi.innerHTML = `
            <a href="cart.html" class="navIconBtn" id="navCartBtn" title="Keranjang" style="
                position: relative; display: flex; align-items: center;
                justify-content: center; width: 38px; height: 38px;
                border-radius: 50%; border: 1.5px solid #d0d0d0;
                color: #1a7a5e; font-size: 16px; transition: all 0.2s;
                text-decoration: none;">
                <i class="fa-solid fa-cart-shopping"></i>
                <span id="navCartBadge" style="
                    position:absolute; top:-5px; right:-5px;
                    background:#DF3C8E; color:#fff;
                    font-size:10px; font-weight:700;
                    width:17px; height:17px; border-radius:50%;
                    display:flex; align-items:center; justify-content:center;
                    opacity:0; transition: opacity 0.2s;">0</span>
            </a>`;
        navRight.insertBefore(cartLi, navRight.querySelector('li'));

        // Update badge
        function updateBadge() {
            const count = getCartCount();
            const badge = document.getElementById('navCartBadge');
            if (!badge) return;
            badge.textContent = count;
            badge.style.opacity = count > 0 ? '1' : '0';
        }
        updateBadge();
        window.addEventListener('storage', updateBadge);

        // Profile icon li with dropdown
        const profileLi = document.createElement('li');
        profileLi.className = 'navItem navProfileItem';
        profileLi.style.position = 'relative';

        // Get initials from saved profile (synced to login email)
        const savedProfile = JSON.parse(localStorage.getItem('nacralisProfile') || 'null');
        const profileEmail = savedProfile ? savedProfile.email : (user.email || '');
        const fn = savedProfile ? (savedProfile.firstName || '') : '';
        const initials = ((fn || profileEmail || '?')[0]).toUpperCase();
        const photo = localStorage.getItem('nacralisProfilePhoto') || null;

        // Build avatar style
        const avatarPhotoStyle = photo
            ? `background-image:url(${photo});background-size:cover;background-position:center;background-color:transparent;`
            : `background:#b0b8c1;`;
        const avatarContent = photo ? '' : initials;

        profileLi.innerHTML = `
            <button id="navProfileBtn" title="Profil saya" style="
                display:flex; align-items:center; justify-content:center;
                width:38px; height:38px; border-radius:50%;
                ${avatarPhotoStyle}
                color:#fff; font-size:15px; font-weight:700;
                border:none; cursor:pointer; overflow:hidden;">
                ${avatarContent}
            </button>
            <div id="navProfileDropdown" style="
                display:none; position:absolute; right:0; top:calc(100% + 10px);
                background:#fff; border:1px solid #e5e5e5; border-radius:12px;
                box-shadow: 0 8px 30px rgba(0,0,0,0.12); min-width:170px;
                padding:8px 0; z-index:9999;">
                <div style="padding:10px 16px 8px; border-bottom:1px solid #f0f0f0;">
                    <p style="margin:0; font-size:12px; color:#888;">Masuk sebagai</p>
                    <p style="margin:2px 0 0; font-size:13px; font-weight:600; color:#222;
                               white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
                               max-width:140px;">${user.email}</p>
                </div>
                <a href="myAccount.html" style="
                    display:flex; align-items:center; gap:10px;
                    padding:9px 16px; font-size:13px; color:#333;
                    text-decoration:none; transition:background 0.15s;">
                    <i class="fa-solid fa-user" style="color:#1a7a5e; width:14px;"></i> Akun Saya
                </a>
                <a href="pesananSaya.html" style="
                    display:flex; align-items:center; gap:10px;
                    padding:9px 16px; font-size:13px; color:#333;
                    text-decoration:none; transition:background 0.15s;">
                    <i class="fa-solid fa-box" style="color:#1a7a5e; width:14px;"></i> Pesanan Saya
                </a>
                <a href="cart.html" style="
                    display:flex; align-items:center; gap:10px;
                    padding:9px 16px; font-size:13px; color:#333;
                    text-decoration:none; transition:background 0.15s;">
                    <i class="fa-solid fa-cart-shopping" style="color:#1a7a5e; width:14px;"></i> Keranjang
                </a>
                <hr style="margin:6px 0; border:none; border-top:1px solid #f0f0f0;">
                <button id="navLogoutBtn" style="
                    display:flex; align-items:center; gap:10px; width:100%;
                    padding:9px 16px; font-size:13px; color:#e04444;
                    background:none; border:none; cursor:pointer; text-align:left;
                    transition:background 0.15s;">
                    <i class="fa-solid fa-right-from-bracket" style="width:14px;"></i> Keluar
                </button>
            </div>`;

        // Insert profile before Contact li (the last li)
        const contactLi = navRight.querySelector('li:last-child');
        navRight.insertBefore(profileLi, contactLi);

        // Toggle dropdown
        const profileBtn  = profileLi.querySelector('#navProfileBtn');
        const dropdown    = profileLi.querySelector('#navProfileDropdown');

        profileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.style.display === 'block';
            dropdown.style.display = isOpen ? 'none' : 'block';
        });

        document.addEventListener('click', () => {
            if (dropdown) dropdown.style.display = 'none';
        });

        // Hover highlight on dropdown links
        dropdown.querySelectorAll('a, button').forEach(el => {
            el.addEventListener('mouseenter', () => el.style.background = '#f7f7f7');
            el.addEventListener('mouseleave', () => el.style.background = '');
        });

        // Logout
        profileLi.querySelector('#navLogoutBtn').addEventListener('click', () => {
            localStorage.removeItem('nacralisUser');
            window.location.href = 'index.html';
        });

    }
    // else: user is not logged in → navbar stays unchanged (Login button visible)
})();
