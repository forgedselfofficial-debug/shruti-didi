/* ============================================================
   SHRUTI SHINDE CAMPAIGN — script.js
   Particles, Scroll Reveal, Nav, Theme Toggle, Form, Floaters
   ============================================================ */

'use strict';

// ── DOM Ready ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavbar();
  initScrollReveal();
  initThemeToggle();
  initHamburger();
  initFloatingButtons();
  initAnonForm();
  initSmoothScroll();
});


// ============================================================
// 1. PARTICLE BACKGROUND ANIMATION
// ============================================================
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];
  const PARTICLE_COUNT = window.innerWidth < 600 ? 45 : 85;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Particle class
  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 10;
      this.r  = Math.random() * 2.2 + 0.4;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = -(Math.random() * 0.55 + 0.15);
      this.alpha = Math.random() * 0.55 + 0.15;
      this.fade  = Math.random() * 0.006 + 0.002;
      // teal or green-ish hue
      const hue = Math.random() > 0.5 ? 168 : 132;
      this.color = `hsla(${hue},100%,60%,${this.alpha})`;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.fade;
      if (this.y < -10 || this.alpha <= 0) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.shadowColor  = this.color;
      ctx.shadowBlur   = 6;
      ctx.fillStyle    = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Create particles
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  // Draw connecting lines between nearby particles
  function drawLines() {
    const MAX_DIST = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const opac = (1 - dist / MAX_DIST) * 0.1;
          ctx.save();
          ctx.globalAlpha = opac;
          ctx.strokeStyle = '#00c9a7';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawLines();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
}


// ============================================================
// 2. NAVBAR — scroll effect + active link highlight
// ============================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a');

  // Scrolled state
  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link highlight based on section in view
    let current = '';
    document.querySelectorAll('section[id]').forEach(sec => {
      const top = sec.offsetTop - 100;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === `#${current}`) a.classList.add('active');
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}


// ============================================================
// 3. SCROLL REVEAL ANIMATION
// ============================================================
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // staggered delay for sibling cards
        const parent = entry.target.parentElement;
        const siblings = parent ? [...parent.querySelectorAll(':scope > .reveal, :scope > .reveal-right')] : [];
        const idx = siblings.indexOf(entry.target);
        const delay = idx >= 0 ? idx * 90 : 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => observer.observe(el));
}


// ============================================================
// 4. THEME TOGGLE — dark / light
// ============================================================
function initThemeToggle() {
  const btn  = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  const html = document.documentElement;

  // Load saved preference
  const saved = localStorage.getItem('shruti-theme') || 'dark';
  applyTheme(saved);

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('shruti-theme', next);
  });

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}


// ============================================================
// 5. HAMBURGER MENU
// ============================================================
function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const menu  = document.getElementById('navLinks');

  btn.addEventListener('click', () => {
    const open = btn.classList.toggle('open');
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open.toString());
  });

  // Close on link click
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('open');
      menu.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      btn.classList.remove('open');
      menu.classList.remove('open');
    }
  });
}


// ============================================================
// 6. FLOATING BUTTONS — Support, Copy, Back-to-Top
// ============================================================
function initFloatingButtons() {
  const supportBtn  = document.getElementById('supportBtn');
  const copyBtn     = document.getElementById('copyLinkBtn');
  const topBtn      = document.getElementById('backToTopBtn');
  const toast       = document.getElementById('toast');

  // Back-to-top visibility
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      topBtn.classList.add('visible');
    } else {
      topBtn.classList.remove('visible');
    }
  }, { passive: true });

  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Copy link button
  copyBtn.addEventListener('click', () => {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => showToast('🔗 Link copied! Share it with everyone.'));
    } else {
      // Fallback
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      showToast('🔗 Link copied!');
    }
  });

  // Support button — scroll to contact
  supportBtn.addEventListener('click', () => {
    const contact = document.getElementById('contact');
    if (contact) contact.scrollIntoView({ behavior: 'smooth' });
    showToast('❤️ Thank you for your support!');
  });

  // Toast helper
  function showToast(msg, duration = 3000) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('show'), duration);
  }

  // make global for form access
  window.showToast = showToast;
}


// ============================================================
// 7. ANONYMOUS MESSAGE FORM — sends via WhatsApp deep-link
//    Works on GitHub Pages (no backend required)
// ============================================================
function initAnonForm() {
  const form    = document.getElementById('anonForm');
  const success = document.getElementById('formSuccess');
  const sendBtn = document.getElementById('sendMsgBtn');
  if (!form) return;

  // WhatsApp number (with country code, no +)
  const WA_NUMBER = '919960431914';

  // Friendly category labels for the WhatsApp message
  const CATEGORY_LABELS = {
    safety:    '🔒 Campus Safety',
    hygiene:   '🚿 Hygiene & Facilities',
    classroom: '🖥️ Classroom Issues',
    sports:    '⚽ Sports Opportunities',
    other:     '📝 Other',
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const category = form.category.value;
    const message  = form.message.value.trim();

    // Validation
    if (!category) {
      window.showToast && window.showToast('⚠️ Please select a category.');
      return;
    }
    if (message.length < 10) {
      window.showToast && window.showToast('⚠️ Message is too short. Please write more.');
      return;
    }

    // Build the WhatsApp pre-filled message
    const categoryLabel = CATEGORY_LABELS[category] || category;
    const waText = [
      `📩 *Anonymous Message — Shruti Shinde Campaign*`,
      ``,
      `*Category:* ${categoryLabel}`,
      ``,
      `*Message:*`,
      message,
      ``,
      `_(Sent from the campaign website)_`,
    ].join('\n');

    // Encode for URL
    const waURL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waText)}`;

    // Show sending state
    sendBtn.disabled = true;
    sendBtn.textContent = 'Opening WhatsApp…';

    // Brief pause so user sees the state, then open WhatsApp
    setTimeout(() => {
      // Open WhatsApp in a new tab
      window.open(waURL, '_blank', 'noopener,noreferrer');

      // Visual success feedback
      sendBtn.textContent = '✅ WhatsApp Opened!';
      success.style.display = 'block';
      form.reset();
      window.showToast && window.showToast('✅ WhatsApp opened! Just tap Send to deliver your message.');

      // Reset button after 5s
      setTimeout(() => {
        sendBtn.textContent = 'Send Anonymously 🔒';
        sendBtn.disabled = false;
        success.style.display = 'none';
      }, 5000);
    }, 800);
  });
}


// ============================================================
// 8. SMOOTH SCROLL — for all anchor links
// ============================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH - 10;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}


// ============================================================
// 9. HERO TYPING ANIMATION — subtle  character-by-character
// ============================================================
(function heroAnimation() {
  const slogan = document.querySelector('.hero-slogan');
  if (!slogan) return;

  // Already displayed — just add entrance animation after delay
  slogan.style.opacity = '0';
  slogan.style.transform = 'translateY(20px)';
  setTimeout(() => {
    slogan.style.transition = 'opacity 1.2s ease, transform 1.2s ease';
    slogan.style.opacity = '1';
    slogan.style.transform = 'translateY(0)';
  }, 700);
})();


// ============================================================
// 10. STAGGERED HERO ENTRANCE
// ============================================================
(function heroEntrance() {
  const heroItems = [
    '.hero-badge',
    '.hero-name',
    '.hero-title',
    '.hero-slogan',
    '.hero-taglines',
    '.hero-btns',
  ];
  heroItems.forEach((sel, i) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    setTimeout(() => {
      el.style.transition = `opacity 0.75s cubic-bezier(0.4,0,0.2,1) ${i * 120}ms, transform 0.75s cubic-bezier(0.4,0,0.2,1) ${i * 120}ms`;
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + i * 120);
  });

  const heroImg = document.querySelector('.hero-image-wrap');
  if (heroImg) {
    // On mobile (≤820px) image is stacked on top — slide up; on desktop — slide in from right
    const isMobile = window.matchMedia('(max-width: 820px)').matches;
    heroImg.style.opacity = '0';
    heroImg.style.transform = isMobile ? 'translateY(-30px)' : 'translateX(50px)';
    setTimeout(() => {
      heroImg.style.transition = 'opacity 1s cubic-bezier(0.4,0,0.2,1), transform 1s cubic-bezier(0.4,0,0.2,1)';
      heroImg.style.opacity = '1';
      heroImg.style.transform = isMobile ? 'translateY(0)' : 'translateX(0)';
    }, 250);
  }
})();
