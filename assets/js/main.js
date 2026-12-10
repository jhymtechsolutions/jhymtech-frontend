/* ═══════════════════════════════════════════════
   JHYMTECH SOLUTIONS — Main JavaScript
   Version: 1.2
   ═══════════════════════════════════════════════ */

const CONFIG = {
  apiBase: 'https://jhymtechsolutions-backend-production.up.railway.app',
  whatsapp: '2349092846548'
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

  // ── Helpers for the contact form ───────────────
  function whatsappUrl(text) {
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  function showFormMessage(form, message, type, linkUrl, linkText) {
    let msg = form.querySelector('.form-message');
    if (!msg) {
      msg = document.createElement('div');
      msg.className = 'form-message';
      msg.setAttribute('role', 'alert');
      form.appendChild(msg);
    }
    msg.textContent = message + ' ';
    if (linkUrl) {
      const a = document.createElement('a');
      a.href = linkUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = linkText || 'Open WhatsApp';
      a.style.fontWeight = '700';
      a.style.textDecoration = 'underline';
      msg.appendChild(a);
    }
    const isError = type === 'error';
    msg.style.cssText = `
      padding: 0.75rem 1rem;
      border-radius: 6px;
      font-size: 0.88rem;
      margin-top: 1rem;
      background: ${isError ? '#FEF2F2' : '#F0FAFE'};
      color: ${isError ? '#B91C1C' : '#0077B6'};
      border: 1px solid ${isError ? '#FECACA' : '#B8E8F5'};
    `;
  }

  function showSuccess(form, reference) {
    const box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = 'padding:2rem 1.5rem;border:1px solid #B8E8F5;background:#F0FAFE;border-radius:10px;';

    const title = document.createElement('h3');
    title.textContent = 'Thank you. Your request has been received.';
    title.style.marginBottom = '0.5rem';

    const text = document.createElement('p');
    text.textContent = reference
      ? `Your reference is ${reference}. We will reply to the email or phone number you gave us.`
      : 'We will reply to the email or phone number you gave us.';
    text.style.marginBottom = '1.25rem';

    const wa = document.createElement('a');
    wa.className = 'btn btn-whatsapp';
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.textContent = '💬 Message us on WhatsApp';
    wa.href = whatsappUrl(
      reference
        ? `Hello Jhymtech Solutions, I just sent a request on your website. Reference ${reference}.`
        : 'Hello Jhymtech Solutions, I just sent a request on your website.'
    );

    box.appendChild(title);
    box.appendChild(text);
    box.appendChild(wa);
    form.replaceWith(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ── Contact form ───────────────────────────────
  const contactForm = document.getElementById('contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const field = (name) => {
        const el = contactForm.querySelector(`[name="${name}"]`);
        return el ? String(el.value || '').trim() : '';
      };
      const consentBox = contactForm.querySelector('[name="consent"]');
      const submitBtn = contactForm.querySelector('[type="submit"]');
      const originalText = submitBtn.textContent;

      const service = field('service');
      const payload = {
        type: 'general',
        organisation: field('organisation'),
        contactName: field('contactName'),
        email: field('email'),
        phone: field('phone'),
        message: (service ? `Service: ${service}\n\n` : '') + field('message'),
        consent: !!(consentBox && consentBox.checked),
        hp: field('hp')
      };

      if (!payload.organisation || !payload.contactName || !payload.email || !field('message')) {
        showFormMessage(contactForm, 'Please fill in all the required fields.', 'error');
        return;
      }
      if (!payload.consent) {
        showFormMessage(contactForm, 'Please tick the box to confirm you agree before sending.', 'error');
        return;
      }

      const fallbackLink = whatsappUrl(
        `Hello Jhymtech Solutions, my name is ${payload.contactName} from ${payload.organisation}. ${field('message')}`
      );

      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      try {
        const res = await fetch(`${CONFIG.apiBase}/api/requests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'The request could not be saved.');
        }
        showSuccess(contactForm, data.reference);
      } catch (error) {
        clearTimeout(timer);
        const detail = error.name === 'AbortError'
          ? 'The server took too long to respond.'
          : error.message;
        showFormMessage(
          contactForm,
          `${detail} You can try again, or message us on WhatsApp instead.`,
          'error',
          fallbackLink,
          'Open WhatsApp'
        );
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    });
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