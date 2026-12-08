document.documentElement.classList.add('js');

/* Mobile Menu & Dropdown Navigation */
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');
const dropdownTriggers = Array.from(document.querySelectorAll('.nav-trigger'));
const siteHeader = document.querySelector('.site-header');

if (siteHeader) {
  let isScrolled = false;
  const updateScrolledState = () => {
    const y = window.scrollY;
    if (!isScrolled && y > 32) {
      isScrolled = true;
      siteHeader.classList.add('is-scrolled');
    } else if (isScrolled && y < 12) {
      isScrolled = false;
      siteHeader.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', updateScrolledState, { passive: true });
  updateScrolledState();
}

const desktopNavMq = window.matchMedia('(min-width: 62rem)');
let hoverCloseTimer = null;

function setMenu(open) {
  if (!toggle || !navigation) return;
  toggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}

function closeAllDropdowns(exceptItem = null) {
  dropdownTriggers.forEach((btn) => {
    const item = btn.closest('.nav-item');
    if (item && item !== exceptItem) {
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (document.activeElement === btn) {
        btn.blur();
      }
    }
  });
}

if (toggle && navigation) {
  toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  desktopNavMq.addEventListener('change', () => {
    setMenu(false);
    closeAllDropdowns();
  });
}

dropdownTriggers.forEach((btn) => {
  const item = btn.closest('.nav-item');

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearTimeout(hoverCloseTimer);
    const willOpen = !item.classList.contains('is-open');
    closeAllDropdowns(willOpen ? item : null);
    item.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
    if (!willOpen) btn.blur();
  });

  if (item) {
    item.addEventListener('mouseenter', () => {
      if (!desktopNavMq.matches) return;
      clearTimeout(hoverCloseTimer);
      closeAllDropdowns(item);
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    });

    item.addEventListener('mouseleave', () => {
      if (!desktopNavMq.matches) return;
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = setTimeout(() => {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        if (document.activeElement === btn) btn.blur();
      }, 150);
    });
  }
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('#main-nav')) closeAllDropdowns();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    clearTimeout(hoverCloseTimer);
    closeAllDropdowns();
    if (toggle && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  }
});

/* Subtle CVPR Scroll Reveal */
const revealEls = Array.from(document.querySelectorAll('.reveal'));
if (revealEls.length) {
  const showEl = (el) => el.classList.add('is-visible');
  const isVisibleInView = (el) => {
    const r = el.getBoundingClientRect();
    return r.top <= window.innerHeight && r.bottom >= 0;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || isVisibleInView(entry.target)) {
            showEl(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px' }
    );
    revealEls.forEach((el) => {
      if (isVisibleInView(el)) {
        showEl(el);
      } else {
        io.observe(el);
      }
    });
  } else {
    revealEls.forEach(showEl);
  }
}

/* Hero Vista Switcher + Ideal 5.2s Auto-Iteration */
const heroFrame = document.querySelector('.cvpr-hero-frame');
const vistaButtons = Array.from(document.querySelectorAll('.vista-tab'));
const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
const captionEl = document.querySelector('#hero-caption');
const indexEl = document.querySelector('#hero-index');
const progressBar = document.querySelector('.hero-progress-bar');
const heroPrev = document.querySelector('#hero-prev');
const heroNext = document.querySelector('#hero-next');

if (vistaButtons.length && heroSlides.length) {
  const SLIDE_DURATION = 3500;
  let currentVista = 0;
  let slideTimer = null;

  function restartProgress() {
    if (!progressBar) return;
    progressBar.classList.remove('is-running');
    void progressBar.offsetWidth;
    progressBar.classList.add('is-running');
  }

  function showVista(index) {
    currentVista = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;
    const key = String(currentVista);

    if (indexEl) {
      indexEl.textContent = `${String(currentVista + 1).padStart(2, '0')} / ${String(heroSlides.length).padStart(2, '0')}`;
    }

    vistaButtons.forEach((b) => {
      const active = b.dataset.vista === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
      if (active && captionEl && b.dataset.caption) {
        captionEl.textContent = b.dataset.caption;
      }
    });

    heroSlides.forEach((slide) => {
      slide.classList.toggle('is-active', slide.dataset.vista === key);
    });

    restartProgress();
  }

  function scheduleNext() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => {
      if (!document.hidden) showVista(currentVista + 1);
    }, SLIDE_DURATION);
  }

  vistaButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      showVista(Number(btn.dataset.vista));
      scheduleNext();
    });
  });

  if (heroPrev) {
    heroPrev.addEventListener('click', () => {
      showVista(currentVista - 1);
      scheduleNext();
    });
  }

  if (heroNext) {
    heroNext.addEventListener('click', () => {
      showVista(currentVista + 1);
      scheduleNext();
    });
  }

  showVista(currentVista);
  scheduleNext();
}

/* Region & Committee Filters */
const filterGroups = Array.from(document.querySelectorAll('[data-filter-group]'));
filterGroups.forEach((group) => {
  const buttons = Array.from(group.querySelectorAll('.filter-btn'));
  const targetSelector = group.dataset.filterGroup;
  const items = Array.from(document.querySelectorAll(targetSelector));
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.filter;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      items.forEach((item) => {
        const cats = (item.dataset.region || item.dataset.group || '').split(' ');
        const show = val === 'all' || cats.includes(val);
        item.classList.toggle('is-hidden', !show);
        if (show && item.classList.contains('reveal')) {
          item.classList.add('is-visible');
        }
      });
    });
  });
});

/* Clean Uncropped Lightbox */
const lightbox = document.querySelector('#jk-lightbox');
const shots = Array.from(document.querySelectorAll('.shot'));
if (lightbox && shots.length) {
  const lbImg = lightbox.querySelector('.lightbox-img');
  const lbTitle = lightbox.querySelector('#lb-title');
  const lbDesc = lightbox.querySelector('#lb-desc');
  const lbCoord = lightbox.querySelector('#lb-coord');
  const btnClose = lightbox.querySelector('.lightbox-close');
  const btnPrev = lightbox.querySelector('.lightbox-prev');
  const btnNext = lightbox.querySelector('.lightbox-next');

  let activeIndex = 0;
  let lastTrigger = null;

  const visibleShots = () => shots.filter((s) => !s.classList.contains('is-hidden'));

  function renderShot(shot) {
    const img = shot.querySelector('img');
    const title = shot.querySelector('figcaption strong');
    const desc = shot.querySelector('figcaption span');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = title ? title.textContent : '';
    lbDesc.textContent = desc ? desc.textContent : '';
    lbCoord.textContent = shot.dataset.coord || '';
  }

  function openLightbox(shot) {
    const list = visibleShots();
    activeIndex = Math.max(0, list.indexOf(shot));
    lastTrigger = shot;
    renderShot(list[activeIndex]);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
    if (lastTrigger) lastTrigger.focus();
  }

  function stepLightbox(delta) {
    const list = visibleShots();
    if (!list.length) return;
    activeIndex = (activeIndex + delta + list.length) % list.length;
    renderShot(list[activeIndex]);
  }

  shots.forEach((shot) => {
    shot.setAttribute('tabindex', '0');
    shot.setAttribute('role', 'button');
    shot.addEventListener('click', () => openLightbox(shot));
    shot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(shot);
      }
    });
  });

  btnClose.addEventListener('click', closeLightbox);
  btnPrev.addEventListener('click', () => stepLightbox(-1));
  btnNext.addEventListener('click', () => stepLightbox(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}
