// Pick the palette before the first paint, including in standalone previews.
(() => {
  const root = document.documentElement;
  const bar = document.querySelector('meta[name="theme-color"]');
  const key = 'gpc-theme';
  const themes = {
    dark: {name:'블랙', color:'#101114', next:'charcoal'},
    charcoal: {name:'차콜', color:'#282a2e', next:'light'},
    light: {name:'화이트', color:'#ffffff', next:'dark'}
  };
  let theme;
  try { theme = localStorage.getItem(key); } catch { /* Storage may be disabled for local files. */ }
  function apply(value) {
    root.dataset.theme = Object.hasOwn(themes, value) ? value : 'dark';
    bar.content = themes[root.dataset.theme].color;
  }
  apply(theme);

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('themeCycle');
    function describeAction() {
      const current = themes[root.dataset.theme];
      button.title = themes[current.next].name + ' 테마로 변경 (현재 ' + current.name + ')';
      button.setAttribute('aria-label', button.title);
    }
    describeAction();
    button.addEventListener('click', () => {
      apply(themes[root.dataset.theme].next);
      describeAction();
      try { localStorage.setItem(key, root.dataset.theme); } catch { /* Keep the in-page selection. */ }
    });
  }, {once:true});
})();
