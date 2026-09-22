function changeHeart(ikon) {
    ikon.classList.toggle("productHeart");
    ikon.classList.toggle("productRedHeart");
}

function backModel(model) {
    model.setAttribute("camera-orbit", "-160deg 80deg 100%");
}

// const nav = document.querySelector('nav');
// const navLinks = document.querySelectorAll('.navLink');
// let lastScrollY = window.scrollY;

// window.addEventListener('scroll', () => {
//     const currentScrollY = window.scrollY;

//     if (currentScrollY >= 300) {
//         nav.classList.add('navScrolled');
//         navLinks.forEach(link => link.classList.add('navLinkScrolled'));
//     } else {
//         nav.classList.remove('navScrolled');
//         navLinks.forEach(link => link.classList.remove('navLinkScrolled'));
//     }

//     if (currentScrollY <= 0) {
//         nav.classList.remove('nav-hidden');
//     } else if (currentScrollY > lastScrollY) {
//         nav.classList.add('nav-hidden');
//     } else {
//         nav.classList.remove('nav-hidden');
//     }

//     lastScrollY = currentScrollY;
// });

function WCUAnswer(element) {
    const question = element.closest('.WCUTop')
    const item = element.closest('.WCUItem');
    item.classList.toggle('active');
    question.classList.toggle('color')
}