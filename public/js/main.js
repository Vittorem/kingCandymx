const navbar = document.getElementById('navbar');
if (navbar) {
  const handleScroll = () => {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const prefersReducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  });
});

// Active section indicator in desktop/mobile nav
const navLinks = Array.from(document.querySelectorAll('header nav a[href^="#"]'));
const trackedSections = navLinks
  .map((link) => {
    const id = link.getAttribute('href');
    const el = id ? document.querySelector(id) : null;
    return el ? { id, el } : null;
  })
  .filter(Boolean);

if (trackedSections.length > 0 && 'IntersectionObserver' in window) {
  const uniqueSections = Array.from(
    new Map(trackedSections.map((item) => [item.id, item.el])).entries()
  );

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute('href') === activeId;
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('nav-link-active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('nav-link-active');
      }
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActiveNav(`#${visible[0].target.id}`);
      }
    },
    { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
  );

  uniqueSections.forEach(([, el]) => sectionObserver.observe(el));
}

const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length > 0 && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Mobile compact drawer toggle (single-row header on mobile)
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenuPanel = document.getElementById('mobileMenuPanel');
if (mobileMenuBtn && mobileMenuPanel) {
  const closeMobileMenu = () => {
    mobileMenuPanel.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  };

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = !mobileMenuPanel.classList.contains('hidden');
    if (isOpen) {
      closeMobileMenu();
    } else {
      mobileMenuPanel.classList.remove('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    }
  });

  mobileMenuPanel.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileMenuPanel.classList.contains('hidden')) {
      closeMobileMenu();
      mobileMenuBtn.focus();
    }
  });
}

// Clean up any legacy Service Workers and caches left by previous deployments
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister());
  });
}
if ('caches' in window) {
  caches.keys().then((keys) => {
    keys.forEach((key) => caches.delete(key));
  });
}
