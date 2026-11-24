const marqueeContent = document.querySelector('.marqueeContent');
if (marqueeContent) {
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
}