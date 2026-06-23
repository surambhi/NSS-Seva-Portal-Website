document.getElementById("year").textContent = new Date().getFullYear();

let heroImages = document.querySelectorAll('.hero-box img');
let currentHero = 0;

function showHeroImage(index) {
  heroImages.forEach((img, i) => {
    img.classList.remove('active');
    if (i === index) img.classList.add('active');
  });
}

setInterval(() => {
  currentHero = (currentHero + 1) % heroImages.length;
  showHeroImage(currentHero);
}, 3000);
