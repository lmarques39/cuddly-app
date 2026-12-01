// Home page behaviour (no frameworks): scroll reveal, gallery paddles, mobile menu.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal on scroll. Content is only hidden when the .js class is present (see theme.js).
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Gallery paddles: scroll by one card.
  var rail = document.querySelector('.rail');
  var paddles = document.querySelectorAll('.paddle');
  if (rail && paddles.length) {
    var update = function () {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      paddles[0].disabled = rail.scrollLeft <= 2;
      paddles[1].disabled = rail.scrollLeft >= max;
    };
    paddles.forEach(function (b) {
      b.addEventListener('click', function () {
        var card = rail.querySelector('figure');
        var gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
        var step = card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
        rail.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Local nav: links always visible on wide screens, a disclosure on narrow ones.
  var menu = document.querySelector('.lnav-menu');
  if (menu) {
    var mq = window.matchMedia('(min-width: 900px)');
    var sync = function () { menu.open = mq.matches; };
    sync();
    mq.addEventListener('change', sync);
    menu.addEventListener('click', function (e) {
      if (e.target.closest('.lnav-links a') && !mq.matches) menu.open = false;
    });
  }
})();
