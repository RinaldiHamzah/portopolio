/**
 * Initialize core portfolio UI interactions (year, scroll reveals, nav, modal, carousel).
 */
export function initUI() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  initRevealObserver();
  initExperienceNav();
  initSmoothScroll();
  initImageModal();
  initProjectCarousels();
}

function initRevealObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, 100);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

function initExperienceNav() {
  const navItems = Array.from(document.querySelectorAll('.exp-nav-item'));
  if (!navItems.length) return;

  const setActive = (activeItem) => {
    navItems.forEach((el) => el.classList.toggle('active', el === activeItem));
  };

  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      setActive(item);
      const targetSelector = item.dataset.target;
      if (!targetSelector) return;
      const target = document.querySelector(targetSelector);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  const entryMap = navItems
    .map((item) => ({
      item,
      target: item.dataset.target ? document.querySelector(item.dataset.target) : null,
    }))
    .filter((pair) => pair.target);

  if (!entryMap.length) return;

  const expObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const match = entryMap.find((pair) => pair.target === entry.target);
        if (match) setActive(match.item);
      });
    },
    { threshold: 0.45 }
  );

  entryMap.forEach((pair) => expObserver.observe(pair.target));
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      const openMobileNav = this.closest('.mobile-nav');
      if (openMobileNav) openMobileNav.removeAttribute('open');
    });
  });
}

function initImageModal() {
  const imageModal = document.getElementById('imageModal');
  const imageModalImage = document.getElementById('imageModalImage');
  const imageModalCaption = document.getElementById('imageModalCaption');
  const imageModalClose = document.getElementById('imageModalClose');
  if (!imageModal || !imageModalImage || !imageModalCaption || !imageModalClose) return;

  let lastImageTrigger = null;

  function closeImageModal() {
    imageModal.hidden = true;
    if (lastImageTrigger) lastImageTrigger.focus();
  }

  document.querySelectorAll('.project-shot').forEach((shot) => {
    shot.addEventListener('click', () => {
      lastImageTrigger = shot;
      imageModalImage.src = shot.dataset.image;
      imageModalImage.alt = shot.dataset.caption;
      imageModalCaption.textContent = shot.dataset.caption;
      imageModal.hidden = false;
      imageModalClose.focus();
    });
  });

  imageModalClose.addEventListener('click', closeImageModal);
  imageModal.addEventListener('click', (event) => {
    if (event.target === imageModal) closeImageModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !imageModal.hidden) closeImageModal();
  });
}

function initProjectCarousels() {
  document.querySelectorAll('.project-carousel').forEach((carousel) => {
    let pointerStartX = 0;
    let initialScrollLeft = 0;
    let dragged = false;

    carousel.addEventListener('pointerdown', (event) => {
      pointerStartX = event.clientX;
      initialScrollLeft = carousel.scrollLeft;
      dragged = false;
      carousel.setPointerCapture(event.pointerId);
      carousel.classList.add('dragging');
    });

    carousel.addEventListener('pointermove', (event) => {
      if (!carousel.hasPointerCapture(event.pointerId)) return;
      const distance = event.clientX - pointerStartX;
      if (Math.abs(distance) > 5) dragged = true;
      carousel.scrollLeft = initialScrollLeft - distance;
    });

    carousel.addEventListener('pointerup', (event) => {
      if (carousel.hasPointerCapture(event.pointerId)) {
        carousel.releasePointerCapture(event.pointerId);
      }
      carousel.classList.remove('dragging');
      window.setTimeout(() => {
        dragged = false;
      }, 0);
    });

    carousel.addEventListener('pointercancel', () => carousel.classList.remove('dragging'));
    carousel.addEventListener(
      'click',
      (event) => {
        if (dragged) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true
    );
  });
}
