/* ═══════════════════════════════════════════════
   JHYMTECH SOLUTIONS — Main JavaScript
   Version: 1.1
   ═══════════════════════════════════════════════ */

// ── Site settings (edit here only) ───────────────
const CONFIG = {
  apiBase: '',                 // e.g. 'https://your-api.up.railway.app' once the backend is deployed
  whatsapp: '2349092846548'    // your number, international format, no + or spaces
};

document.addEventListener('DOMContentLoaded', () => {

  // ── Mobile menu ────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navbar-links');

  function closeMenu() {
    if (!hamburger || !navLinks) return;
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // ── Active nav link ────────────────────────────
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-links a:not(.btn)').forEach(link => {
    const href = (link.getAttribute('href') || '').split('/').pop();
    if (href === currentPage) link.classList.add('active');
  });

  // ── Scroll reveal ──────────────────────────────
  const revealElements = document.querySelectorAll('.service-card, .portfolio-card, .process-step');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      revealObserver.observe(el);
    });
  }

  // ── Contact form ───────────────────────────────
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('[type="submit"]');
      const originalText = submitBtn.textContent;

      const formData = {
        name:    contactForm.querySelector('[name="name"]').value.trim(),
        email:   contactForm.querySelector('[name="email"]').value.trim(),
        phone:   contactForm.querySelector('[name="phone"]')?.value.trim() || '',
        service: contactForm.querySelector('[name="service"]')?.value || '',
        message: contactForm.querySelector('[name="message"]').value.trim()
      };

      if (!formData.name || !formData.email || !formData.message) {
        showFormMessage(contactForm, 'Please fill in all required fields.', 'error');
        return;
      }

      const whatsappLink = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(
        `Hello Jhymtech Solutions, my name is ${formData.name}. ${formData.message}`
      )}`;

            // Backend not connected yet: hand the message to WhatsApp instead
      if (!CONFIG.apiBase) {
        window.open(whatsappLink, '_blank', 'noopener');
        showFormMessage(contactForm,
          'Opening WhatsApp with your message. If it did not open, tap here:',
          'info', whatsappLink);
        return;
      }

      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      try {
        const response = await fetch(`${CONFIG.apiBase}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (!response.ok) throw new Error('Server error');
        window.location.href = new URL('thank-you.html', window.location.href).href;
      } catch (error) {
        showFormMessage(contactForm,
          'Sorry, your message could not be sent. Please try again or message us on WhatsApp.',
          'error', whatsappLink);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
  }

  function showFormMessage(form, message, type, whatsappLink) {
    let msg = form.querySelector('.form-message');
    if (!msg) {
      msg = document.createElement('div');
      msg.className = 'form-message';
      form.appendChild(msg);
    }
    msg.textContent = message + ' ';
    if (whatsappLink) {
      const a = document.createElement('a');
      a.href = whatsappLink;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Open WhatsApp';
      a.style.fontWeight = '700';
      a.style.textDecoration = 'underline';
      msg.appendChild(a);
    }
    msg.style.cssText = `
      padding: 0.75rem 1rem;
      border-radius: 6px;
      font-size: 0.88rem;
      margin-top: 1rem;
      background: ${type === 'error' ? '#FEF2F2' : '#F0FAFE'};
      color: ${type === 'error' ? '#B91C1C' : '#0077B6'};
      border: 1px solid ${type === 'error' ? '#FECACA' : '#B8E8F5'};
    `;
  }

  // ── Smooth scroll for in-page anchors ──────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── Navbar shadow on scroll ────────────────────
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.style.boxShadow = window.scrollY > 10 ? '0 2px 12px rgba(0,0,0,0.08)' : 'none';
    });
  }

});