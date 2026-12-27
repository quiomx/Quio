/* QUIO | first-party preference manager. No external service is loaded by this file. */
(() => {
  'use strict';
  const KEY = 'quio_cookie_consent_v1', VERSION = 1, TTL = 180 * 86400000;
  const now = () => Date.now();
  let choice = null;
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.version === VERSION && typeof v.analytics === 'boolean' &&
          Number.isFinite(v.savedAt) && v.savedAt <= now() && now() - v.savedAt < TTL) return v;
    } catch (_) {}
    return null;
  };
  choice = read();
  // The commercial click queue uses this function at the moment of each click.
  // Future analytics/marketing integrations must check this API BEFORE loading.
  // Adding any new purpose requires updating the policy and consent version.
  const allowed = category => category === 'necessary' ||
    (category === 'analytics' && choice?.analytics === true && now() - choice.savedAt < TTL);
  window.quioConsent = Object.freeze({
    allows: allowed,
    getPreferences: () => ({necessary:true, analytics:allowed('analytics'), decided:!!choice})
  });
  let panel, settings, toggle, closeButton, check, opener;
  function emit() {
    if (!allowed('analytics') && Array.isArray(window.dataLayer)) {
      // Remove ONLY this site's own local events, never other integrations' data.
      for(let i=window.dataLayer.length-1;i>=0;i--) {
        if(window.dataLayer[i]?.event==='quio_commercial_click') window.dataLayer.splice(i,1);
      }
    }
    window.dispatchEvent(new CustomEvent('quio:consent-change', {detail:window.quioConsent.getPreferences()}));
  }
  function save(analytics) {
    choice = {version:VERSION, analytics:Boolean(analytics), savedAt:now()};
    try {localStorage.setItem(KEY, JSON.stringify(choice));} catch (_) { /* memory-only if storage is blocked */ }
    emit();
    hide(true);
  }
  function lift() {
    document.documentElement.style.setProperty('--quio-cookie-lift', panel && !panel.hidden ? (panel.offsetHeight+10)+'px' : '0px');
  }
  function hide(restoreFocus) {
    panel.hidden = true;
    document.body.classList.remove('quio-cookie-open');
    lift();
    if (restoreFocus && opener && document.contains(opener)) opener.focus();
    opener = null;
  }
  function setExpanded(expanded) {
    settings.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Ocultar preferencias' : 'Configurar preferencias';
    lift();
  }
  function show(expand, from) {
    if (from) opener=from;
    panel.hidden=false;
    closeButton.hidden=!choice;
    check.checked=allowed('analytics');
    setExpanded(expand);
    document.body.classList.add('quio-cookie-open');
    lift();
    if (from) panel.querySelector('.quio-cookie-title').focus();
  }
  function mount() {
    if (panel || !document.body) return;
    panel=document.createElement('aside');
    panel.className='quio-cookie-panel';
    panel.setAttribute('aria-labelledby','quio-cookie-title');
    panel.hidden=true;
    panel.innerHTML = `
      <h2 tabindex="-1" id="quio-cookie-title" class="quio-cookie-title">Tu privacidad nos importa</h2>
      <button type="button" class="quio-cookie-close" aria-label="Cerrar preferencias" hidden>×</button>
      <p>Usamos tecnologías necesarias para el funcionamiento del sitio. Tú decides si permites la medición opcional de las interacciones con QUIO.</p>
      <p><a href="/cookies/">Política de cookies</a></p>
      <div class="quio-cookie-actions">
        <button type="button" class="quio-cookie-button quio-cookie-secondary" data-choice="necessary">Solo necesarias</button>
        <button type="button" class="quio-cookie-button" data-choice="all">Aceptar todas</button>
      </div>
      <button type="button" class="quio-cookie-configure" aria-expanded="false" aria-controls="quio-cookie-options">Configurar preferencias</button>
      <div class="quio-cookie-options" id="quio-cookie-options" hidden>
        <div class="quio-cookie-setting"><div><strong>Necesarias</strong><small>Funcionamiento, seguridad y recordar tu elección.</small></div><span class="quio-cookie-required">Siempre activas</span></div>
        <label class="quio-cookie-setting"><span><strong>Medición de uso</strong><small>Permite registrar clics de interacción en memoria local durante la visita. Por ahora no enviamos estas métricas a servicios de análisis externos.</small></span><input type="checkbox" aria-label="Permitir medición de uso"></label>
        <button type="button" class="quio-cookie-button quio-cookie-save">Guardar preferencias</button>
      </div>`;
    document.body.append(panel);
    settings=panel.querySelector('.quio-cookie-options');
    toggle=panel.querySelector('.quio-cookie-configure');
    closeButton=panel.querySelector('.quio-cookie-close');
    check=panel.querySelector('input');
    panel.querySelector('[data-choice="necessary"]').addEventListener('click',()=>save(false));
    panel.querySelector('[data-choice="all"]').addEventListener('click',()=>save(true));
    panel.querySelector('.quio-cookie-save').addEventListener('click',()=>save(check.checked));
    toggle.addEventListener('click',()=>{setExpanded(settings.hidden);});
    closeButton.addEventListener('click',()=>hide(true));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&choice){e.preventDefault();hide(true);}});
    document.querySelectorAll('[data-quio-cookie-settings]').forEach(link=> {
      link.addEventListener('click',e=>{e.preventDefault();show(true,link);});
    });
    if ('ResizeObserver' in window) new ResizeObserver(lift).observe(panel);
    window.addEventListener('resize',lift);
    window.addEventListener('storage',e=>{
      if(e.key!==KEY && e.key!==null) return;
      choice=read(); emit();
      if(choice) hide(false); else show(false);
    });
    if(location.hash==='#preferencias') show(true);
    else if(!choice) show(false);
    emit();
  }
  // Script loads synchronously in head; no optional event can occur before this default-deny state.
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
