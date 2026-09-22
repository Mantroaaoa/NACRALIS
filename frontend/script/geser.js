(function () {
    const slides = document.querySelectorAll('.jumbotronWrapper .slide');
    const dots = document.querySelectorAll('.jumbotronDots .dot');
    const arrowRight = document.getElementById('arrowRight');
    const arrowLeft = document.getElementById('arrowLeft');

    if (slides.length === 0) return;

    const totalSlides = slides.length;
    let indexSekarang = 0;
    let sedangAnimasi = false;
    const durasiTransisi = 700;

    function aturPosisiInstan(elemen, posisiPersen) {
        elemen.style.transition = 'none';
        elemen.style.transform = `translateX(${posisiPersen}%)`;
        elemen.offsetWidth;
    }

    function jalankanAnimasi(elemen, posisiPersen) {
        elemen.style.transition = `transform ${durasiTransisi}ms cubic-bezier(0.77, 0, 0.175, 1)`;
        elemen.style.transform = `translateX(${posisiPersen}%)`;
    }

    function updateIndikatorDots(indexLama, indexBaru) {
        if (dots[indexLama]) dots[indexLama].classList.remove('active');
        if (dots[indexBaru]) dots[indexBaru].classList.add('active');
    }

    function pindahSlide(targetIndex, arah) {
        if (sedangAnimasi || targetIndex === indexSekarang) return;
        sedangAnimasi = true;

        const slideLama = slides[indexSekarang];
        const slideBaru = slides[targetIndex];

        const posisiAwalBaru = (arah === 'next') ? 100 : -100;
        const posisiAkhirLama = (arah === 'next') ? -100 : 100;

        aturPosisiInstan(slideBaru, posisiAwalBaru);

        requestAnimationFrame(() => {
            jalankanAnimasi(slideBaru, 0);
            jalankanAnimasi(slideLama, posisiAkhirLama);

            slideBaru.classList.add('active');
            slideLama.classList.remove('active');
            updateIndikatorDots(indexSekarang, targetIndex);

            indexSekarang = targetIndex;

            setTimeout(() => {
                slides.forEach((slide, i) => {
                    if (i !== indexSekarang) {
                        aturPosisiInstan(slide, 100);
                        slide.classList.remove('active');
                    }
                });
                sedangAnimasi = false;
            }, durasiTransisi + 50);
        });
    }

    arrowRight.addEventListener('click', () => {
        const indexBerikutnya = (indexSekarang + 1) % totalSlides;
        pindahSlide(indexBerikutnya, 'next');
    });

    arrowLeft.addEventListener('click', () => {
        const indexSebelumnya = (indexSekarang - 1 + totalSlides) % totalSlides;
        pindahSlide(indexSebelumnya, 'prev');
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            const arah = (index > indexSekarang) ? 'next' : 'prev';
            pindahSlide(index, arah);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            const indexBerikutnya = (indexSekarang + 1) % totalSlides;
            pindahSlide(indexBerikutnya, 'next');
        } else if (e.key === 'ArrowLeft') {
            const indexSebelumnya = (indexSekarang - 1 + totalSlides) % totalSlides;
            pindahSlide(indexSebelumnya, 'prev');
        }
    });

})();

const marqueeContent = document.querySelector('.marqueeContent');
let lastScroll = window.scrollY;
let currentX = 0;

const baseSpeed = 1.5; 
let direction = -1; 
window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > lastScroll) {
        direction = -1;
    } else if (currentScrollY < lastScroll) {
        direction = 1;
    }

    lastScroll = currentScrollY;
});

function animateMarquee() {
    const halfWidth = marqueeContent.scrollWidth / 2;

    currentX += baseSpeed * direction;

    if (currentX <= -halfWidth) {
        currentX += halfWidth;
    } else if (currentX >= 0) {
        currentX -= halfWidth;
    }

    marqueeContent.style.transform = `translateX(${currentX}px)`;

    requestAnimationFrame(animateMarquee);
}

animateMarquee();