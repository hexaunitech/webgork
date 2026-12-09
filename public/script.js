/* =========================================================
   WebGork — Main JavaScript
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* -------------------------------------------------------
     1. MOBILE MENU TOGGLE
     ------------------------------------------------------- */
  const menuToggle = document.querySelector('.menu-toggle');
  const navPill = document.querySelector('.nav-pill');
  const navLinks = document.querySelector('.nav-links');

  // Mobile menu overlay create karo (dynamically)
  const mobileMenu = document.createElement('div');
  mobileMenu.className = 'mobile-menu';
  mobileMenu.innerHTML = `
    <div class="mobile-menu-inner">
      <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#services">Services</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#process">Process</a></li>
        <li><a href="/blogs">Blog</a></li>
        <li><a href="/reviews">Reviews</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
      <a href="#contact" class="mobile-cta">
        Let's Talk
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6"/>
        </svg>
      </a>
      <div class="mobile-contact-info">
        <a href="tel:+923107454676">+92 310 7454676</a>
        <a href="mailto:info@webgork.online">info@webgork.online</a>
      </div>
    </div>
  `;
  document.body.appendChild(mobileMenu);

  let menuOpen = false;

  function toggleMenu() {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('active', menuOpen);
    document.body.classList.toggle('menu-open', menuOpen);

    // Hamburger animation
    if (menuOpen) {
      menuToggle.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      `;
    } else {
      menuToggle.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <path d="M4 7h16M4 12h16M4 17h16"/>
        </svg>
      `;
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }

  // Mobile menu ke links pe click karo to menu band ho jaye
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (menuOpen) toggleMenu();
    });
  });

  // Escape key se menu band
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) toggleMenu();
  });

  /* -------------------------------------------------------
     2. STICKY HEADER ON SCROLL
     ------------------------------------------------------- */
  const header = document.querySelector('.site-header');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  /* -------------------------------------------------------
     3. SMOOTH SCROLL FOR NAV LINKS (with header offset)
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 10;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    });
  });

  /* -------------------------------------------------------
     4. ACTIVE NAV LINK ON SCROLL
     ------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  function updateActiveLink() {
    let current = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navAnchors.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') === '#' + current) {
        a.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* -------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------- */
  const revealSelectors = [
    '.section-head',
    '.service-card',
    '.about-left',
    '.about-right',
    '.step',
    '.services-cta',
    '.contact-info',
    '.contact-form-wrap',
    '.footer-top'
  ];

  const revealElements = document.querySelectorAll(revealSelectors.join(','));

  // Add base class
  revealElements.forEach(el => el.classList.add('reveal'));

  // Add stagger delay for grid items
  const grids = document.querySelectorAll('.services-grid, .process-track, .about-right');
  grids.forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.1}s`;
    });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  /* -------------------------------------------------------
     6. CONTACT FORM (FormSubmit AJAX — no page redirect)
     ------------------------------------------------------- */
  const contactForm = document.querySelector('.contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const form = this;
      const submitBtn = form.querySelector('.btn-submit');
      if (!submitBtn || submitBtn.disabled) return;

      const originalHTML = submitBtn.innerHTML;
      const name = form.querySelector('#name').value.trim();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="spinner"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Sending...';

      try {
        const formData = Object.fromEntries(new FormData(form).entries());
        const response = await fetch(form.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(formData)
        });

        let result = {};
        try {
          result = await response.json();
        } catch (_) {
          throw new Error('The form service returned an unexpected response. Please try again.');
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Your message could not be sent. Please try again.');
        }

        submitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg> Message Sent!';
        submitBtn.style.background = '#22c55e';
        showToast('Thanks ' + name + '! Your message has been sent. We will get back to you soon.', 'success');
        form.reset();

        setTimeout(() => {
          submitBtn.innerHTML = originalHTML;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 2500);
      } catch (error) {
        console.error('Contact form submission failed:', error);
        showToast(error.message || 'Something went wrong. Please try again.', 'error');
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;
      }
    });
  }

  /* -------------------------------------------------------
     TOAST NOTIFICATION HELPER
     ------------------------------------------------------- */
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    const icon = type === 'success'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    toast.innerHTML = '<div class="toast-icon">' + icon + '</div><span></span>';
    toast.querySelector('span').textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  /* -------------------------------------------------------
     7. NAV SEARCH BUTTON (Demo — opens simple prompt)
     ------------------------------------------------------- */
  const searchBtn = document.querySelector('.nav-search');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      // Yahan search modal ya redirect aa sakta hai
      // Abhi ke liye simple search prompt
      const query = prompt('Search WebGork:');
      if (query && query.trim()) {
        showToast(`Searching for "${query}"... (demo)`, 'success');
      }
    });
  }

});
