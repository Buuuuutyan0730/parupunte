/* どのページにもある、上のメニュー・スマホのメニュー・一番下の部分。
   メニューの項目を変えるときは、ここだけを直せば全ページに反映されます */
(() => {
  const PARENT = { lesson: 'games.html', ring: 'games.html', tournament: 'games.html', rental: 'games.html', login: 'mypage.html', register: 'mypage.html' };
  const page = () => document.body.dataset.page;

  customElements.define('site-header', class extends HTMLElement {
    connectedCallback() {
      const home = page() === 'home', parent = PARENT[page()] || 'index.html';
      this.innerHTML = `
  <header class="site-header-header">
    <a class="site-header-link" href="index.html" aria-label="パルプンテ ホーム"><img class="site-header-photo" src="img/logo-yoko-purple.svg" alt=""></a>
    <nav class="site-header-nav only-pc" aria-label="メニュー">
      <a class="tx site-header-link-2" href="schedule.html"><span class="ti">予定</span></a>
      <a class="tx site-header-link-2" href="games.html"><span class="ti">遊び方</span></a>
      <a class="tx site-header-link-2" href="price.html"><span class="ti">料金</span></a>
      <a class="tx site-header-link-2" href="first.html"><span class="ti">はじめての方へ</span></a>
      <a class="tx site-header-link-2" href="access.html"><span class="ti">場所・営業時間</span></a>
      <a class="tx site-header-link-2" href="faq.html"><span class="ti">よくある質問</span></a>
      <a class="tx site-header-link-2" href="mypage.html"><span class="ti">マイページ</span></a>
    </nav>
    <a class="b site-header-link-3 only-pc" href="#" role="button" data-m="checkin">受付</a>
    <a class="site-header-link-4 only-sp" href="#" role="button" data-m="menu" aria-label="メニューを開く">
      <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="24"><path d="M2 5h20M2 12h20M2 19h20"/></svg>
    </a>
    ${home ? '' : `<a class="bk site-header-link-5" href="${parent}" data-back="1" aria-label="戻る"><svg aria-hidden="true" fill="none" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.200" viewBox="0 0 24 24" width="22"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></a>`}
  </header>`;
    }
  });

  customElements.define('site-footer', class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
  <footer class="site-footer-footer"><div class="site-footer-box"><a class="site-header-link" href="index.html" aria-label="パルプンテ ホーム"><img class="site-footer-photo" src="img/logo-yoko-purple.svg" alt=""></a><div class="pc-box"><div class="space-16 only-sp"></div><b class="strong-17">ポーカーハウス パルプンテ</b><p class="site-footer-text">石川県小松市土居原町199 ヴィラビル6階</p><p class="site-footer-text-2">小松駅から<wbr>徒歩3分</p><div class="site-footer-box-2"><a class="tx site-footer-link" href="https://www.instagram.com/parupunte86/" target="_blank" rel="noopener"><span class="ti">Instagram</span></a><a class="tx site-footer-link" href="#" role="button" data-m="line"><span class="ti">公式LINE</span></a></div></div></div><div class="site-footer-box-3"><a class="tx site-footer-link" href="faq.html"><span class="ti">よくある質問</span></a><a class="tx site-footer-link" href="contact.html"><span class="ti">お問い合わせ</span></a><a class="tx site-footer-link" href="terms.html"><span class="ti">利用規約</span></a><a class="tx site-footer-link" href="privacy.html"><span class="ti">個人情報の<wbr>取り扱い</span></a></div></footer>`;
    }
  });

  /* スマホのメニューと、開いて出る窓 */
  customElements.define('site-dialogs', class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `
  <dialog id="dg" aria-labelledby="dgt"></dialog>
  <dialog id="mn" aria-label="メニュー">
    <div>
      <div class="site-menu">
        <header class="site-menu-header">
          <a class="site-header-link" href="index.html" aria-label="パルプンテ ホーム"><img class="site-menu-photo" src="img/logo-yoko-purple.svg" alt=""></a>
          <a class="site-header-link-4" href="#" role="button" data-close aria-label="メニューを閉じる">
            <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="24"><path d="M4 4l16 16M20 4L4 20"/></svg>
          </a>
        </header>
        <div class="site-menu-top">
          <a class="b site-menu-main" href="mypage.html"><svg aria-hidden="true" fill="none" height="26" stroke="currentColor" stroke-linecap="round" stroke-width="2" viewBox="0 0 24 24" width="26"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.200-4 4.300-6 8-6s6.800 2 8 6"/></svg>マイページ</a>
          <a class="b site-menu-main site-menu-sub" href="#" role="button" data-m="checkin"><svg aria-hidden="true" fill="none" height="26" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="26"><rect height="18" rx="2.500" width="12" x="6" y="3"/><path d="M9.500 11.500l2 2 3.500-4"/></svg>受付</a>
        </div>
        <nav class="site-menu-nav" aria-label="メニュー">
          <a class="tx lt site-menu-link" href="schedule.html"><span class="ti"><span class="site-menu-label">SCHEDULE</span><span class="site-menu-label-2">予定</span></span></a>
          <a class="tx lt site-menu-link" href="price.html"><span class="ti"><span class="site-menu-label">PRICE</span><span class="site-menu-label-2">料金</span></span></a>
          <a class="tx lt site-menu-link" href="games.html"><span class="ti"><span class="site-menu-label">GAMES</span><span class="site-menu-label-2">遊び方</span></span></a>
          <a class="tx lt site-menu-link" href="first.html"><span class="ti"><span class="site-menu-label">FIRST</span><span class="site-menu-label-2">はじめての方へ</span></span></a>
          <a class="tx lt site-menu-link" href="access.html"><span class="ti"><span class="site-menu-label">ACCESS</span><span class="site-menu-label-2">場所・営業時間</span></span></a>
          <a class="tx lt site-menu-link" href="faq.html"><span class="ti"><span class="site-menu-label">FAQ</span><span class="site-menu-label-2">よくある質問</span></span></a>
          <a class="tx lt site-menu-link" href="about.html"><span class="ti"><span class="site-menu-label">ABOUT</span><span class="site-menu-label-2">パルプンテについて</span></span></a>
        </nav>
      </div>
    </div>
  </dialog>`;
    }
  });
})();
