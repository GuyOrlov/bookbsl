(() => {
  const ID = 'G-GKTLWHQNQS';
  const KEY = 'bookbsl_ga4_consent';

  function readChoice(){
    try { return localStorage.getItem(KEY) || ''; } catch(e) { return ''; }
  }

  function writeChoice(value){
    try { localStorage.setItem(KEY, value); } catch(e) {}
  }

  function loadAnalytics(){
    window['ga-disable-' + ID] = false;
    if (window.__bookbslGa4Loaded) return;
    window.__bookbslGa4Loaded = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { send_page_view: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(script);
  }

  function stopAnalytics(){
    window['ga-disable-' + ID] = true;
  }

  function updateSettingsStatus(){
    const status = document.getElementById('ga4Status');
    if (!status) return;
    const choice = readChoice();
    status.textContent = choice === 'granted'
      ? 'Google Analytics is ON for this browser.'
      : choice === 'denied'
        ? 'Google Analytics is OFF for this browser.'
        : 'No analytics choice has been saved yet. Google Analytics is OFF until you accept.';
  }

  function removeBanner(){
    const banner = document.getElementById('bookbslAnalyticsBanner');
    if (banner) banner.remove();
  }

  function setChoice(value){
    writeChoice(value);
    if (value === 'granted') loadAnalytics();
    else stopAnalytics();
    updateSettingsStatus();
    removeBanner();
  }

  function bindSettingsPage(){
    const accept = document.getElementById('ga4Accept');
    const decline = document.getElementById('ga4Decline');
    if (accept && !accept.dataset.gaBound) {
      accept.dataset.gaBound = '1';
      accept.addEventListener('click', () => setChoice('granted'));
    }
    if (decline && !decline.dataset.gaBound) {
      decline.dataset.gaBound = '1';
      decline.addEventListener('click', () => setChoice('denied'));
    }
    updateSettingsStatus();
  }

  function showBanner(){
    if (readChoice() || document.getElementById('bookbslAnalyticsBanner')) return;
    const wrap = document.createElement('div');
    wrap.id = 'bookbslAnalyticsBanner';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Analytics choice');
    wrap.innerHTML = `
      <div class="bookbslAnalyticsInner">
        <div class="bookbslAnalyticsText">
          <strong>Help improve BookBSL?</strong>
          <span>We would like to use Google Analytics to understand visits and improve the booking checklist. Analytics is off until you accept.</span>
          <a href="cookies.html#googleAnalytics">Cookie & analytics details</a>
        </div>
        <div class="bookbslAnalyticsActions">
          <button type="button" id="bookbslAnalyticsDecline">Decline</button>
          <button type="button" id="bookbslAnalyticsAccept" class="primary">Accept analytics</button>
        </div>
      </div>`;
    const style = document.createElement('style');
    style.id = 'bookbslAnalyticsStyle';
    style.textContent = `
      #bookbslAnalyticsBanner{position:fixed;z-index:9999;left:16px;right:16px;bottom:16px;background:#fff;color:#111827;border:2px solid #CBD5CF;border-radius:16px;box-shadow:0 10px 30px rgba(17,24,39,.14);font-family:"Atkinson Hyperlegible",Arial,system-ui,-apple-system,"Segoe UI",sans-serif}
      .bookbslAnalyticsInner{width:min(1120px,100%);margin:auto;padding:18px;display:flex;align-items:center;justify-content:space-between;gap:22px}
      .bookbslAnalyticsText{display:grid;gap:5px;max-width:760px}.bookbslAnalyticsText strong{font-size:1.05rem;color:#111827}.bookbslAnalyticsText span{font-size:.9rem;line-height:1.45;color:#4B5563}.bookbslAnalyticsText a{font-size:.86rem;font-weight:800;color:#006B57;text-underline-offset:3px}
      .bookbslAnalyticsActions{display:flex;gap:9px;flex:0 0 auto}.bookbslAnalyticsActions button{min-height:44px;padding:9px 15px;border:2px solid #006B57;border-radius:10px;background:#fff;color:#111827;font:inherit;font-weight:850;cursor:pointer}.bookbslAnalyticsActions button.primary{background:#006B57;color:#fff;border-color:#006B57}.bookbslAnalyticsActions button:focus-visible{outline:3px solid #006B57;outline-offset:3px}
      @media(max-width:700px){#bookbslAnalyticsBanner{left:10px;right:10px;bottom:10px}.bookbslAnalyticsInner{display:grid;padding:15px}.bookbslAnalyticsActions{display:grid;grid-template-columns:1fr 1fr}.bookbslAnalyticsActions button{width:100%}}
    `;
    document.head.appendChild(style);
    document.body.appendChild(wrap);
    document.getElementById('bookbslAnalyticsAccept').addEventListener('click', () => setChoice('granted'));
    document.getElementById('bookbslAnalyticsDecline').addEventListener('click', () => setChoice('denied'));
  }

  window.BookBSLAnalyticsConsent = {
    grant: () => setChoice('granted'),
    deny: () => setChoice('denied'),
    status: readChoice
  };

  if (readChoice() === 'granted') loadAnalytics();
  else stopAnalytics();

  // Never include a draft, a mailto URL or any booking answers in event parameters.
  // composedPath also sees links in the booking form's open shadow root.
  document.addEventListener('click', event => {
    if (readChoice() !== 'granted' || typeof window.gtag !== 'function') return;
    const link = event.composedPath().find(node => node instanceof HTMLAnchorElement);
    if (!link) return;
    const action = link.dataset.track;
    if (action) window.gtag('event', action);
    if (link.protocol === 'mailto:') {
      window.gtag('event', 'contact_email_click', {
        contact_method: 'email',
        link_location: link.dataset.location || action || 'site_link'
      });
    } else if (link.hash === '#checker') {
      window.gtag('event', 'booking_link_click', {
        link_location: link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : 'content'
      });
    }
  });

  const ready = () => {
    bindSettingsPage();
    if (!readChoice()) showBanner();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once:true });
  else ready();
})();
