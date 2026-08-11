/* ============================================================
   OptiLux — Main JavaScript
   main.js — Core: Theme, Nav, Scroll, Cursor, Reveal, Toast
   ============================================================ */

'use strict';

// ─── Preloader ───────────────────────────────────────────────
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('hidden'), 1600);
  }
});

// ─── Theme Manager ────────────────────────────────────────────
const ThemeManager = (() => {
  const root = document.documentElement;
  const STORAGE_KEY = 'optilux-theme';
  let current = localStorage.getItem(STORAGE_KEY) || 'light';

  const apply = (theme) => {
    root.setAttribute('data-theme', theme);
    current = theme;
    localStorage.setItem(STORAGE_KEY, theme);
    updateToggles();
  };

  const toggle = () => apply(current === 'light' ? 'dark' : 'light');

  const updateToggles = () => {
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const sunIcon = btn.querySelector('.icon-sun');
      const moonIcon = btn.querySelector('.icon-moon');
      if (sunIcon) sunIcon.style.display = current === 'dark' ? 'inline-flex' : 'none';
      if (moonIcon) moonIcon.style.display = current === 'light' ? 'inline-flex' : 'none';
      btn.setAttribute('title', current === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode');
    });
  };

  const init = () => {
    apply(current);
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  };

  return { init, toggle, current: () => current };
})();

// ─── RTL Manager ─────────────────────────────────────────────
const RTLManager = (() => {
  const STORAGE_KEY = 'optilux-rtl';
  let isRTL = localStorage.getItem(STORAGE_KEY) === 'true';

  const apply = () => {
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    localStorage.setItem(STORAGE_KEY, isRTL);
    document.querySelectorAll('[data-rtl-toggle]').forEach(btn => {
      btn.title = isRTL ? 'Switch to LTR' : 'Switch to RTL';
      btn.textContent = isRTL ? 'LTR' : 'RTL';
    });
  };

  const toggle = () => {
    isRTL = !isRTL;
    apply();
  };

  const init = () => {
    apply();
    document.querySelectorAll('[data-rtl-toggle]').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  };

  return { init };
})();

// ─── Navbar ───────────────────────────────────────────────────
const Navbar = (() => {
  const init = () => {
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (!navbar) return;

    // Scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const currentScroll = window.scrollY;
      if (currentScroll > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
      lastScroll = currentScroll;
    }, { passive: true });

    // Hamburger toggle
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      // Close on outside click
      document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
          document.body.style.overflow = '';
        }
      });
    }

    // Active link
    const path = window.location.pathname.replace(/\\/g, '/');
    let currentPage = path.split('/').pop();
    const knownPages = ['about.html', 'services.html', 'gallery.html', 'blog.html', 'contact.html', 'login.html', 'signup.html', 'home2.html', 'blog-details.html'];
    const isKnownPage = knownPages.some(page => currentPage.endsWith(page));
    if (!isKnownPage) {
      currentPage = 'index.html';
    }

    let hasActive = false;
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      const hrefPage = href.split('/').pop();
      const isBlogDetails = (currentPage === 'blog-details.html' && hrefPage === 'blog.html');
      if (hrefPage === currentPage || isBlogDetails) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
        if (hrefPage !== 'index.html') {
          hasActive = true;
        }
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    // Fallback: If no other navigation link is active, force-highlight the Home link
    if (!hasActive || currentPage === 'index.html') {
      document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href) {
          const hrefPage = href.split('/').pop();
          if (hrefPage === 'index.html') {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
          } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
          }
        }
      });
    }
  };

  return { init };
})();

// ─── Profile Dropdown ──────────────────────────────
const ProfileDropdown = (() => {
  const init = () => {
    const profileBtn = document.getElementById('profile-btn');
    const dropdown = document.getElementById('profile-dropdown');
    if (!profileBtn || !dropdown) return;

    const toggle = (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle('open');
      profileBtn.setAttribute('aria-expanded', isOpen);
      dropdown.setAttribute('aria-hidden', !isOpen);
    };

    const close = () => {
      dropdown.classList.remove('open');
      profileBtn.setAttribute('aria-expanded', 'false');
      dropdown.setAttribute('aria-hidden', 'true');
    };

    profileBtn.addEventListener('click', toggle);

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!profileBtn.contains(e.target) && !dropdown.contains(e.target)) {
        close();
      }
    });

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        close();
      }
    });

    // Keyboard accessibility for links
    const links = dropdown.querySelectorAll('a');
    if (links.length > 0) {
      links[links.length - 1].addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && !e.shiftKey) {
          close();
        }
      });
      links[0].addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && e.shiftKey) {
          close();
        }
      });
    }
  };

  return { init };
})();

// ─── Hero Slider ──────────────────────────────────
const HeroSlider = (() => {
  const init = (el) => {
    if (!el) return;
    const slides = el.querySelectorAll('.slide');
    const dots = el.querySelectorAll('.slider-dot');
    const prevBtn = el.querySelector('.slider-prev');
    const nextBtn = el.querySelector('.slider-next');
    if (!slides.length) return;

    let current = 0;
    let timer = null;
    let isTransitioning = false;
    let touchStartX = 0;

    const goTo = (idx) => {
      if (isTransitioning || idx === current) return;
      isTransitioning = true;
      slides[current].classList.remove('active');
      dots[current]?.classList.remove('active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current]?.classList.add('active');
      setTimeout(() => { isTransitioning = false; }, 900);
    };

    const next = () => goTo(current + 1);
    const prev = () => goTo(current - 1);

    const startAuto = () => { timer = setInterval(next, 5500); };
    const stopAuto = () => clearInterval(timer);

    dots.forEach((dot, i) => dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); }));
    nextBtn?.addEventListener('click', () => { stopAuto(); next(); startAuto(); });
    prevBtn?.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });

    // Keyboard
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { stopAuto(); next(); startAuto(); }
      if (e.key === 'ArrowLeft') { stopAuto(); prev(); startAuto(); }
    });

    // Touch / Swipe
    el.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { stopAuto(); diff > 0 ? next() : prev(); startAuto(); }
    }, { passive: true });

    // Pause on hover
    el.addEventListener('mouseenter', stopAuto);
    el.addEventListener('mouseleave', startAuto);

    // Init
    slides[0]?.classList.add('active');
    dots[0]?.classList.add('active');
    startAuto();
  };

  return { init };
})();

// ─── Scroll Reveal ────────────────────────────────────────────
const ScrollReveal = (() => {
  const init = () => {
    const items = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur');
    if (!items.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    items.forEach(item => observer.observe(item));
  };

  return { init };
})();

// ─── Counter Animation ────────────────────────────────────────
const CounterAnimation = (() => {
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target || el.textContent, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const init = () => {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  };

  return { init };
})();

// ─── FAQ Accordion ────────────────────────────────────────────
const FAQ = (() => {
  const init = () => {
    document.querySelectorAll('.faq-question').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });
  };

  return { init };
})();

// ─── Tab System ───────────────────────────────────────────────
const Tabs = (() => {
  const init = () => {
    document.querySelectorAll('.tab-nav').forEach(nav => {
      const buttons = nav.querySelectorAll('.tab-btn');
      const container = nav.closest('[data-tabs]') || nav.nextElementSibling?.parentElement;

      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          buttons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const panel = container?.querySelector(`[data-tab-content="${target}"]`) ||
                        document.getElementById(target);
          if (panel) {
            const allPanels = panel.parentElement.querySelectorAll('.tab-content');
            allPanels.forEach(p => p.classList.remove('active'));
            panel.classList.add('active');
          }
        });
      });
    });
  };

  return { init };
})();

// ─── Filter Gallery ───────────────────────────────────────────
const FilterGallery = (() => {
  const init = () => {
    document.querySelectorAll('.filter-nav').forEach(nav => {
      const btns = nav.querySelectorAll('.filter-btn');
      const container = nav.nextElementSibling;
      if (!container) return;

      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          btns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;
          container.querySelectorAll('[data-category]').forEach(item => {
            const show = filter === 'all' || item.dataset.category === filter;
            item.style.display = show ? '' : 'none';
            item.style.opacity = show ? '1' : '0';
          });
        });
      });
    });
  };

  return { init };
})();

// ─── Lightbox ─────────────────────────────────────────────────
const Lightbox = (() => {
  let overlay, imgEl;

  const open = (src, alt = '') => {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'lightbox-overlay';
      overlay.innerHTML = `
        <div class="lightbox-inner">
          <button class="lightbox-close" title="Close">✕</button>
          <img src="" alt="" />
        </div>`;
      document.body.appendChild(overlay);
      overlay.querySelector('.lightbox-close').addEventListener('click', close);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
      imgEl = overlay.querySelector('img');
    }
    imgEl.src = src;
    imgEl.alt = alt;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  };

  const init = () => {
    document.querySelectorAll('[data-lightbox]').forEach(el => {
      el.addEventListener('click', () => {
        const src = el.dataset.lightbox || el.querySelector('img')?.src;
        const alt = el.dataset.alt || '';
        if (src) open(src, alt);
      });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  };

  return { init, open, close };
})();

// ─── Custom Cursor ────────────────────────────────────────────
const CustomCursor = (() => {
  const init = () => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    }, { passive: true });

    const updateRing = () => {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(updateRing);
    };
    updateRing();

    document.querySelectorAll('a, button, .card, .product-card, [data-lightbox]').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });

    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
  };

  return { init };
})();

// ─── Back to Top ──────────────────────────────────────────────
const BackToTop = (() => {
  const init = () => {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  return { init };
})();

// ─── Reading Progress ─────────────────────────────────────────
const ReadingProgress = (() => {
  const init = () => {
    const bar = document.getElementById('page-progress');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (docH > 0 ? (window.scrollY / docH) * 100 : 0) + '%';
    }, { passive: true });
  };

  return { init };
})();

// ─── Toast Notifications ──────────────────────────────────────
const Toast = (() => {
  let container;

  // Initialize escape key listener once
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeToasts = document.querySelectorAll('.toast');
      if (activeToasts.length > 0) {
        remove(activeToasts[activeToasts.length - 1]);
      }
    }
  });

  const show = (msg, type = 'info', duration = 4000) => {
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('role', 'status');
      document.body.appendChild(container);
    }

    // Modern premium SVG icons
    const svgs = {
      success: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-top:1px"><polyline points="20 6 9 17 4 12"/></svg>`,
      error: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-top:1px"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
      warning: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-top:1px"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `
      <span class="toast-icon">${svgs[type] || svgs.info}</span>
      <span class="toast-msg">${msg}</span>
      <button class="toast-close" aria-label="Close notification" type="button">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>`;
      
    container.appendChild(toast);
    
    // Accessibility keyboard triggers on the close button
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => remove(toast));

    const timeoutId = setTimeout(() => remove(toast), duration);
    toast.dataset.timeoutId = timeoutId;
  };

  const remove = (toast) => {
    if (toast.dataset.timeoutId) {
      clearTimeout(parseInt(toast.dataset.timeoutId, 10));
    }
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(16px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  };

  return { show };
})();

// ─── Password Toggle ──────────────────────────────────────────
const PasswordToggle = (() => {
  const init = () => {
    document.querySelectorAll('.input-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = btn.previousElementSibling;
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.textContent = isHidden ? 'ðŸ™ˆ' : 'ðŸ‘';
      });
    });
  };

  return { init };
})();

// ─── Password Strength ────────────────────────────────────────
const PasswordStrength = (() => {
  const check = (pw) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const levels = ['', 'active-weak', 'active-fair', 'active-good', 'active-strong'];
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  const init = () => {
    document.querySelectorAll('[data-strength-input]').forEach(input => {
      const bars = input.closest('.form-group')?.querySelectorAll('.strength-bar') || [];
      const label = input.closest('.form-group')?.querySelector('.strength-label');
      input.addEventListener('input', () => {
        const score = input.value ? check(input.value) : 0;
        bars.forEach((bar, i) => {
          bar.className = 'strength-bar';
          if (i < score) bar.classList.add(levels[score]);
        });
        if (label) label.textContent = input.value ? (labels[score] || '') : '';
      });
    });
  };

  return { init };
})();

// ─── Form Validation ──────────────────────────────────────────
const FormValidator = (() => {
  const rules = {
    required: (val) => val.trim() !== '' || 'This field is required',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email',
    minLength: (len) => (val) => val.length >= len || `Minimum ${len} characters`,
    phone: (val) => /^[\d\s\+\-\(\)]{7,15}$/.test(val) || 'Enter a valid phone number',
  };

  const validate = (form) => {
    let valid = true;
    form.querySelectorAll('[data-validate]').forEach(input => {
      const ruleNames = input.dataset.validate.split(',');
      let error = '';
      for (const rName of ruleNames) {
        const [name, arg] = rName.trim().split(':');
        const rule = arg ? rules[name]?.(parseInt(arg)) : rules[name];
        const result = rule?.(input.value);
        if (result !== true && result !== undefined) { error = result; break; }
      }
      const errEl = input.parentElement.querySelector('.form-error') ||
                    input.nextElementSibling?.classList.contains('form-error') ? input.nextElementSibling : null;
      if (error) {
        input.classList.add('error');
        if (errEl) { errEl.textContent = error; errEl.style.display = 'block'; }
        valid = false;
      } else {
        input.classList.remove('error');
        if (errEl) errEl.style.display = 'none';
      }
    });
    return valid;
  };

  const init = () => {
    document.querySelectorAll('form[data-form]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (validate(form)) {
          const type = form.dataset.form;
          if (type === 'contact') Toast.show('Message sent! We\'ll respond within 24 hours. ðŸ‘“', 'success');
          if (type === 'booking') Toast.show('Appointment booked! Check your email for confirmation.', 'success');
          if (type === 'newsletter') Toast.show('Subscribed! Welcome to OptiLux updates.', 'success');
          if (type === 'login') Toast.show('Welcome back to OptiLux!', 'success');
          if (type === 'signup') Toast.show('Account created! Welcome to OptiLux.', 'success');
          form.reset();
        }
      });
    });
  };

  return { init };
})();

// ─── Countdown Timer ──────────────────────────────────────────
const Countdown = (() => {
  const init = () => {
    const el = document.getElementById('countdown');
    if (!el) return;
    const target = new Date(el.dataset.target || '2026-09-01T00:00:00');

    const update = () => {
      const diff = target - new Date();
      if (diff <= 0) { el.innerHTML = '<p class="text-sapphire font-bold">We are LIVE! ðŸŽ‰</p>'; return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.querySelector('[data-days]').textContent = String(d).padStart(2, '0');
      el.querySelector('[data-hours]').textContent = String(h).padStart(2, '0');
      el.querySelector('[data-mins]').textContent = String(m).padStart(2, '0');
      el.querySelector('[data-secs]').textContent = String(s).padStart(2, '0');
    };

    update();
    setInterval(update, 1000);
  };

  return { init };
})();

// ─── Testimonial Carousel ─────────────────────────────────────
const TestimonialCarousel = (() => {
  const init = () => {
    document.querySelectorAll('[data-carousel]').forEach(carousel => {
      const track = carousel.querySelector('[data-carousel-track]');
      const slides = track?.children;
      if (!slides || slides.length === 0) return;

      const prev = carousel.querySelector('[data-carousel-prev]');
      const next = carousel.querySelector('[data-carousel-next]');
      let idx = 0;
      const total = slides.length;

      const getVisible = () => {
        const w = carousel.offsetWidth;
        if (w < 640) return 1;
        if (w < 1024) return 2;
        return 3;
      };

      const update = () => {
        const visible = getVisible();
        const maxIdx = Math.max(0, total - visible);
        idx = Math.min(idx, maxIdx);
        const slideW = 100 / visible;
        Array.from(slides).forEach((s, i) => {
          s.style.minWidth = slideW + '%';
        });
        track.style.transform = `translateX(-${idx * (100 / visible)}%)`;
        track.style.transition = 'transform 0.55s cubic-bezier(0.4,0,0.2,1)';
        if (prev) prev.disabled = idx === 0;
        if (next) next.disabled = idx >= maxIdx;
      };

      prev?.addEventListener('click', () => { if (idx > 0) { idx--; update(); } });
      next?.addEventListener('click', () => {
        const visible = getVisible();
        if (idx < total - visible) { idx++; update(); }
      });

      window.addEventListener('resize', update);
      update();
    });
  };

  return { init };
})();

// ─── Smooth Anchor Scroll ─────────────────────────────────────
const SmoothScroll = (() => {
  const init = () => {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          const offset = parseInt(getComputedStyle(document.documentElement)
            .getPropertyValue('--nav-height') || '80', 10);
          window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
        }
      });
    });
  };

  return { init };
})();

// ─── Sticky Section Highlight ─────────────────────────────────
const SectionHighlight = (() => {
  const init = () => {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(s => observer.observe(s));
  };

  return { init };
})();

// ─── Booking Date Picker ──────────────────────────────────────
const Booking = (() => {
  const init = () => {
    const bookingForm = document.querySelector('form[data-form="booking"]');
    if (!bookingForm) return;

    const nameInput = bookingForm.querySelector('#bk-name');
    const phoneInput = bookingForm.querySelector('#bk-phone');
    const dateInput = bookingForm.querySelector('#booking-date');
    const hiddenTimeInput = bookingForm.querySelector('#selected-time');
    const timeSlots = bookingForm.querySelectorAll('.time-slot');

    // Phone input restriction: allow only digits and '+'
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^\d+]/g, '');
      });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (dateInput) {
      dateInput.setAttribute('min', todayStr);
    }

    timeSlots.forEach(slot => {
      slot.addEventListener('click', () => {
        timeSlots.forEach(s => {
          s.classList.remove('selected');
          s.style.background = 'rgba(255,255,255,0.08)';
          s.style.color = 'rgba(255,255,255,0.7)';
          s.style.borderColor = 'rgba(255,255,255,0.15)';
        });
        slot.classList.add('selected');
        slot.style.background = 'var(--sapphire)';
        slot.style.color = '#ffffff';
        slot.style.borderColor = 'var(--sapphire)';
        if (hiddenTimeInput) hiddenTimeInput.value = slot.textContent.trim();
      });
    });

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();

      // 1. Validate Name
      const nameVal = nameInput ? nameInput.value.trim().replace(/\s+/g, ' ') : '';
      if (nameInput) nameInput.value = nameVal;
      if (!nameVal || nameVal.length < 3) {
        if (nameInput) nameInput.classList.add('error');
        Toast.show('Please enter your full name.', 'error');
        return;
      } else {
        if (nameInput) nameInput.classList.remove('error');
      }

      // 2. Validate Phone
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const isDigitsOnly = /^\+?\d+$/.test(phoneVal);
      const isValidPhone = isDigitsOnly && phoneVal.replace('+', '').length >= 10 && phoneVal.replace('+', '').length <= 15;
      if (!phoneVal || !isValidPhone) {
        if (phoneInput) phoneInput.classList.add('error');
        Toast.show('Please enter a valid phone number.', 'error');
        return;
      } else {
        if (phoneInput) phoneInput.classList.remove('error');
      }

      // 3. Validate Date
      if (!dateInput || !dateInput.value || dateInput.value < todayStr) {
        if (dateInput) dateInput.classList.add('error');
        Toast.show('Please select an appointment date.', 'error');
        return;
      } else {
        if (dateInput) dateInput.classList.remove('error');
      }

      // 4. Validate Time Slot
      const selectedTime = hiddenTimeInput ? hiddenTimeInput.value.trim() : '';
      if (!selectedTime) {
        Toast.show('Please choose a preferred time slot.', 'warning');
        return;
      }

      // Successful Booking Flow with loading state & disabled state
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Processing...</span>';

      Toast.show('Booking is being processed...', 'info');

      setTimeout(() => {
        // Display premium success toast
        Toast.show('✓ Appointment booked successfully!<br>Our team will contact you shortly.', 'success');

        // Reset form
        bookingForm.reset();
        if (hiddenTimeInput) hiddenTimeInput.value = '';
        timeSlots.forEach(s => {
          s.classList.remove('selected');
          s.style.background = 'rgba(255,255,255,0.08)';
          s.style.color = 'rgba(255,255,255,0.7)';
          s.style.borderColor = 'rgba(255,255,255,0.15)';
        });

        // Restore button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }, 1500);
    });
  };

  return { init };
})();

// ─── Bespoke Eyewear Collections: Wishlist & Quick View ───────
const BespokeCollections = (() => {
  const STORAGE_KEY = 'optilux-wishlist';

  // Core Product Data
  const products = {
    'aviator-pro-titanium': {
      name: 'Aviator Pro Titanium',
      category: 'Titanium Frames',
      image: 'assets/images/prod_aviator.png',
      rating: '★★★★★',
      ratingCount: '128',
      priceCurrent: '₹8,999',
      priceOriginal: '₹12,000',
      badge: 'New',
      badgeClass: 'new',
      description: 'Handcrafted from pure Japanese aerospace-grade titanium. The ultra-lightweight Aviator Pro offers extreme comfort, iconic double-bridge styling, and supreme corrosion resistance.',
      specs: {
        'Lens Type': 'Single Vision / Progressive',
        'Frame Material': 'Beta-Titanium',
        'Stock Status': 'In Stock',
        'Frame Type': 'Full Rim'
      },
      colors: ['#2A9D8F', '#E5E5E5', '#333333'] // Sapphire Teal, Silver, Gunmetal
    },
    'uv400-elite-polarized': {
      name: 'UV400 Elite Polarized',
      category: 'Polarized Sunglasses',
      image: 'assets/images/prod_sunglasses.png',
      rating: '★★★★★',
      ratingCount: '94',
      priceCurrent: '₹6,499',
      priceOriginal: '₹9,500',
      badge: 'Hot',
      badgeClass: 'hot',
      description: 'Engineered with triple-layer polarized lenses to eliminate 99.9% of glare. Featuring a handcrafted cellulose acetate frame and complete UV400 block, perfect for maritime or driving conditions.',
      specs: {
        'Lens Type': 'Polarized UV400',
        'Frame Material': 'Bio-Acetate',
        'Stock Status': 'In Stock',
        'Frame Type': 'Full Rim'
      },
      colors: ['#1C1C1C', '#8B5A2B', '#708090'] // Black, Tortoise, Slate Grey
    },
    'executive-half-rim-2-5': {
      name: 'Executive Half-Rim +2.5',
      category: 'Reading Lenses',
      image: 'assets/images/prod_reading.png',
      rating: '★★★★☆',
      ratingCount: '67',
      priceCurrent: '₹2,299',
      priceOriginal: '₹3,500',
      badge: 'Sale',
      badgeClass: 'sale',
      description: 'Designed for intensive desktop work and reading comfort. The half-rim design provides an unobstructed lower field of view, fitted with blue-light filtering reading lenses.',
      specs: {
        'Lens Type': 'Blue Light Reading',
        'Frame Material': 'Stainless Steel',
        'Stock Status': 'Low Stock',
        'Frame Type': 'Half-Rim'
      },
      colors: ['#0A1D37', '#222831', '#800000'] // Navy, Black, Burgundy
    },
    'flexiframe-junior-series': {
      name: 'FlexiFrame Junior Series',
      category: 'Paediatric Collection',
      image: 'assets/images/prod_kids.png',
      rating: '★★★★★',
      ratingCount: '203',
      priceCurrent: '₹3,799',
      priceOriginal: '₹5,200',
      badge: 'New',
      badgeClass: 'new',
      description: 'Virtually indestructible frames engineered for active children. Created from hypoallergenic, BPA-free polymer with a 180-degree flexible hinge and custom head-strap compatibility.',
      specs: {
        'Lens Type': 'Shatterproof Polycarbonate',
        'Frame Material': 'TR90 Flexible Polymer',
        'Stock Status': 'In Stock',
        'Frame Type': 'Full Rim'
      },
      colors: ['#00ADB5', '#FF2E93', '#79D70F'] // Aqua Blue, Pink, Lime Green
    },
    'titanium-rimless-oval': {
      name: 'Titanium Rimless Oval',
      category: 'Titanium Frames',
      image: 'assets/images/prod_classic.png',
      rating: '★★★★★',
      ratingCount: '110',
      priceCurrent: '₹6,499',
      priceOriginal: '₹9,500',
      badge: 'Premium',
      badgeClass: '',
      description: 'The absolute embodiment of minimalist luxury. Features delicate precision sapphire PVD titanium temples, custom compression mounting, and rimless contouring for an invisible feel.',
      specs: {
        'Lens Type': 'High-Index Anti-Reflective',
        'Frame Material': 'Sapphire PVD Titanium',
        'Stock Status': 'In Stock',
        'Frame Type': 'Rimless'
      },
      colors: ['#2A9D8F', '#3DBDAD', '#E5E5E5'] // Sapphire Teal, Light Sapphire, Platinum
    },
    'cat-eye-fashion-luxe': {
      name: 'Cat-Eye Fashion Luxe',
      category: 'Polarized Sunglasses',
      image: 'assets/images/hero_macro_glasses.png',
      rating: '★★★★★',
      ratingCount: '78',
      priceCurrent: '₹7,999',
      priceOriginal: '₹11,000',
      badge: 'Trending',
      badgeClass: 'hot',
      description: 'A bold fashion statement blending retro cat-eye silhouettes with modern geometric facets. Oversized lenses offer maximum coverage and sophisticated UV protection.',
      specs: {
        'Lens Type': 'Gradient UV400',
        'Frame Material': 'Premium Acetate',
        'Stock Status': 'In Stock',
        'Frame Type': 'Full Rim'
      },
      colors: ['#8B5A2B', '#1C1C1C', '#EAE6DF'] // Tortoise, Onyx Black, Ivory Rose
    }
  };

  // Get wishlist list from localStorage
  const getWishlist = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  };

  // Save wishlist to localStorage
  const saveWishlist = (list) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  // Toggle wishlist state
  const toggleWishlist = (id) => {
    const list = getWishlist();
    const idx = list.indexOf(id);
    let added = false;
    if (idx === -1) {
      list.push(id);
      added = true;
    } else {
      list.splice(idx, 1);
    }
    saveWishlist(list);
    return added;
  };

  // Update product card icon active state
  const updateCardUI = (id, isInWishlist) => {
    const card = document.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;
    const wishlistBtn = card.querySelector('[data-action="wishlist"]');
    if (!wishlistBtn) return;

    if (isInWishlist) {
      wishlistBtn.classList.add('wishlisted');
      wishlistBtn.setAttribute('aria-pressed', 'true');
      wishlistBtn.setAttribute('title', 'Remove from Wishlist');
      wishlistBtn.setAttribute('aria-label', 'Remove from wishlist');
    } else {
      wishlistBtn.classList.remove('wishlisted');
      wishlistBtn.setAttribute('aria-pressed', 'false');
      wishlistBtn.setAttribute('title', 'Wishlist');
      wishlistBtn.setAttribute('aria-label', 'Add to wishlist');
    }
  };

  // Open the Premium Quick View Modal
  const openQuickView = (id, triggerEl) => {
    const product = products[id];
    if (!product) return;

    const wishlist = getWishlist();
    const isWishlisted = wishlist.includes(id);

    // Create modal elements
    const backdrop = document.createElement('div');
    backdrop.className = 'quickview-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'qv-title');

    // Build specs elements
    let specsHtml = '';
    for (const [key, val] of Object.entries(product.specs)) {
      specsHtml += `
        <div class="quickview-spec-item">
          <span class="quickview-spec-label">${key}</span>
          <span class="quickview-spec-value">${val}</span>
        </div>`;
    }

    // Build colors temples list
    let colorsHtml = '';
    if (product.colors && product.colors.length > 0) {
      colorsHtml += `
        <div class="quickview-colors">
          <span class="quickview-colors-label">Temple Color:</span>
          <div class="quickview-color-options">`;
      product.colors.forEach((color, i) => {
        colorsHtml += `
          <button class="quickview-color-dot ${i === 0 ? 'active' : ''}" 
                  style="background-color: ${color}" 
                  aria-label="Temple color option ${i + 1}"
                  data-color-index="${i}"></button>`;
      });
      colorsHtml += `
          </div>
        </div>`;
    }

    const badgeHtml = product.badge
      ? `<span class="product-badge ${product.badgeClass || ''}">${product.badge}</span>`
      : '';

    const originalPriceHtml = product.priceOriginal
      ? `<span class="price-original">${product.priceOriginal}</span>`
      : '';

    backdrop.innerHTML = `
      <div class="quickview-modal" tabindex="-1">
        <button class="quickview-close" aria-label="Close details" title="Close">✕</button>
        <div class="quickview-layout">
          <div class="quickview-gallery">
            <img src="${product.image}" alt="${product.name}" />
            ${badgeHtml}
          </div>
          <div class="quickview-details">
            <p class="quickview-category">${product.category}</p>
            <h3 class="quickview-name" id="qv-title">${product.name}</h3>
            <div class="quickview-rating" aria-label="Rated ${product.rating.length} out of 5 stars">
              <span class="stars">${product.rating}</span>
              <span class="rating-count">(${product.ratingCount} reviews)</span>
            </div>
            <div class="quickview-price">
              <span class="price-current">${product.priceCurrent}</span>
              ${originalPriceHtml}
            </div>
            <p class="quickview-desc">${product.description}</p>
            
            <div class="quickview-divider"></div>
            
            <p class="quickview-specs-title">Specifications</p>
            <div class="quickview-specs">
              ${specsHtml}
            </div>
            
            ${colorsHtml}

            <div class="quickview-divider"></div>
            
            <div class="quickview-actions">
              <button class="btn ${isWishlisted ? 'btn-secondary' : 'btn-primary'}" data-qv-action="wishlist" aria-pressed="${isWishlisted}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" style="margin-inline-end:8px; vertical-align:middle;">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                <span class="qv-wishlist-text">${isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}</span>
              </button>
              <button class="btn btn-outline" data-qv-action="close">Close</button>
            </div>
          </div>
        </div>
      </div>`;

    document.body.appendChild(backdrop);

    // Prevent background page scrolling
    document.body.style.overflow = 'hidden';

    // Anim open & focus
    setTimeout(() => {
      backdrop.classList.add('open');
      const modalEl = backdrop.querySelector('.quickview-modal');
      if (modalEl) modalEl.focus();
    }, 20);

    const closeQV = () => {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => {
        backdrop.remove();
        if (triggerEl) triggerEl.focus();
      }, 400);
    };

    // Close logic listeners
    backdrop.querySelector('.quickview-close').addEventListener('click', closeQV);
    backdrop.querySelector('[data-qv-action="close"]').addEventListener('click', closeQV);

    // Color selectors click handlers
    backdrop.querySelectorAll('.quickview-color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        backdrop.querySelectorAll('.quickview-color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      });
    });

    // Wishlist logic inside modal
    const wishlistBtn = backdrop.querySelector('[data-qv-action="wishlist"]');
    wishlistBtn.addEventListener('click', () => {
      const added = toggleWishlist(id);
      const nowWishlisted = getWishlist().includes(id);

      // Card sync
      updateCardUI(id, nowWishlisted);

      // Button sync
      const svg = wishlistBtn.querySelector('svg');
      const textSpan = wishlistBtn.querySelector('.qv-wishlist-text');

      if (nowWishlisted) {
        wishlistBtn.classList.remove('btn-primary');
        wishlistBtn.classList.add('btn-secondary');
        wishlistBtn.setAttribute('aria-pressed', 'true');
        svg.setAttribute('fill', 'currentColor');
        textSpan.textContent = 'Remove from Wishlist';
        Toast.show('Added to Wishlist', 'success');
      } else {
        wishlistBtn.classList.remove('btn-secondary');
        wishlistBtn.classList.add('btn-primary');
        wishlistBtn.setAttribute('aria-pressed', 'false');
        svg.setAttribute('fill', 'none');
        textSpan.textContent = 'Add to Wishlist';
        Toast.show('Removed from Wishlist', 'info');
      }
    });

    // Backdrop click outside closure
    backdrop.addEventListener('click', (e) => {
      const modal = backdrop.querySelector('.quickview-modal');
      if (modal && !modal.contains(e.target)) {
        closeQV();
      }
    });

    // Key handlers: ESC & focus looping
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = backdrop.querySelectorAll(focusableSelectors);
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    backdrop.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeQV();
      } else if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable || document.activeElement === backdrop.querySelector('.quickview-modal')) {
            e.preventDefault();
            lastFocusable.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable.focus();
          }
        }
      }
    });
  };

  const init = () => {
    // 1. Initial State Restoration
    const wishlist = getWishlist();
    wishlist.forEach(id => {
      updateCardUI(id, true);
    });

    // 2. Setup Event Handlers via delegation
    const collectionsSection = document.getElementById('collections');
    if (!collectionsSection) return;

    collectionsSection.addEventListener('click', (e) => {
      const card = e.target.closest('.product-card');
      if (!card) return;

      const id = card.dataset.id;
      if (!id) return;

      const actionBtn = e.target.closest('.product-action-btn');
      if (!actionBtn) return;

      e.preventDefault();
      e.stopPropagation();

      const action = actionBtn.dataset.action;
      if (action === 'wishlist') {
        const added = toggleWishlist(id);
        const nowWishlisted = getWishlist().includes(id);
        updateCardUI(id, nowWishlisted);

        if (added) {
          Toast.show('Added to Wishlist', 'success');
        } else {
          Toast.show('Removed from Wishlist', 'info');
        }
      } else if (action === 'quickview') {
        openQuickView(id, actionBtn);
      }
    });
  };

  return { init };
})();

// ─── App Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  RTLManager.init();
  Navbar.init();
  ProfileDropdown.init();
  ScrollReveal.init();
  CounterAnimation.init();
  FAQ.init();
  Tabs.init();
  FilterGallery.init();
  Lightbox.init();
  CustomCursor.init();
  BackToTop.init();
  ReadingProgress.init();
  PasswordToggle.init();
  PasswordStrength.init();
  FormValidator.init();
  Countdown.init();
  TestimonialCarousel.init();
  SmoothScroll.init();
  SectionHighlight.init();
  Booking.init();
  BespokeCollections.init();
  HeroSlider.init(document.querySelector('.hero-slider'));

  // Make Toast globally accessible
  window.OptiLuxToast = Toast;
});
