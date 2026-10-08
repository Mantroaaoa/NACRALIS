function changeHeart(ikon) {
    ikon.classList.toggle("productHeart");
    ikon.classList.toggle("productRedHeart");

    const card = ikon.closest(".productCard") || ikon.closest(".product-card") || ikon.closest(".fav-card");
    if (card) {
        const nameEl = card.querySelector(".productName") || card.querySelector(".fav-title") || card.querySelector("h1") || card.querySelector("h3");
        const priceEl = card.querySelector(".productPriceNominal") || card.querySelector(".fav-price") || card.querySelector("h4") || card.querySelector("p");
        const imgEl = card.querySelector("img");

        const name = nameEl ? nameEl.innerText.trim() : "Produk";
        const price = priceEl ? priceEl.innerText.trim() : "Rp 0";
        const img = imgEl ? imgEl.src : "";
        const id = name.toLowerCase().replace(/\s+/g, "-");

        let favs = JSON.parse(localStorage.getItem("favorites") || "[]");
        const index = favs.findIndex(item => item.id === id);

        if (ikon.classList.contains("productRedHeart")) {
            if (index === -1) {
                favs.push({ id: id, name: name, price: price, img: img });
            }
        } else {
            if (index !== -1) {
                favs.splice(index, 1);
            }
        }
        localStorage.setItem("favorites", JSON.stringify(favs));
    }
}

function syncHearts() {
    const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
    const cards = document.querySelectorAll(".productCard, .product-card");
    cards.forEach(card => {
        const nameEl = card.querySelector(".productName") || card.querySelector("h1") || card.querySelector("h3");
        if (nameEl) {
            const name = nameEl.innerText.trim();
            const id = name.toLowerCase().replace(/\s+/g, "-");
            const heart = card.querySelector(".productHeart, .productRedHeart, .fa-heart");
            if (heart) {
                const isFav = favs.some(item => item.id === id);
                if (isFav) {
                    heart.classList.remove("productHeart");
                    heart.classList.add("productRedHeart");
                } else {
                    heart.classList.remove("productRedHeart");
                    heart.classList.add("productHeart");
                }
            }
        }
    });
}

document.addEventListener("DOMContentLoaded", syncHearts);

function backModel(model) {
    model.setAttribute("camera-orbit", "-160deg 80deg 100%");
}

function WCUAnswer(element) {
    const question = element.closest('.WCUTop');
    const item = element.closest('.WCUItem');
    item.classList.toggle('active');
    question.classList.toggle('color');
}