/* =====================================================================
   お店の情報（金額・予定・トーナメント・お知らせ）
   ここを書きかえると、サイト全体に反映されます。
   ・「'」と「,」は消さないでください
   ・日付は '2027-01-08' のように書きます
   ・曜日は 0=日 1=月 2=火 3=水 4=木 5=金 6=土 です
   ===================================================================== */
const SITE = {

  /* 預けて使うチップの呼び方 */
  chipName: 'チップ',

  instagram: 'https://www.instagram.com/parupunte86/',

  /* 金額（円）。数字だけを書きます */
  price: {
    entry: 500,            // 入場料
    softDrink: 700,        // ソフトドリンク飲み放題
    alcohol: 700,          // お酒1杯
    alcoholPlan: 1000,     // 土曜日のアルコール飲み放題（90分）
    debut: 3000,           // デビュー応援
    debutChips: 3000,      // デビュー応援に付くチップ
    table: 5000,           // 貸卓（1卓1時間）
    dealer: 2000,          // 貸卓のディーラー（1時間）
    rakeMax: 500,          // リングゲームの手数料の上限（チップ）
  },

  /* リングゲームのレートと、最初に購入する金額 */
  rates: [
    { name: '25 / 25', min: 1250, max: 6250 },
    { name: '25 / 50', min: 2500, max: 12500 },
    { name: '50 / 100', min: 5000, max: 25000 },
  ],

  /* 営業時間 */
  hours: {
    weekday: ['18:00', '24:00'],   // 平日
    weekend: ['15:00', '24:00'],   // 土日
    closed: 3,                     // 定休日の曜日
  },

  /* 毎週の予定
     event … 下の tournaments の名前。ring はリングゲーム、nomi はアルコール飲み放題
     days  … 開催する曜日
     photo … トップの「今日の予定」に出す写真（例 photo: 'img/chips.webp'）。書かなければ、いつもの絵が出ます */
  weekly: [
    { event: 'freeroll', days: [1, 2, 4], start: '18:00', end: '20:00' },
    { event: 'freeroll', days: [0, 6], start: '15:00', end: '17:00' },
    { event: 'lajin', days: [5], start: '18:00', end: '21:10' },
    { event: 'biollante', days: [0], start: '18:30', end: '21:10' },
    { event: 'ring', days: [1, 2, 4, 5], start: '18:00', end: '24:00' },
    { event: 'ring', days: [0, 6], start: '15:00', end: '24:00' },
    { event: 'nomi', days: [6], start: '終日', end: '' },
  ],

  /* 予定のページの一番下に出る「毎週の予定」の表。[曜日, 内容, 説明] */
  weeklyTable: [
    ['月・火・木', 'フリーロール', '受付 18:00–20:00'],
    ['水', '定休日', '特別営業を<wbr>行う<wbr>日が<wbr>あります'],
    ['金', 'ラ・ジーン', '受付 18:00–21:10'],
    ['土', 'フリーロール', '受付 15:00–17:00。<wbr>お酒の<wbr>飲み放題 90分<wbr>1,000円'],
    ['日', 'フリーロール、<wbr>ビオランテ', '受付 15:00–17:00、<wbr>18:30–21:10'],
  ],

  /* その日だけの予定（毎週の予定に足します）
     only: true にすると、その日は毎週の予定を出さず、これだけにします
     photo も、毎週の予定と同じように書けます */
  special: [
    { date: '2026-12-26', event: 'tag', start: '18:30', end: '21:10' },
    { date: '2026-12-30', event: 'jumbo', start: '特別営業', end: '', only: true },
  ],

  /* お休みの日（定休日のほかに休む日） */
  holidays: [],

  /* 予定がまだ決まっていない期間。「決まり次第掲載します」と出ます。なければ null */
  undecided: { from: '2026-12-31', to: '2027-01-03' },

  /* トーナメント
     when  … 一覧に出る開催日        text … 一覧の説明
     about … 予定を押したときの説明  rows … 押したときの表
     until … この日を過ぎたら一覧から消えます（毎週のものには書きません）
     image … img/illust/ の絵。-112 がスマホ用、-180 がPC用
     todayImage … トップの「今日の予定」に出す絵 */
  tournaments: {
    lajin: {
      name: 'ラ・ジーン', when: '毎週金曜日', time: '18:00–21:10', fee: '4,000円',
      text: '50,000点から<wbr>始まる、<wbr>じっくり<wbr>遊べる<wbr>トーナメントです。',
      about: '50,000点から<wbr>始まる、<wbr>じっくり<wbr>遊べる<wbr>トーナメントです。',
      rows: [['エントリー', '4,000円'], ['リエントリー', '3,000円'], ['アドオン', '1,500円'], ['プライズ総額', '50,000{チップ}']],
      image: 'tournament-lajin', todayImage: 'tournament-lajin-180',
    },
    biollante: {
      name: 'ビオランテ', when: '毎週日曜日', time: '18:30–21:10', fee: '8,000円',
      text: '日曜日の夜に開催する<wbr>トーナメントです。',
      about: '日曜日の夜に開催するトーナメントです。',
      rows: [['エントリー', '8,000円'], ['リエントリー', '8,000円']],
      image: 'tournament-biollante', todayImage: 'tournament-biollante-180',
    },
    freeroll: {
      name: 'フリーロール', when: '月・火・木・土・日', time: '平日 18:00–20:00　土日 15:00–17:00', fee: '0円',
      text: '参加費無料。<wbr>はじめての<wbr>トーナメントに<wbr>おすすめです。',
      about: '参加費無料のトーナメントです。はじめての方にもおすすめです。',
      rows: [['参加費', '0円'], ['持ち点', '15,000点'], ['入場料とドリンク', '{入場料とドリンク}円から']],
      image: 'tournament-freeroll', todayImage: 'tournament-freeroll-250',
    },
    tag: {
      name: 'タッグトーナメント', when: '12月26日（土）', time: '18:30–21:10', fee: '', until: '2026-12-26',
      text: '2人1組で<wbr>参加する<wbr>トーナメントです。',
      about: '2人1組で参加するトーナメントです。',
      rows: [],
      image: 'tournament-tag', todayImage: 'tournament-tag-250',
    },
    jumbo: {
      name: '年末ジャンボトーナメント', when: '12月30日（水）', time: '', fee: '', until: '2026-12-30',
      text: '今年最後の<wbr>特別な<wbr>トーナメントです。',
      about: '定休日の水曜日ですが、特別に営業します。',
      rows: [],
      image: 'tournament-jumbo', todayImage: 'tournament-jumbo-180',
    },
  },

  /* トップの一番上のお知らせ。until を過ぎると消えます。出さないときは null */
  topNotice: { event: 'jumbo', label: '12月30日（水）特別営業', title: '年末ジャンボ', until: '2026-12-30' },

  /* お知らせ。上から順に、トップに3件まで出ます。image は なければ '' */
  news: [
    { date: '2026-12-28', title: '年末ジャンボトーナメントを開催します', image: 'img/game-rental.webp',
      body: '12月30日（水）は定休日ですが、特別に営業します。参加費と時間は、決まり次第お知らせします。' },
    { date: '2026-12-20', title: 'タッグトーナメントを開催します', image: 'img/today-freeroll.webp',
      body: '12月26日（土）に、2人1組で参加するトーナメントを開催します。' },
    { date: '2026-12-01', title: '土曜日はアルコール飲み放題', image: '',
      body: '毎週土曜日は、90分1,000円でお酒が飲み放題です。' },
  ],

  /* 店内の人数（見本。ツールとつながるまでの仮の数字） */
  now: { inside: 14, ring: 6, tournament: 8, come: 5, staff: 4 },
};
