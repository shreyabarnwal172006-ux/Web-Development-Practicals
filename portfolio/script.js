'use strict';

/* ---------- 1. Dark / light theme, saved in localStorage ---------- */
const themeButton = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  themeButton.textContent = isDark ? 'Light mode' : 'Dark mode';
  themeButton.setAttribute('aria-pressed', String(isDark));
}

// try/catch: storage can be blocked in some private windows
let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
applyTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
});

/* ---------- 2. Greeting based on time of day ---------- */
document.getElementById('greet').addEventListener('click', () => {
  const hour = new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('greeting').textContent = `${part}! Thanks for visiting my portfolio.`;
});

/* ---------- 3. Highlight the current section in the nav ---------- */
const sections = [...document.querySelectorAll('main section')];
const links = [...document.querySelectorAll('nav a')];

function highlightLink() {
  let current = sections[0].id;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section.id;
  });
  // The last section may be too short to reach the line above
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1].id;
  }
  links.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightLink, { passive: true });
window.addEventListener('resize', highlightLink);
highlightLink();

/* ---------- 4. Contact form validation and toast ---------- */
const form = document.getElementById('contact-form');
const formError = document.getElementById('form-error');
const toast = document.getElementById('toast');
let toastTimer;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = [form.querySelector('#name'), form.querySelector('#email'), form.querySelector('#message')];
  fields.forEach((field) => field.removeAttribute('aria-invalid'));

  const invalid = fields.find((field) => !field.value.trim() || !field.validity.valid);
  if (invalid) {
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
    formError.textContent = invalid.type === 'email'
      ? 'Please enter a valid email address.'
      : `Please fill in your ${invalid.id}.`;
    return;
  }

  formError.textContent = '';
  toast.textContent = `Thanks, ${fields[0].value.trim()}! Your message looks good (demo, not sent).`;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
  form.reset();
});
