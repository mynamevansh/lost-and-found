// Generate dynamic shooting stars
const container = document.querySelector('.shooting-stars');

if (container) {
    for (let i = 0; i < 500; i++) {
        const star = document.createElement('div');
        star.classList.add('shooting-star');
        star.style.top = `${Math.random() * 100}vh`;
        star.style.left = `${Math.random() * 100}vw`;
        star.style.animationDelay = `${Math.random() * 3}s`;
        container.appendChild(star);
    }
}

