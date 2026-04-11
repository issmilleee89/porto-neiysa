/**
 * Carousel Controller - Image carousel functionality
 */

(function () {
  'use strict';

  const track = document.getElementById('carouselTrack');
  const slides = document.querySelectorAll('.carousel-slide');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const indicators = document.querySelectorAll('.carousel-indicator');
  const currentSlideEl = document.getElementById('currentSlide');
  const totalSlidesEl = document.getElementById('totalSlides');

  let currentIndex = 0;
  let autoplayTimer = null;

  if (!track || slides.length === 0) return;

  const totalSlides = slides.length;
  if (totalSlidesEl) {
    totalSlidesEl.textContent = totalSlides;
  }

  function goToSlide(index) {
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;

    slides[currentIndex].classList.remove('active');
    indicators[currentIndex].classList.remove('active');

    currentIndex = index;

    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    slides[currentIndex].classList.add('active');
    indicators[currentIndex].classList.add('active');

    if (currentSlideEl) {
      currentSlideEl.textContent = currentIndex + 1;
    }

    resetAutoplay();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startAutoplay() {
    autoplayTimer = setInterval(nextSlide, 5000);
  }

  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  // Event listeners
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);

  indicators.forEach((indicator) => {
    indicator.addEventListener('click', () => {
      const index = parseInt(indicator.getAttribute('data-index'));
      goToSlide(index);
    });
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!track.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  });

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });

  // Start autoplay
  startAutoplay();

  // Pause on hover
  const carouselEl = document.querySelector('.carousel');
  if (carouselEl) {
    carouselEl.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    carouselEl.addEventListener('mouseleave', startAutoplay);
  }

})();
