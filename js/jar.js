/* 瓶の中のマーク：物理演算（Matter.js）。マークの形どおりにぶつかり、摩擦で止まり、重力で落ちる。
   画面の勢いの変化が中身全体に伝わる。ゆっくり動かすだけでは動かない。見えている間だけ計算する */
(() => {
  const nav0 = performance.now() + 400;
  const X = window.Matter;
  if (!X) return;
  const { Engine, Bodies, Body, Composite, Vertices } = X,
    Z = 4,
    SUK = 0.0945,
    RM = matchMedia('(prefers-reduced-motion:reduce)');
  const HU = {
    s: [-10, 4, -9.69, 2.17, -7.63, -1.31, 0, -10, 7.63, -1.31, 9.69, 2.17, 10, 4, 9.74, 5.69, 7.96, 7.91, 4, 12, -4, 12, -9.02, 6.99, -9.74, 5.69],
    h: [
      -11, -4, -10.65, -6.05, -9.7, -7.68, -8.31, -8.83, -6.62, -9.44, 6.62, -9.44, 8.31, -8.83, 9.7, -7.68, 10.65, -6.05, 11, -4, 10.69, -1.84, 9.84, 0.17, 7,
      3.88, 0, 11, -7, 3.88, -9.84, 0.17, -10.69, -1.84,
    ],
    d: [-8.5, 0, 0, -12, 8.5, 0, 0, 12],
    c: [
      -10.34, 2.51, -9.79, -0.18, -4.45, -8.94, -3.36, -10.02, -1.87, -10.74, 0, -11, 1.87, -10.74, 3.36, -10.02, 5.14, -7.62, 9.79, -0.18, 10.34, 2.51, 9.27,
      5.29, 4, 12, -4, 12, -9.27, 5.29,
    ],
  };
  /* 瓶の内側（角は丸い）を、外に厚みのある壁で囲む */
  const wall = () => {
    const L = 37,
      R = 123,
      T = 45.5,
      B = 139.5,
      C = 17,
      p = [
        [L + 12, T],
        [L, T + 12],
        [L, B - C],
      ];
    for (let k = 1; k < 5; k++) {
      const t = ((k / 5) * Math.PI) / 2;
      p.push([L + C - C * Math.cos(t), B - C + C * Math.sin(t)]);
    }
    p.push([L + C, B]);
    const q = p.concat(
      p
        .slice()
        .reverse()
        .map(([x, y]) => [L + R - x, y]),
    );
    return q.map((a, i) => {
      const b = q[(i + 1) % q.length],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy),
        w = 22;
      return Bodies.rectangle(((a[0] + b[0]) / 2 - ((dy / l) * w) / 2) * Z, ((a[1] + b[1]) / 2 + ((dx / l) * w) / 2) * Z, (l + 3) * Z, w * Z, {
        isStatic: true,
        angle: Math.atan2(dy, dx),
        friction: 0.4,
        restitution: 0.12,
      });
    });
  };
  const J = [...document.querySelectorAll('g.jar')].filter((g) => g.querySelector('[data-b]')).map((g) => ({ g, on: false, ready: false, still: 99, wait: 0 }));
  const draw = (j) => {
    for (const b of j.b) {
      const c = Math.cos(b.o.angle),
        s = Math.sin(b.o.angle),
        x = (b.o.position.x - (b.cx * c - b.cy * s)) / Z,
        y = (b.o.position.y - (b.cx * s + b.cy * c)) / Z;
      b.e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(b.o.angle * 57.2958).toFixed(1)})`);
    }
  };
  const make = (j) => {
    j.ready = true;
    j.eng = Engine.create({ positionIterations: 10, velocityIterations: 8 });
    j.eng.gravity.scale = 0.0055;
    j.b = [...j.g.querySelectorAll('[data-b]')].map((e) => {
      const m = e
          .getAttribute('transform')
          .match(/-?[\d.]+/g)
          .map(Number),
        k = +e.dataset.b * SUK * Z,
        h = HU[e.dataset.s],
        v = [];
      for (let i = 0; i < h.length; i += 2) v.push({ x: h[i] * k, y: h[i + 1] * k });
      const c = Vertices.centre(v),
        a = m[2] / 57.2958;
      const o = Body.create({
        position: { x: 0, y: 0 },
        vertices: v,
        friction: 0.35,
        frictionStatic: 0.7,
        frictionAir: 0.006,
        restitution: 0.12,
        slop: 0.3,
        density: 0.002,
      });
      Body.setPosition(o, { x: m[0] * Z + c.x * Math.cos(a) - c.y * Math.sin(a), y: m[1] * Z + c.x * Math.sin(a) + c.y * Math.cos(a) });
      Body.setAngle(o, a);
      return { e, o, cx: c.x, cy: c.y };
    });
    Composite.add(j.eng.world, wall().concat(j.b.map((b) => b.o)));
    for (let i = 0; i < 20; i++) Engine.update(j.eng, 16.667);
    draw(j);
  };
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        const j = J.find((j) => j.g.ownerSVGElement === e.target);
        j.on = e.isIntersecting;
        if (j.on && !j.ready && !RM.matches) make(j);
      }),
    { rootMargin: '120px 0px' },
  );
  J.forEach((j) => io.observe(j.g.ownerSVGElement));
  /* 画面の速さ（1コマのpx）を、中身に伝わる勢いに直す。遅いうちは0、速くても頭打ち */
  const push = (s) => Math.sign(s) * 5.4 * Math.tanh(Math.max(0, Math.abs(s) - 2.5) / 22);
  let sy = scrollY,
    u = 0,
    f = 0,
    raf = 0,
    last = 0;
  const step = (j, df) => {
    const F = Math.abs(f);
    let n = 0;
    for (const b of j.b) n += Math.abs(b.o.velocity.y) < 3 ? 1 : 0;
    /* 動かし続けている間は、中身が底に落ちるたびに、瓶ごと揺すられてまとめて浮く */
    const up = F > 0.35 && n >= j.b.length * 0.7 && --j.wait < 0;
    if (up) j.wait = 5;
    if (up || Math.abs(df) > 0.01)
      for (const b of j.b) {
        const v = b.o.velocity;
        let y = v.y + (df < 0 ? df * 0.62 : df) * Z;
        if (up) y = Math.min(y, -F * Z * (0.78 + Math.random() * 0.22));
        Body.setVelocity(b.o, { x: v.x + (up ? (Math.random() - 0.5) * F * 0.8 : 0), y: Math.max(y, -22) });
      }
    Engine.update(j.eng, 16.667);
    let mv = 0;
    for (const b of j.b) mv = Math.max(mv, Math.hypot(b.o.velocity.x, b.o.velocity.y), Math.abs(b.o.angularVelocity) * 30);
    return mv;
  };
  const run = (t) => {
    raf = 0;
    const n = last ? Math.min(3, Math.max(1, Math.round((t - last) / 16.7))) : 1;
    last = t;
    const d = (scrollY - sy) / n;
    sy = scrollY;
    let busy = false;
    for (let k = 0; k < n; k++) {
      const z = performance.now() < nav0;
      u = z ? 0 : u + (d - u) * 0.4;
      const g = push(u),
        df = z ? 0 : g - f;
      f = g;
      if (Math.abs(u) > 0.05) busy = true;
      for (const j of J)
        if (j.on && j.ready && (j.still < 20 || f)) {
          j.c = f ? 0 : (j.c || 0) + 1;
          j.still = step(j, df) < 0.5 && !f ? j.still + 1 : 0;
          if (j.c > 130) j.still = 99;
        }
    }
    for (const j of J)
      if (j.on && j.ready && j.still < 20) {
        busy = true;
        draw(j);
      }
    if (busy) raf = requestAnimationFrame(run);
    else {
      last = 0;
      u = f = 0;
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (RM.matches || !J.some((j) => j.on)) {
        sy = scrollY;
        return;
      }
      J.forEach((j) => j.on && !j.ready && make(j));
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(run);
      }
    },
    { passive: true },
  );
})();
