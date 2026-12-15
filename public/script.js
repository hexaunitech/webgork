/* WebGork — Main JavaScript */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('header');

  // Accessible mobile navigation toggle.
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const primaryNavigation = document.querySelector('#primary-navigation');

  if (menuToggle && primaryNavigation) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      primaryNavigation.classList.remove('is-open');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      primaryNavigation.classList.toggle('is-open', !isOpen);
    });

    primaryNavigation.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', event => {
      if (!header.contains(event.target)) closeMenu();
    });
  }

  // Keep the header behaviour safe on pages using the new header markup.
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  // Smooth-scroll only for valid in-page targets.
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const offset = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset - 10;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // FormSubmit AJAX — submit without leaving or reloading the page.
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const button = form.querySelector('.btn-submit');
      if (!button || button.disabled) return;

      const originalHTML = button.innerHTML;
      const name = form.querySelector('[name="name"]')?.value.trim() || 'there';
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = 'Sending...';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
        });

        let result;
        try {
          result = await response.json();
        } catch {
          throw new Error('The email service returned an invalid response. Please try again.');
        }

        const success = result && (
          result.success === true ||
          result.success === 'true' ||
          result.success === 'success'
        );

        if (!response.ok || !success) {
          throw new Error((result && (result.message || result.errors?.[0]?.message)) ||
            'Your message could not be sent. Please try again.');
        }

        form.reset();
        button.innerHTML = '✓ Message Sent!';
        button.classList.add('is-success');
        showToast('Thanks ' + name + '! Your message has been sent. We will get back to you soon.', 'success');
        window.setTimeout(() => {
          button.innerHTML = originalHTML;
          button.classList.remove('is-success');
          button.disabled = false;
          button.removeAttribute('aria-busy');
        }, 2800);
      } catch (error) {
        console.error('WebGork contact form error:', error);
        showToast(error.message || 'Something went wrong. Please try again.', 'error');
        button.innerHTML = originalHTML;
        button.disabled = false;
        button.removeAttribute('aria-busy');
      }
    });
  }

  function showToast(message, type = 'success') {
    const oldToast = document.querySelector('.toast');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    window.setTimeout(() => {
      toast.classList.remove('show');
      window.setTimeout(() => toast.remove(), 400);
    }, 4500);
  }
});
