(()=>{"use strict";const e="quio_cookie_consent_v1",o=15552e6,t=()=>Date.now();let i=null;const n=()=>{try{const i=JSON.parse(localStorage.getItem(e)||"null");if(i&&2===i.version&&"boolean"==typeof i.analytics&&Number.isFinite(i.savedAt)&&i.savedAt<=t()&&t()-i.savedAt<o)return i}catch(e){}return null};i=n();const a=e=>"necessary"===e||"analytics"===e&&!0===i?.analytics&&t()-i.savedAt<o;let c,s,r,d,l,u;function p(){if(!a("analytics")&&Array.isArray(window.dataLayer))for(let e=window.dataLayer.length-1;e>=0;e--)"quio_commercial_click"===window.dataLayer[e]?.event&&window.dataLayer.splice(e,1);window.dispatchEvent(new CustomEvent("quio:consent-change",{detail:window.quioConsent.getPreferences()}))}function y(o){i={version:2,analytics:Boolean(o),savedAt:t()};try{localStorage.setItem(e,JSON.stringify(i))}catch(e){}p(),q(!0)}function k(){document.documentElement.style.setProperty("--reserved",c&&!c.hidden?c.offsetHeight+"px":"0px"),document.documentElement.style.setProperty("--quio-cookie-lift",c&&!c.hidden?c.offsetHeight+10+"px":"0px")}function q(e){c.hidden=!0,document.body.classList.remove("quio-cookie-open"),k(),e&&u&&document.contains(u)&&u.focus(),u=null}function m(e){s.hidden=!e,r.setAttribute("aria-expanded",String(e)),r.textContent=e?"Ocultar":"Configurar",k()}function v(e,o){o&&(u=o),c.hidden=!1,d.hidden=!i,l.checked=a("analytics"),m(e),document.body.classList.add("quio-cookie-open"),k(),o&&c.querySelector("#quio-cookie-title").focus()}function b(){if(!c&&document.body){c=document.createElement("aside"),c.className="quio-cookie-panel",c.setAttribute("aria-labelledby","quio-cookie-title"),c.hidden=!0,c.innerHTML='\n      <h2 tabindex="-1" id="quio-cookie-title" class="quio-cookie-title">Elige tus cookies</h2>\n      <button type="button" class="quio-cookie-close" aria-label="Cerrar preferencias" hidden>×</button>\n      <p>Usamos cookies necesarias. Si aceptas, también medimos de dónde llegan las visitas y cuáles terminan en registros o compras.</p>\n      <p><a href="/cookies/">Política de cookies</a></p>\n      <div class="quio-cookie-actions">\n        <button type="button" class="quio-cookie-button quio-cookie-secondary" data-choice="necessary">Solo necesarias</button>\n        <button type="button" class="quio-cookie-button" data-choice="all">Aceptar todas</button>\n      </div>\n      <button type="button" class="quio-cookie-configure" aria-expanded="false" aria-controls="quio-cookie-options">Configurar preferencias</button>\n      <div class="quio-cookie-options" id="quio-cookie-options" hidden>\n        <div class="quio-cookie-setting"><div><strong>Necesarias</strong><small>Funcionamiento, seguridad y recordar tu elección.</small></div><span class="quio-cookie-required">Siempre activas</span></div>\n        <label class="quio-cookie-setting"><span><strong>Medición de uso</strong><small>QUIO usa un identificador temporal para relacionar visitas y clics con registros y compras. Usamos Supabase y, para las placas, Stripe.</small></span><input type="checkbox" aria-label="Permitir medición de uso"></label>\n        <button type="button" class="quio-cookie-button quio-cookie-save">Guardar preferencias</button>\n      </div>';{const e=c.querySelector(".quio-cookie-close"),o=c.querySelector(".quio-cookie-configure"),t=document.createElement("p");t.id="quio-cookie-title",t.tabIndex=-1,t.innerHTML="<b>Cookies</b> · Con tu permiso medimos visitas y ventas. ",t.append(o),c.querySelector("h2").remove(),c.querySelectorAll("p").forEach(e=>e.remove()),c.insertBefore(t,e),c.querySelector(".quio-cookie-options").insertAdjacentHTML("beforeend",'<p><a href="/cookies/">Política de cookies</a></p>')}document.body.append(c),s=c.querySelector(".quio-cookie-options"),r=c.querySelector(".quio-cookie-configure"),d=c.querySelector(".quio-cookie-close"),l=c.querySelector("input"),c.querySelector('[data-choice="necessary"]').addEventListener("click",()=>y(!1)),c.querySelector('[data-choice="all"]').addEventListener("click",()=>y(!0)),c.querySelector(".quio-cookie-save").addEventListener("click",()=>y(l.checked)),r.addEventListener("click",()=>{m(s.hidden)}),d.addEventListener("click",()=>q(!0)),c.addEventListener("keydown",e=>{"Escape"===e.key&&i&&(e.preventDefault(),q(!0))}),document.querySelectorAll("[data-quio-cookie-settings]").forEach(e=>{e.addEventListener("click",o=>{o.preventDefault(),v(!0,e)})}),"ResizeObserver"in window&&new ResizeObserver(k).observe(c),window.addEventListener("resize",k),window.addEventListener("storage",o=>{o.key!==e&&null!==o.key||(i=n(),p(),i?q(!1):v(!1))}),"#preferencias"===location.hash?v(!0):i||v(!1),p()}}window.quioConsent=Object.freeze({allows:a,getPreferences:()=>({necessary:!0,analytics:a("analytics"),decided:!!i})}),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",b,{once:!0}):b()})();
;(() => {
  'use strict';
  const id = 'G-BQH8HEWTE2';
  const path = location.pathname.replace(/\/$/, '') || '/';
  if (location.origin !== 'https://quio.mx' ||
      !['/', '/web', '/resenas-google', '/reactiva', '/recompensas'].includes(path) ||
      window.quioGA4Installed) return;
  window.quioGA4Installed = true;
  const allowed = () => window.quioConsent?.allows('analytics') === true;
  const layer = window.quioGA4Layer = [];
  function tag() { layer.push(arguments); }
  let started = false;
  function sync() {
    const active = allowed();
    window['ga-disable-' + id] = !active;
    if (!active) {
      if (started) tag('consent', 'update', {analytics_storage:'denied'});
      for (const name of ['_ga','_ga_BQH8HEWTE2']) {
        for (const scope of ['', '; Domain=quio.mx']) {
          document.cookie = name + '=; Max-Age=0; Path=/' + scope;
        }
      }
      return;
    }
    if (started) {
      tag('consent', 'update', {analytics_storage:'granted'});
      return;
    }
    started = true;
    const url = new URL(location.origin + location.pathname);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = new URLSearchParams(location.search).get(key);
      if (value && /^[\w.-]{1,100}$/.test(value)) url.searchParams.set(key,value);
    }
    let ref = '';
    try { ref = new URL(document.referrer).origin; } catch {}
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',
      ad_user_data:'denied',ad_personalization:'denied'});
    tag('js', new Date());
    tag('config',id,{page_location:url.href,page_referrer:ref,allow_google_signals:false,
      allow_ad_personalization_signals:false,cookie_domain:'quio.mx'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id + '&l=quioGA4Layer';
    document.head.appendChild(script);
  }
  window.addEventListener('quio:consent-change',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('quio:commercial',({detail}) => {
    if (!started || !allowed()) return;
    const event = {send:'click_whatsapp',floatwa:'click_whatsapp',buy3:'begin_checkout',
      trial1:'click_trial',trial2:'click_trial'}[detail?.action];
    if (typeof event === 'string') tag('event',event,{send_to:id,service:path});
  });
  document.addEventListener('click', e => {
    if (!started || !allowed()) return;
    const el = e.target.closest?.('[data-buy],[data-do="webquote"],[data-do="date251"]');
    if (!el) return;
    const plan = el.dataset.buy;
    if (['inicial','profesional','avanzado','reactiva'].includes(plan)) {
      tag('event','click_plan',{send_to:id,service:path,plan});
    } else if (['webquote','date251'].includes(el.dataset.do)) {
      tag('event','click_whatsapp',{send_to:id,service:path});
    }
  },true);
  sync();
})();
