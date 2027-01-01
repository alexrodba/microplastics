// Shows each block when it scrolls into view, one after another within its group.

const STAGGER_SECONDS = { '.type-card': 0.08, '.source-card': 0.1, '.stat': 0.12 };
const SCALE_BAR_STAGGER_MS = 150;

const fillScaleBar = (bar) => {
  bar.style.width = `${bar.dataset.width}%`;
};

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('visible');
    entry.target.querySelectorAll('.scale-bar[data-width]').forEach(fillScaleBar);
  }
}, { threshold: 0.12 });

document.querySelectorAll('.reveal, .stat, .type-card, .source-card').forEach((block) => revealObserver.observe(block));

for (const [selector, seconds] of Object.entries(STAGGER_SECONDS)) {
  document.querySelectorAll(selector).forEach((block, i) => {
    block.style.transitionDelay = `${i * seconds}s`;
  });
}

const scaleObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.querySelectorAll('.scale-bar[data-width]').forEach((bar, i) => {
      setTimeout(() => fillScaleBar(bar), i * SCALE_BAR_STAGGER_MS);
    });
  }
}, { threshold: 0.3 });

document.querySelectorAll('.size-scale').forEach((scale) => scaleObserver.observe(scale));
