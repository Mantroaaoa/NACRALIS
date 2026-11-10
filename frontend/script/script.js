
function changeHeart(ikon) {
    ikon.classList.toggle("productHeart");
    ikon.classList.toggle("productRedHeart");

    const card = ikon.closest(".productCard") || ikon.closest(".product-card") || ikon.closest(".fav-card");
    if (card) {
        const nameEl = card.querySelector(".productName") || card.querySelector(".fav-title") || card.querySelector("h1") || card.querySelector("h3");
        const priceEl = card.querySelector(".productPriceNominal") || card.querySelector(".fav-price") || card.querySelector("h4") || card.querySelector("p");
        const imgEl = card.querySelector(".productImg img:not(.productLogo)") || card.querySelector(".fav-img-wrapper img") || card.querySelector("img:not(.productLogo)") || card.querySelector("img");
        const linkEl = card.querySelector("a.productButton") || card.querySelector("a.fav-btn") || card.querySelector("a");

        const rawName = card.dataset.name || (nameEl ? nameEl.innerText.trim() : "Produk");
        const price = card.dataset.price || (priceEl ? priceEl.innerText.trim() : "IDR 10.000");
        const img = card.dataset.img || (imgEl ? (imgEl.getAttribute("src") || imgEl.src) : "");
        const link = card.dataset.link || (linkEl ? (linkEl.getAttribute("href") || "detailProduk.html") : "detailProduk.html");
        const id = card.dataset.id || rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-");

        let favs = JSON.parse(localStorage.getItem("favorites") || "[]");
        const index = favs.findIndex(item => item.id === id);

        if (ikon.classList.contains("productRedHeart")) {
            if (index === -1) {
                favs.push({ id: id, name: rawName, price: price, img: img, link: link });
            }
        } else {
            if (index !== -1) {
                favs.splice(index, 1);
            }
        }
        localStorage.setItem("favorites", JSON.stringify(favs));

        renderFavorites();
        updateDashboardStats();
    }
}

function syncHearts() {
    const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    const cards = document.querySelectorAll(".productCard, .product-card");
    cards.forEach(card => {
        const nameEl = card.querySelector(".productName") || card.querySelector("h1") || card.querySelector("h3");
        const rawName = card.dataset.name || (nameEl ? nameEl.innerText.trim() : "");
        const id = card.dataset.id || rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const heart = card.querySelector(".productHeart, .productRedHeart, .fa-heart");
        if (heart && id) {
            const isFav = favs.some(item => item.id === id);
            if (isFav) {
                heart.classList.remove("productHeart");
                heart.classList.add("productRedHeart");
            } else {
                heart.classList.remove("productRedHeart");
                heart.classList.add("productHeart");
            }
        }
    });
}

function renderFavorites() {
    const container = document.getElementById("favoritesGrid");
    if (!container) return;

    const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    container.innerHTML = "";

    if (favs.length === 0) {
        container.innerHTML = `
            <div class="empty-state-box" style="grid-column: 1 / -1; width: 100%; padding: 60px 20px;">
                <i class="fa-regular fa-heart empty-heart-icon"></i>
                <p>Belum ada produk favorit nih. Yuk, cari dan simpan gelang kesukaanmu!</p>
            </div>
        `;
        return;
    }

    favs.forEach(item => {
        const card = document.createElement("div");
        card.className = "fav-card";
        card.dataset.id = item.id;
        card.innerHTML = `
            <div class="fav-img-wrapper">
                <img src="${item.img || 'assets/gelangPinkCerah1.jpeg'}" alt="${item.name}">
                <button type="button" class="fav-heart-btn" onclick="removeFavorite('${item.id}')" title="Hapus dari Favorit">
                    <i class="fa-solid fa-heart red-heart-icon"></i>
                </button>
            </div>
            <h3 class="fav-title">${item.name}</h3>
            <span class="fav-price">${item.price}</span>
            <a href="${item.link || 'detailProduk.html'}" class="fav-btn">Beli Sekarang</a>
        `;
        container.appendChild(card);
    });
}

window.removeFavorite = function(id) {
    let favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    favs = favs.filter(item => item.id !== id);
    localStorage.setItem("favorites", JSON.stringify(favs));
    renderFavorites();
    syncHearts();
    updateDashboardStats();
};

const defaultHomeReviews = [
    {
        id: 'rev-default-1',
        productName: 'Gelang Kerang Warna',
        userName: 'Dharmantra',
        userRole: 'Pembeli Terverifikasi',
        userAvatar: 'assets/google.png',
        rating: 5,
        date: '27/08/2026',
        comment: "Gelangnya cantik banget! Warna pastelnya manis dan kerangnya beneran halus, nyaman banget di kulit. Pas buat dipakai harian atau ootd nongkrong bareng temen. Fix bakal koleksi warna lainnya!"
    },
    {
        id: 'rev-default-2',
        productName: 'Gelang Kerang',
        userName: 'Dharmantra',
        userRole: 'Pembeli Terverifikasi',
        userAvatar: 'assets/google.png',
        rating: 5,
        date: '27/08/2026',
        comment: "Packing-nya rapi banget dan pengirimannya super kilat! Pas dibuka, gelangnya estetik parah. Kerang aslinya keliatan elegan tapi santai. Udah sering kena air juga tetap awet. Suka banget!"
    },
    {
        id: 'rev-default-3',
        productName: 'Gelang Kerang Warna',
        userName: 'Dharmantra',
        userRole: 'Pembeli Terverifikasi',
        userAvatar: 'assets/google.png',
        rating: 5,
        date: '27/08/2026',
        comment: "Beli buat kado sahabat dan dia seneng banget! Desainnya simpel tapi keliatan mewah. Tali pengikatnya gampang diatur sesuai ukuran tangan. Pelayanannya juga ramah banget, recommended parah!"
    }
];

function getStoredReviews() {
    let stored = localStorage.getItem('user_reviews');
    if (!stored) {
        localStorage.setItem('user_reviews', JSON.stringify(defaultHomeReviews));
        return defaultHomeReviews;
    }
    try {
        let parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
            
            let changed = false;
            parsed.forEach(r => {
                if (r.productName === 'Kalung Kerang' || r.productName === 'Gelang Kerang Warna Pink' || r.productName === 'Gelang Kerang Warna Orange') {
                    r.productName = 'Gelang Kerang Warna';
                    changed = true;
                }
                if (r.comment && r.comment.includes("blind boxes")) {
                    r.comment = "Gelangnya cantik banget! Warna pastelnya manis dan kerangnya beneran halus. Pas buat daily wear atau ootd jalan bareng temen!";
                    r.userRole = 'Pembeli Terverifikasi';
                    changed = true;
                }
            });
            if (changed) {
                localStorage.setItem('user_reviews', JSON.stringify(parsed));
            }
            return parsed;
        }
        return defaultHomeReviews;
    } catch (e) {
        return defaultHomeReviews;
    }
}

function renderStars(rating) {
    let starsHtml = '';
    const num = Math.min(Math.max(parseInt(rating) || 5, 1), 5);
    for (let i = 1; i <= 5; i++) {
        if (i <= num) {
            starsHtml += '<i class="fas fa-star"></i>';
        } else {
            starsHtml += '<i class="fas fa-star" style="color:#d1d5db;"></i>';
        }
    }
    return starsHtml;
}

function renderHomeReviews() {
    const grid = document.getElementById('homeReviewGrid') || document.querySelector('.reviewGrid');
    if (!grid) return;

    const reviews = getStoredReviews();
    grid.innerHTML = '';

    reviews.forEach(rev => {
        const card = document.createElement('div');
        card.className = 'reviewCard';

        const commentText = rev.comment || '';
        const isLongText = commentText.length > 110;

        card.innerHTML = `
            <div class="reviewCardTop">
                <div class="reviewStar">
                    ${renderStars(rev.rating)}
                </div>
                ${rev.productName ? `<span class="reviewProductBadge">${rev.productName}</span>` : ''}
            </div>
            <div class="reviewTextWrapper">
                <p class="reviewText ${isLongText ? 'clamp-text' : ''}" id="rev-text-${rev.id}">"${commentText}"</p>
                ${isLongText ? `
                    <button type="button" class="btn-toggle-readmore" onclick="toggleReviewClamp('${rev.id}', this)">
                        Lihat lebih banyak
                    </button>
                ` : ''}
            </div>
            <div class="reviewProfile">
                <div class="reviewProfileLeft">
                    <img src="${rev.userAvatar || 'assets/google.png'}" alt="${rev.userName || 'Customer'}">
                    <div class="reviewProfileName">
                        <h3>${rev.userName || 'Customer'}</h3>
                        <span>${rev.userRole || 'Customer'}</span>
                    </div>
                </div>
                <div class="reviewProfileRight">
                    <span class="date">${rev.date || ''}</span>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

window.toggleReviewClamp = function(id, btn) {
    const textEl = document.getElementById('rev-text-' + id);
    if (!textEl) return;

    if (textEl.classList.contains('clamp-text')) {
        textEl.classList.remove('clamp-text');
        textEl.classList.add('expanded');
        btn.textContent = 'Lihat lebih sedikit';
    } else {
        textEl.classList.remove('expanded');
        textEl.classList.add('clamp-text');
        btn.textContent = 'Lihat lebih banyak';
    }
};

function updateDashboardStats() {
    const favCountEl = document.getElementById('favStatCount');
    if (favCountEl) {
        const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        favCountEl.textContent = favs.length;
    }
    const reviewCountEl = document.getElementById('reviewStatCount');
    if (reviewCountEl) {
        const reviews = JSON.parse(localStorage.getItem('user_reviews') || '[]');
        reviewCountEl.textContent = reviews.length;
    }
    const orderCountEl = document.getElementById('orderStatCount');
    if (orderCountEl) {
        const orders = JSON.parse(localStorage.getItem('nacralisOrders') || '[]');
        orderCountEl.textContent = orders.length;
    }
}
function backModel(model) {
    if (model && typeof model.setAttribute === 'function') {
        model.setAttribute("camera-orbit", "-160deg 80deg 100%");
    }
}

function WCUAnswer(element) {
    const question = element.closest('.WCUTop');
    const item = element.closest('.WCUItem');
    if (item) item.classList.toggle('active');
    if (question) question.classList.toggle('color');
}

document.addEventListener("DOMContentLoaded", () => {
    syncHearts();
    renderFavorites();
    renderHomeReviews();
    updateDashboardStats();
});
