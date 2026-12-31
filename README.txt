ポーカーハウス パルプンテ ホームページ

■ 見方
  index.html を開くと、ブラウザで見られます。ファイルとフォルダの場所は変えないでください。
  広い画面ではPC版、せまい画面ではスマホ版が出ます。

■ よく変えるもの（js/data.js を直すと、全ページに反映されます）
  金額、営業時間、定休日、臨時のお休み
  毎週の予定、その日だけの予定
  トーナメントの追加・変更
  トップの一番上のお知らせ、お知らせの一覧
  「チップ」の呼び方

■ ファイルの中身
  index.html        トップ
  schedule.html     予定              games.html       遊び方
  lesson.html       初心者講習        ring.html        リングゲーム
  tournament.html   トーナメント      rental.html      貸卓
  price.html        料金・ドリンク    first.html       はじめての方へ
  about.html        パルプンテについて access.html     場所・営業時間
  faq.html          よくある質問      contact.html     お問い合わせ
  register.html     会員登録          login.html       ログイン
  mypage.html       マイページ        terms.html       利用規約
  privacy.html      個人情報の取り扱い
  css/style.css     いくつかのページで使う見た目
  css/pages.css     ページごとの見た目
  css/base.css      土台と、ボタン・窓・カレンダーなどの部品
  js/data.js        お店の情報（上の「よく変えるもの」）
  js/parts.js       上のメニュー、スマホのメニュー、一番下の部分（全ページ共通）
  js/site.js        動き全般
  js/fit.js         画面の幅に合わせる処理
  js/jar.js, js/matter.min.js   トップの瓶の動き
  fonts/            文字の形（使う字だけを入れた軽いもの）
  img/              写真、動画、ロゴ（-sp と -s は、スマホや小さい枠で使う軽い写真）      img/illust/   イラスト

■ 文章を直すとき
  各ページの .html を直します。文の中の <wbr> は「ここで改行してよい」という印です。
  なくても表示できますが、あるとスマホで切れのよい所で改行されます。
  <span data-price="…"> の中の金額は js/data.js の内容で上書きされるので、data.js のほうを直します。

■ 使っているもの
  HTML / CSS / JavaScript（WordPressなどの仕組みは使っていません）
  Google Fonts（Murecho、Unbounded）
  Matter.js 0.20.0（トップの瓶の動き）

■ サーバーに置くとき
  中身を全部、公開用フォルダにアップロードします。PHPやデータベースは不要です。

■ 公開する前にすること
  1. 全ページ（会員登録・ログイン・マイページは除く）から、次の1行を外す。
     今は制作中なので、Googleの検索に出ない設定です。
       <meta name="robots" content="noindex,nofollow">
  2. ドメインが決まったら、全ファイルの
       https://buuuuutyan0730.github.io/parupunte/
     を、新しいURL（https://〇〇/）に置きかえる。sitemap.xml と各ページに入っています。
  3. 公開後、Google Search Console に sitemap.xml を登録する。

■ まだ見本のところ
  人数、お知らせ、会員登録、ログイン、マイページ。
  会員の情報はどこにも送られず、ブラウザを閉じると消えます。
