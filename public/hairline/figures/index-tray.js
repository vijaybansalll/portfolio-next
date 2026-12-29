/**
 * Index Tray: seven tabbed project cards in a slanted rounded desk tray.
 * Hovering a card stands it upright and lifts it clear while its neighbours
 * part outward, staggered from the pointer on the 700ms lift curve. Each card
 * carries a preview frame and ruled summary lines, plus its index punched on
 * the tab. The slider sets the stagger, in ms.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register,
} = HL;

const N = 7, W = 90, H = 56, G = 15, TW = 24, TH = 7.5, TABS = [7, 33, 59], TK = 1.5;
const REST = -12, BACK = -24, FWD = 20, LIFT = 17, REST_HERO_LIFT = 4.5;
const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 20, WR = 6.5, WT = 2.4;
const HERO = 3; // Center card (number 04) carries the rest mark.

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function tray(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH));
  const oT = LR(ringAt(P, run(outer, front), WH));
  const oB = LR(ringAt(P, run(outer, front), 0));
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 12, 6.5, hx + 12, 12.5, 3, 5))), "nf"],
    [poly(onFront(rrect(hx - 10.2, 8, hx + 10.2, 11, 1.5, 5))), "nf lo"],
  ];
  return { far, near };
}

function cardSpec(i) {
  const n = N - i, t0 = TABS[(N - 1 - i) % 3];
  const shape = fillet(
    [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
    [1, 1, 3.2, 1.8, 2.4, 2.4, 1.8, 3.2],
  );
  // Small rounded preview thumbnail rectangle inside the card face.
  const thumb = rrect(7, H - 35, 34, H - 15, 2.2, 4);
  return { n, t0, shape, thumb };
}

function pose(P, i, t0, shape, thumb, th, lift) {
  const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
  const w = (u, v) => P(u, yb + v * s, v * c + lift);
  const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
  const punch = [];
  for (let k = 0; k < N; k++) punch.push(w(t0 + TW / 2 + (k - (N - 1) / 2) * 2.7, H + TH / 2));
  return {
    back: poly(shape.map((p) => wb(p[0], p[1]))),
    face: poly(shape.map((p) => w(p[0], p[1]))),
    head: seg(w(7, H - 9), w(W - 7, H - 9)),
    thumb: poly(thumb.map((q) => w(q.u, q.v))),
    rules: [H - 18, H - 25, H - 32, H - 41].map((v, idx) =>
      seg(w(idx < 3 ? 40 : 7, v), w(W - (idx === 2 ? 18 : 7), v))).join(""),
    punch,
  };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.56);
  fit(C, [[X0, Y0, 0], [X1, Y1, -6], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT]], 200, 168);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6);
  const inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = tray(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const cards = [];
  for (let i = 0; i < N; i++) {
    const { n, t0, shape, thumb } = cardSpec(i);
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp);
    const face = mk("path", { class: "sil" }, grp);
    const head = mk("path", { class: "nf" }, grp);
    const thumbEl = mk("path", { class: "nf lo" }, grp);
    const rules = mk("path", { class: "nf lo" }, grp);
    const punch = [];
    for (let k = 0; k < N; k++) punch.push(mk("circle", { r: 0.95, class: "dot off" }, grp));
    const z0 = i === HERO ? REST_HERO_LIFT : 0;
    cards.push({ n, t0, shape, thumb, back, face, head, thumbEl, rules, punch, a: tween(REST), z: tween(z0) });
  }

  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  // Static oblique hit bands along resting top edges (rule 01).
  const top = (i) => P(W / 2, i * G + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];

  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const s = (qx * ex[1] - qy * ex[0]) / det;
    const r = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(r) > HALF || s < -0.6 || s > N + 0.6) return -1;
    return clamp(Math.round(s), 0, N - 1);
  }

  function draw(i, th, lift) {
    const cd = cards[i], q = pose(P, i, cd.t0, cd.shape, cd.thumb, th, lift);
    cd.back.setAttribute("d", q.back);
    cd.face.setAttribute("d", q.face);
    cd.head.setAttribute("d", q.head);
    cd.thumbEl.setAttribute("d", q.thumb);
    cd.rules.setAttribute("d", q.rules);
    cd.punch.forEach((el, k) => place(el, q.punch[k]));
  }

  function paintMarks(hiIdx) {
    cards.forEach((cd, i) => {
      const hi = i === hiIdx;
      cd.face.classList.toggle("hi", hi);
      cd.head.classList.toggle("hi", hi);
      cd.thumbEl.classList.toggle("hi", hi);
      cd.punch.forEach((el, k) => {
        el.setAttribute("class", k === cd.n - 1 ? (hi ? "dot" : "dot m") : "dot off");
      });
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    cards.forEach((cd, i) => {
      draw(i, tval(cd.a, now), tval(cd.z, now));
      if (!tdone(cd.a, now) || !tdone(cd.z, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  const caption = (a) => (a < 0 ? "rest" : `card ${String(N - a).padStart(2, "0")}`);

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    cards.forEach((cd, i) => {
      const delay = Math.abs(i - from) * stag;
      const th = a < 0 ? REST : i < a ? BACK : i > a ? FWD : 0;
      const z = a < 0 ? (i === HERO ? REST_HERO_LIFT : 0) : a === i ? LIFT : 0;
      tset(cd.a, th, now, delay);
      tset(cd.z, z, now, delay);
    });
    paintMarks(a >= 0 ? a : HERO);
    read.textContent = caption(a);
    B.wake();
  }

  paintMarks(HERO);
  cards.forEach((cd, i) => draw(i, REST, i === HERO ? REST_HERO_LIFT : 0));

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "index-tray",
  means: "Seven tabbed project cards in a tray: hovering lifts one upright while its neighbours fan away in turn.",
  rules: [1, 2, 8, 10],
  range: [0, 45, 95],
  tour: [[168, 168], [202, 134], [250, 118], null],
  mount,
});
