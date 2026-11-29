import { ui } from '../i18n/client';

// The home feature demos loop while their section is on screen. They only run once this script
// marks the section, so without JavaScript the cards stay still, and the toggle lets anyone stop
// them (WCAG 2.2.2). The choice is remembered on this device.
const section = document.querySelector<HTMLElement>('#caracteristicas');
const toggle = section?.querySelector<HTMLButtonElement>('[data-motion-toggle]');
const label = toggle?.querySelector('span');
const storageKey = 'ae-feature-motion';

if (section && toggle && label) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let running = true;
  try {
    running = localStorage.getItem(storageKey) !== 'paused';
  } catch {
    /* Storage unavailable: run, and keep the visitor's choice for this page only. */
  }

  function update() {
    if (!section || !toggle || !label) return;
    if (reducedMotion.matches) {
      delete section.dataset.motion;
      toggle.hidden = true;
      return;
    }
    section.dataset.motion = running ? 'running' : 'paused';
    toggle.hidden = false;
    toggle.dataset.playing = String(running);
    label.textContent = ui(running ? 'pauseFeatures' : 'playFeatures');
  }

  toggle.addEventListener('click', () => {
    running = !running;
    try {
      localStorage.setItem(storageKey, running ? 'running' : 'paused');
    } catch {
      /* The choice still applies until the page is closed. */
    }
    update();
  });
  reducedMotion.addEventListener('change', update);
  // Nothing animates while the section is scrolled away.
  if ('IntersectionObserver' in window) {
    new window.IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-offscreen', !entry.isIntersecting);
    }).observe(section);
  }
  update();
}

export {};
