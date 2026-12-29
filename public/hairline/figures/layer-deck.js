/**
 * Layer Deck: a rounded browser chassis split into four stacked UI slabs.
 * Pointer x scrubs the vertical gap between layers on a spring; pointer y
 * picks which slab takes the bright stroke, tested against the fixed rest
 * heights so moving slabs never flicker. The slider sets the max gap.
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, ringAt, rings, rrect, seg,
  spring, stepS, flatDot, mk, place, pointer, put, reflect, register, disposer, solid,
} = HL;

const W = 112, D = 78, THICK = 4.2, R = 9;
const REST_GAP = 14, MIN_GAP = 5;
const NAMES = ["base", "grid", "cards", "badge"];
const HERO = 2; // "cards" layer is bright at rest.

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let maxGap = value;

  const C = Cam(45, 0.5, 1.88);
  const topZ = 3 * 36 + THICK;
  fit(C, [
    [0, 0, -2], [W, D, -2], [W, 0, 0], [0, D, 0],
    [0, 0, topZ * 0.62], [W, D, topZ * 0.62],
  ], 200, 174);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [baseRing, baseInner] = rings(0, 0, W, D, R, 2.0);
  reflect(svg, g, P, front, baseRing, 0, 12);

  // Corner vertical guides painted behind the upper plates (rule 06).
  const guideCorners = [[10, 10], [W - 10, 10], [10, D - 10], [W - 10, D - 10]];
  const guides = guideCorners.map(() => mk("path", { class: "nf dash" }, g));

  // Build four layers back to front (bottom to top).
  const layers = [
    // 0: base viewport frame with window dots
    (() => {
      const grp = mk("g", {}, g);
      const sl = solid(grp);
      const dots = [0, 1, 2].map(() => flatDot(grp, C, 1.05, "dot off"));
      const bar = mk("path", { class: "nf lo" }, grp);
      return { name: NAMES[0], ring: baseRing, inner: baseInner, grp, sl, dots, bar, extras: "base" };
    })(),
    // 1: layout grid (sidebar + content well)
    (() => {
      const grp = mk("g", {}, g);
      const [ring, inner] = rings(4, 4, W - 4, D - 4, 6.5, 1.6);
      const sl = solid(grp);
      const side = rrect(12, 12, 34, D - 12, 3.2, 4);
      const main = rrect(41, 12, W - 12, D - 12, 3.2, 4);
      const sideEl = mk("path", { class: "nf lo" }, grp);
      const mainEl = mk("path", { class: "nf lo" }, grp);
      return { name: NAMES[1], ring, inner, grp, sl, side, main, sideEl, mainEl, extras: "grid" };
    })(),
    // 2: three project cards floating as one rounded plate
    (() => {
      const grp = mk("g", {}, g);
      const [ring, inner] = rings(10, 10, W - 10, D - 10, 6, 1.5);
      const sl = solid(grp);
      const cardRects = [0, 1, 2].map((k) => rrect(17 + k * 27, 19, 40 + k * 27, D - 19, 3, 4));
      const cardEls = cardRects.map(() => mk("path", { class: "nf lo" }, grp));
      const rules = mk("path", { class: "nf lo" }, grp);
      return { name: NAMES[2], ring, inner, grp, sl, cardRects, cardEls, rules, extras: "cards" };
    })(),
    // 3: compact floating header / action pill badge
    (() => {
      const grp = mk("g", {}, g);
      const [ring, inner] = rings(W - 58, 12, W - 8, 34, 6, 1.4);
      const sl = solid(grp);
      const dot = flatDot(grp, C, 1.15, "dot off");
      const line = mk("path", { class: "nf lo" }, grp);
      return { name: NAMES[3], ring, inner, grp, sl, dot, line, extras: "badge" };
    })(),
  ];

  // Rest vertical centers projected to screen y for flicker-free hit testing (rule 01).
  const restYs = layers.map((_, idx) => P(W / 2, D / 2, idx * REST_GAP + THICK)[1]);

  const gap = spring(REST_GAP, { k: 100, c: 18, m: 1, eps: 0.04 });
  let active = HERO, drawnGap = NaN;

  function drawAll(gv) {
    if (gv === drawnGap) return;
    drawnGap = gv;
    const zTop = 2 * gv;
    guides.forEach((el, k) => {
      const [x, y] = guideCorners[k];
      el.setAttribute("d", seg(P(x, y, THICK), P(x, y, zTop)));
    });
    layers.forEach((L, idx) => {
      const z0 = idx * gv, z1 = z0 + THICK;
      put(L.sl, prism(P, front, L.ring, L.inner, z0, z1));
      if (L.extras === "base") {
        L.dots.forEach((d, k) => place(d, P(15 + k * 6.5, 13, z1)));
        L.bar.setAttribute("d", open([P(10, 21, z1), P(W - 10, 21, z1)]));
      } else if (L.extras === "grid") {
        L.sideEl.setAttribute("d", poly(ringAt(P, L.side, z1)));
        L.mainEl.setAttribute("d", poly(ringAt(P, L.main, z1)));
      } else if (L.extras === "cards") {
        L.cardRects.forEach((rc, k) => L.cardEls[k].setAttribute("d", poly(ringAt(P, rc, z1))));
        L.rules.setAttribute("d", [0, 1, 2].map((k) =>
          seg(P(21 + k * 27, 46, z1), P(36 + k * 27, 46, z1)) +
          seg(P(21 + k * 27, 52, z1), P(32 + k * 27, 52, z1))).join(""));
      } else if (L.extras === "badge") {
        place(L.dot, P(W - 48, 23, z1));
        L.line.setAttribute("d", seg(P(W - 41, 23, z1), P(W - 18, 23, z1)));
      }
    });
  }

  function paintMarks() {
    layers.forEach((L, idx) => {
      const on = idx === active;
      L.sl.sil.classList.toggle("hi", on);
      if (L.extras === "base") {
        L.dots.forEach((d, k) => d.setAttribute("class", on && k === 0 ? "dot" : on ? "dot m" : "dot off"));
      } else if (L.extras === "grid") {
        L.sideEl.classList.toggle("hi", on);
      } else if (L.extras === "cards") {
        L.cardEls.forEach((el) => el.classList.toggle("hi", on));
      } else if (L.extras === "badge") {
        L.dot.setAttribute("class", on ? "dot" : "dot off");
      }
    });
  }

  const B = register(stage, (dt) => {
    const m = stepS(gap, dt);
    drawAll(gap.x);
    return m;
  });
  bag.add(B.unregister);

  let over = null;
  function update() {
    if (!over) {
      active = HERO;
      gap.t = REST_GAP;
      read.textContent = "rest";
    } else {
      const [sx, sy] = over;
      const t = clamp((sx - 70) / 260, 0, 1);
      gap.t = MIN_GAP + t * (maxGap - MIN_GAP);
      // Pick closest rest layer center y (rule 01).
      let best = 0, bestD = Infinity;
      for (let i = 0; i < restYs.length; i++) {
        const d = Math.abs(sy - restYs[i]);
        if (d < bestD) { bestD = d; best = i; }
      }
      active = best;
      read.textContent = layers[best].name;
    }
    paintMarks();
    B.wake();
  }

  drawAll(REST_GAP);
  paintMarks();

  bag.add(pointer(stage, {
    move: (p) => { over = p; update(); },
    leave: () => { over = null; update(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { maxGap = v; if (over) update(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "layer-deck",
  means: "Four stacked UI slabs in a browser chassis: x scrubs the gap, y picks the bright layer.",
  rules: [1, 3, 4, 6],
  range: [18, 28, 38],
  tour: [[120, 210], [285, 162], [200, 118], null],
  mount,
});
