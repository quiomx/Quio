(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const observer = new IntersectionObserver(entries => {
    const rows = new Map();
    for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || rect.top < 0 || target.matches(':focus-within')) continue;
      const key = Math.round(rect.top / 12);
      const step = rows.get(key) || 0;
      rows.set(key, step + 1);
      const image = target.matches('.screens,.scene,.showcase');
      target.animate([
        {opacity: .45, translate: '0 14px', scale: image ? '.975' : '1'},
        {opacity: 1, translate: '0 0', scale: '1'}
      ], {duration: image ? 620 : 460, delay: Math.min(step,3)*55,
          easing:'cubic-bezier(.2,.72,.19,1)', fill:'backwards'});
    }
  }, {rootMargin:'0px 0px 32px'});
  const selectors = '.offer,.screens,.scene,.showcase,.box,.goal,.tool,.tri article,.section h2,#demos h2,.plan,.last .wrap,footer .brand,.band';
  document.querySelectorAll(selectors).forEach(el => {
    if (!el.parentElement.closest(selectors) && el.getBoundingClientRect().top >= innerHeight)
      observer.observe(el);
  });
  reduced.addEventListener?.('change', () => { if (reduced.matches) observer.disconnect(); });
})();
