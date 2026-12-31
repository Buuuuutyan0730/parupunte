/* 画面の幅に合わせて、ページ全体の大きさを決める（表示の前に動かすので、最初に読み込む） */
(() => {
  const root = document.documentElement;
  const fit = () => {
    const w = root.clientWidth;
    const pc = matchMedia('(min-width: 900px)').matches;
    root.style.setProperty('--page-width', (pc ? Math.max(1440, w) : 390) + 'px');
    root.style.setProperty('--page-zoom', pc ? Math.min(1, w / 1440) : Math.min(w / 390, 1.4));
    root.style.setProperty('--menu-zoom', Math.min(w / 390, 1.4));
  };
  fit();
  addEventListener('resize', fit);
  document.addEventListener('DOMContentLoaded', fit);

  // 最初の演出は、サイトを開いて1回目だけ
  try {
    if (sessionStorage.getItem('intro')) root.classList.add('no-intro');
    sessionStorage.setItem('intro', '1');
  } catch (e) { /* 保存できない環境では毎回出す */ }

  // 前のURL（index.html#price など）で来た人を、今のページへ送る
  const old = location.hash.slice(1);
  const pages = ['schedule', 'games', 'lesson', 'ring', 'tournament', 'rental', 'price', 'first', 'about', 'access', 'faq', 'contact', 'register', 'login', 'mypage', 'terms', 'privacy'];
  if (/(^|\/)(index\.html)?$/.test(location.pathname) && (pages.includes(old) || old === 'flow' || old === 'drinks')) {
    location.replace({ flow: 'first.html#flow', drinks: 'price.html#drinks' }[old] || old + '.html');
  }
})();
