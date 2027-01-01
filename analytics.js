// Only the public site loads the Google tag. Preview files and local servers stay offline.
(() => {
  const measurementId = 'G-RVB613GZFW';
  if (location.origin !== 'https://gpc2027.gameplaza.kr' || !measurementId || window.gpcAnalytics) return;

  const titles = {
    guide: '대회 개요', details: '세부 안내사항', rating: '레이팅 순위',
    qual: '통합 온라인 예선', final: '오프라인 본선', support: '후원 안내'
  };
  const events = {sdvx: 'apply_click_sdvx', maimai: 'apply_click_maimai'};
  const page_location = location.origin + '/';
  // Never pass an incoming link's path, search parameters or fragments as a referrer.
  const page_referrer = document.referrer ? new URL(document.referrer).origin : '';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('js', new Date());
  gtag('config', measurementId, {
    send_page_view: false, page_location, page_referrer,
    allow_google_signals: false, allow_ad_personalization_signals: false
  });

  // Redrawing a leaderboard, filtering and scrolling within one menu are not new visits.
  let current;
  window.gpcAnalytics = {
    page(tab) {
      if (!Object.hasOwn(titles, tab) || tab === current) return;
      current = tab;
      gtag('event', 'page_view', {page_title: titles[tab], page_location});
    }
  };
  document.addEventListener('click', event => {
    const sport = event.target.closest('a[data-entry-sport]')?.dataset.entrySport;
    if (!Object.hasOwn(events, sport) || event.defaultPrevented) return;
    gtag('event', events[sport], {page_title: titles[current], page_location});
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
})();
