/**
 * LUMIÈRE — Developers Page animations
 */
(function () {
  'use strict';

  function initProgressAnimations() {
    const targets = document.querySelectorAll('.dev-card, .dev-area-item, .dev-donut-wrap');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', initProgressAnimations);
})();
