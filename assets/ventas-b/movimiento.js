(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const sales = document.currentScript?.dataset.motion === 'sales';
  const observer = new IntersectionObserver(entries => {
    const rows = new Map();
    for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || rect.top < 0 || target.matches(':focus-within')) continue;
      const key = Math.round(rect.top / 12);
      const step = rows.get(key) || 0;
      rows.set(key, step + 1);
      if (sales) {
        const timing = {duration:680,delay:Math.min(step,3)*85,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'};
        const hero = target.matches('h1,.screen img,.scene img');
        if (!target.matches('.screen img,.scene img')) {
          target.animate([
            {opacity:hero ? .78 : 0,translate:hero ? '0 8px' : '0 26px', scale:'.989'},
            {opacity:1,translate:'0 0',scale:'1'}
          ],timing);
        }
        const img = target.matches('img') ? target : target.querySelector('.offer img');
        if (img) img.animate([{scale:1.08},{scale:1}],{...timing,duration:1000});
        continue;
      }
      const image = target.matches('.screens,.scene,.showcase');
      target.animate([
        {opacity: .45, translate: '0 14px', scale: image ? '.975' : '1'},
        {opacity: 1, translate: '0 0', scale: '1'}
      ], {duration: image ? 620 : 460, delay: Math.min(step,3)*55,
          easing:'cubic-bezier(.2,.72,.19,1)', fill:'backwards'});
    }
  }, {rootMargin:sales ? '0px 0px -24px' : '0px 0px 32px'});
  const selectors = sales ? 'main h1,.screen img,.scene img,.offer,.screens,.box,.goal,.tool,.tri article,main h2,.plan,.benefits li,.whyGoogle li,.last p,footer .brand,.band' : '.offer,.screens,.scene,.showcase,.box,.goal,.tool,.tri article,.section h2,#demos h2,.plan,.last .wrap,footer .brand,.band';
  document.querySelectorAll(selectors).forEach(el => {
    if (!el.parentElement.closest(selectors) && (sales || el.getBoundingClientRect().top >= innerHeight))
      observer.observe(el);
  });
  reduced.addEventListener?.('change', () => { if (reduced.matches) observer.disconnect(); });
})();
