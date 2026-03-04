const container = document.querySelector('.card-container');
const card = document.getElementById('pokemon-card');
const glare = document.getElementById('glare');
const foil = document.getElementById('foil');
const cardFrontImage = document.getElementById('card-image-front');

let cardImages = [
    "https://images.pokemontcg.io/xy12/106_hires.png",
    "https://images.pokemontcg.io/sm3/115_hires.png",
    "https://images.pokemontcg.io/swsh4/44_hires.png",
    "https://images.pokemontcg.io/cel25c/25_hires.png",
    "https://images.pokemontcg.io/base1/4_hires.png",
    "https://images.pokemontcg.io/sm11/222_hires.png",
    "https://images.pokemontcg.io/swsh3/119_hires.png",
    "https://images.pokemontcg.io/swsh7/215_hires.png",
    "https://images.pokemontcg.io/swsh6/198_hires.png",
    "https://images.pokemontcg.io/swsh8/284_hires.png",
    "https://images.pokemontcg.io/sm10/214_hires.png",
    "https://images.pokemontcg.io/swsh2/192_hires.png",
    "https://images.pokemontcg.io/sv2/248_hires.png",
    "https://images.pokemontcg.io/sv1/244_hires.png",
    "https://images.pokemontcg.io/swsh9/186_hires.png"
];

fetch("https://api.pokemontcg.io/v2/cards?q=rarity:\"Rare Holo VMAX\" OR rarity:\"Rare Ultra\" OR rarity:\"Secret Rare\" OR rarity:\"Illustration Rare\"&pageSize=250")
    .then(res => res.json())
    .then(data => {
        const fetchedImages = data.data
            .map(c => c.images.large)
            .filter(img => img);

        if (fetchedImages.length > 0) {
            cardImages = fetchedImages.sort(() => 0.5 - Math.random());

            cardImages.slice(0, 3).forEach(src => {
                const img = new Image();
                img.src = src;
            });
            cardFrontImage.src = cardImages[0];
        }
    })
    .catch(err => console.log(err));

let currentImageIndex = 0;

let rotX = 0;
let rotY = 0;
let targetRotX = 0;
let targetRotY = 0;

let isAnimatingFlip = false;
let flipProgress = 0;
let animationStartY = 0;
let lastFlipTime = performance.now();

let isHovered = false;
let swappedImage = false;

let mouseX = 0;
let mouseY = 0;

function updateCard(time) {
    if (isAnimatingFlip) {
        flipProgress += 0.015;

        if (flipProgress >= 1) {
            flipProgress = 0;
            isAnimatingFlip = false;
            swappedImage = false;

            rotY = Math.round(rotY / 360) * 360;
            lastFlipTime = time;
        } else {
            let easeInOut = flipProgress < 0.5
                ? 4 * Math.pow(flipProgress, 3)
                : 1 - Math.pow(-2 * flipProgress + 2, 3) / 2;

            rotY = animationStartY + (easeInOut * 360);

            if (flipProgress >= 0.5 && !swappedImage) {
                swappedImage = true;
                currentImageIndex = (currentImageIndex + 1) % cardImages.length;
                cardFrontImage.src = cardImages[currentImageIndex];

                const nextImg = new Image();
                nextImg.src = cardImages[(currentImageIndex + 1) % cardImages.length];
            }

            rotX += (0 - rotX) * 0.1;
        }

        glare.style.opacity = '0';
        foil.style.opacity = '0';

    } else {
        if (isHovered) {
            rotX += (targetRotX - rotX) * 0.1;

            let base = Math.round(rotY / 360) * 360;
            rotY += ((base + targetRotY) - rotY) * 0.1;

            const rect = container.getBoundingClientRect();
            const glareX = (mouseX / rect.width) * 100;
            const glareY = (mouseY / rect.height) * 100;

            glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.7) 0%, transparent 60%)`;
            glare.style.opacity = '1';

            let foilX = 50 + (rotY * 2.5);
            let foilY = 50 - (rotX * 2.5);
            foil.style.backgroundPosition = `${foilX}% ${foilY}%`;
            foil.style.opacity = '1';

            lastFlipTime = time;

        } else {
            rotX += (0 - rotX) * 0.1;
            let base = Math.round(rotY / 360) * 360;
            rotY += (base - rotY) * 0.1;

            glare.style.opacity = '0';
            foil.style.opacity = '0';

            if (time - lastFlipTime > 3000) {
                isAnimatingFlip = true;
                flipProgress = 0;
                swappedImage = false;

                animationStartY = Math.round(rotY / 360) * 360;
            }
        }
    }

    card.style.transform = `rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    requestAnimationFrame(updateCard);
}

container.addEventListener('mousemove', (e) => {
    if (!isHovered) return;
    const rect = container.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    targetRotX = ((mouseY - centerY) / centerY) * -20;
    targetRotY = ((mouseX - centerX) / centerX) * 20;
});

container.addEventListener('mouseenter', () => { isHovered = true; });
container.addEventListener('mouseleave', () => {
    isHovered = false;
    targetRotX = 0;
    targetRotY = 0;
});

cardFrontImage.onerror = () => {
    currentImageIndex = (currentImageIndex + 1) % cardImages.length;
    cardFrontImage.src = cardImages[currentImageIndex];
};

requestAnimationFrame(updateCard);
