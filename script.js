const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
const topbar = document.querySelector('.topbar');
const revealTargets = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('[data-counter]');
const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const pageLoader = document.querySelector('#page-loader');
const typingText = document.querySelector('#typing-text');
const backToTop = document.querySelector('#back-to-top');
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let pointerFrame = null;
let pendingPointer = null;

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const updateTopbarState = () => {
  if (!topbar) {
    return;
  }

  topbar.classList.toggle('is-solid', window.scrollY > 24);
  document.documentElement.style.setProperty('--scroll-offset', `${window.scrollY}px`);
};

updateTopbarState();
window.addEventListener('scroll', updateTopbarState, { passive: true });

if (backToTop) {
  const updateBackToTop = () => {
    backToTop.classList.toggle('is-visible', window.scrollY > 600);
  };

  updateBackToTop();
  window.addEventListener('scroll', updateBackToTop, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.2,
  }
);

revealTargets.forEach((target) => revealObserver.observe(target));

const countUp = (element) => {
  const raw = element.getAttribute('data-counter') || '0';
  const suffix = element.getAttribute('data-counter-suffix') || '';
  const target = Number(raw);
  const duration = 1600;
  const start = performance.now();
  const isDecimal = raw.includes('.');

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const value = target * (0.08 + progress * 0.92);

    element.textContent = `${isDecimal ? value.toFixed(1) : Math.round(value)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = `${isDecimal ? target.toFixed(1) : target.toString()}${suffix}`;
    }
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      countUp(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  {
    threshold: 0.6,
  }
);

counters.forEach((counter) => counterObserver.observe(counter));

if (typingText) {
  const phrases = [
    'Neural systems online',
    'Adaptive intelligence activated',
    'Cybernetic command interface ready',
  ];
  let phraseIndex = 0;
  let characterIndex = 0;
  let deleting = false;

  const tickTyping = () => {
    const currentPhrase = phrases[phraseIndex];

    if (!deleting) {
      characterIndex += 1;
      typingText.textContent = currentPhrase.slice(0, characterIndex);

      if (characterIndex === currentPhrase.length) {
        deleting = true;
        setTimeout(tickTyping, 1300);
        return;
      }
    } else {
      characterIndex -= 1;
      typingText.textContent = currentPhrase.slice(0, characterIndex);

      if (characterIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }

    setTimeout(tickTyping, deleting ? 34 : 42);
  };

  tickTyping();
}

const createRipple = (event) => {
  const target = event.currentTarget;

  if (!(target instanceof HTMLElement)) {
    return;
  }

  const bounds = target.getBoundingClientRect();
  const size = Math.max(bounds.width, bounds.height);
  const x = event.clientX - bounds.left - size / 2;
  const y = event.clientY - bounds.top - size / 2;
  const ripple = document.createElement('span');

  ripple.className = 'ripple';
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  target.appendChild(ripple);

  window.setTimeout(() => ripple.remove(), 650);
};

document.querySelectorAll('.button, .nav-cta, .back-to-top').forEach((element) => {
  element.addEventListener('click', createRipple);
});

const hideLoader = () => {
  if (!pageLoader) {
    return;
  }

  pageLoader.classList.add('is-hidden');
  document.body.classList.remove('is-loading');
};

document.body.classList.add('is-loading');
window.addEventListener('load', () => {
  window.setTimeout(hideLoader, 450);
});

const setFieldState = (field, errorMessage = '') => {
  const wrapper = field.closest('.form-field');
  const error = wrapper ? wrapper.querySelector('.form-error') : null;

  if (wrapper) {
    wrapper.classList.toggle('is-invalid', Boolean(errorMessage));
  }

  if (error) {
    error.textContent = errorMessage;
  }
};

const validateContactForm = () => {
  if (!contactForm) {
    return true;
  }

  const nameField = contactForm.elements.namedItem('name');
  const emailField = contactForm.elements.namedItem('email');
  const messageField = contactForm.elements.namedItem('message');

  let isValid = true;
  let statusMessage = '';

  const nameValue = String(nameField?.value || '').trim();
  const emailValue = String(emailField?.value || '').trim();
  const messageValue = String(messageField?.value || '').trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (nameValue.length < 2) {
    setFieldState(nameField, 'Please enter at least 2 characters.');
    isValid = false;
  } else {
    setFieldState(nameField);
  }

  if (!emailPattern.test(emailValue)) {
    setFieldState(emailField, 'Enter a valid email address.');
    isValid = false;
  } else {
    setFieldState(emailField);
  }

  if (messageValue.length < 10) {
    setFieldState(messageField, 'Message should be at least 10 characters.');
    isValid = false;
  } else {
    setFieldState(messageField);
  }

  if (!isValid) {
    statusMessage = 'Fix the highlighted fields before sending.';
  } else {
    statusMessage = 'Transmission accepted. We will respond shortly.';
  }

  if (contactStatus) {
    contactStatus.textContent = statusMessage;
  }

  return isValid;
};

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const isValid = validateContactForm();

    if (!isValid) {
      return;
    }

    contactForm.reset();
    contactForm.querySelectorAll('.form-field').forEach((field) => field.classList.remove('is-invalid'));

    if (contactStatus) {
      contactStatus.textContent = 'Transmission accepted. We will respond shortly.';
    }
  });

  contactForm.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      validateContactForm();
    });
  });
}

const setPointerGlow = (clientX, clientY) => {
  document.documentElement.style.setProperty('--pointer-x', `${clientX}px`);
  document.documentElement.style.setProperty('--pointer-y', `${clientY}px`);

  if (cursorDot && cursorRing) {
    cursorDot.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
    cursorRing.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
    document.body.classList.add('cursor-ready');
  }
};

window.addEventListener('pointermove', (event) => {
  pendingPointer = { x: event.clientX, y: event.clientY };

  if (pointerFrame) {
    return;
  }

  pointerFrame = window.requestAnimationFrame(() => {
    if (pendingPointer) {
      setPointerGlow(pendingPointer.x, pendingPointer.y);
    }

    pointerFrame = null;
  });
});
