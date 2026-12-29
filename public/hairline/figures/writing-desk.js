/**
 * Writing Desk: an open notebook with five fanned note sheets for the blog
 * section ("Sharing knowledge as I learn"). Moving the pointer over the right
 * page stack lifts the chosen sheet clear while neighbouring sheets lean
 * slightly outward, staggered from the pointer on the 700ms lift curve. The
 * slider sets the stagger, in ms.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, put, reflect, register, solid,
} = HL;

const N = 5, PW = 62, PH = 82, SPINE = 0, G = 4.2, LIFT = 13, REST_HERO_LIFT = 3.5;
const HERO = 2; // Center sheet (page 03) carries the rest mark.
const COVER_Z = 5.5;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.82);
  fit(C, [
    [-PW - 8, -8, -2], [PW + 20, PH + 8, -2], [PW + 20, -8, 0], [-PW - 8, PH + 8, 0],
    [0, 0, COVER_Z + LIFT + 14], [PW, PH * 0.5, COVER_Z + LIFT + 10],
  ], 200, 174);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);

  // Full leather/hardcover base lying flat under both sides.
  const [baseRing, baseInner] = rings(-PW - 6, -6, PW + 6, PH + 6, 7, 1.8);
  reflect(svg, g, P, front, baseRing, 0, 12);
  put(solid(g), prism(P, front, baseRing, baseInner, 0, COVER_Z));

  // Spine crease channel down the middle.
  mk("path", { d: seg(P(-2.5, -2, COVER_Z), P(-2.5, PH + 2, COVER_Z)) + seg(P(2.5, -2, COVER_Z), P(2.5, PH + 2, COVER_Z)), class: "nf lo" }, g);

  // Left fixed page block with quiet ruled note lines.
  const [leftRing, leftInner] = rings(-PW - 1, -1, -3, PH + 1, 4, 1.2);
  put(solid(g), prism(P, front, leftRing, leftInner, COVER_Z, COVER_Z + 4.5));
  const leftLines = [16, 26, 36, 46, 56, 66].map((y, idx) =>
    seg(P(-PW + 8, y, COVER_Z + 4.5), P(idx === 5 ? -26 : -12, y, COVER_Z + 4.5))).join("");
  mk("path", { d: leftLines, class: "nf lo" }, g);

  // Fanned stack of N right-hand note sheets, painted bottom to top.
  const pages = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g);
    const face = mk("path", { class: "sil" }, grp);
    const edge = mk("path", { class: "nf lo" }, grp);
    const rules = mk("path", { class: "nf lo" }, grp);
    const dot = mk("circle", { r: 1.05, class: "dot off" }, grp);
    const shape = rrect(2, 0, PW, PH, 3.6, 5);
    const z0 = i === HERO ? REST_HERO_LIFT : 0;
    pages.push({
      i, shape, face, edge, rules, dot,
      lift: tween(z0),
      tilt: tween(i * 2.1),
    });
  }

  // Pen resting gently along the right edge of the cover.
  const penX0 = PW + 13, penX1 = PW + 18.5;
  const [penRing, penInner] = rings(penX0, 12, penX1, PH - 10, 2.7, 0.9);
  put(solid(g), prism(P, front, penRing, penInner, 0, 5.2));
  mk("path", { d: seg(P((penX0 + penX1) / 2, 24, 5.2), P((penX0 + penX1) / 2, 34, 5.2)), class: "nf lo" }, g);

  // Fixed rest hit bands along the right page sheet edges (rule 01).
  const centers = pages.map((_, i) => P(PW * 0.52, PH * 0.45, COVER_Z + 2 + i * G));

  function drawPage(pg, liftVal, tiltDeg) {
    const s = Math.sin(rad(tiltDeg)), c = Math.cos(rad(tiltDeg));
    const baseZ = COVER_Z + 2 + pg.i * G + liftVal;
    const w = (u, v) => P(u * c, v, baseZ + u * s);
    pg.face.setAttribute("d", poly(pg.shape.map((q) => w(q.u, q.v))));
    pg.edge.setAttribute("d", seg(w(6, 12), w(PW - 8, 12)));
    pg.rules.setAttribute("d", [24, 34, 44, 54, 64].map((v, idx) =>
      seg(w(8, v), w(idx === 4 ? PW - 22 : PW - 8, v))).join(""));
    place(pg.dot, w(PW - 10, 12));
  }

  function paintMarks(hiIdx) {
    pages.forEach((pg, i) => {
      const on = i === hiIdx;
      pg.face.classList.toggle("hi", on);
      pg.edge.classList.toggle("hi", on);
      pg.dot.setAttribute("class", on ? "dot" : "dot off");
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    pages.forEach((pg) => {
      drawPage(pg, tval(pg.lift, now), tval(pg.tilt, now));
      if (!tdone(pg.lift, now) || !tdone(pg.tilt, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function hit([sx, sy]) {
    // Check right notebook half bounds on cover plane first.
    let best = -1, bestD = 32;
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(sx - centers[i][0], sy - centers[i][1]);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    pages.forEach((pg, i) => {
      const delay = Math.abs(i - from) * stag;
      const targetLift = a < 0 ? (i === HERO ? REST_HERO_LIFT : 0) : i === a ? LIFT : i > a ? 6 : 0;
      const targetTilt = a < 0 ? i * 2.1 : i === a ? 9.5 : i > a ? 14 + (i - a) * 1.6 : 0.8 * i;
      tset(pg.lift, targetLift, now, delay);
      tset(pg.tilt, targetTilt, now, delay);
    });
    paintMarks(a >= 0 ? a : HERO);
    read.textContent = a < 0 ? "rest" : `page 0${a + 1}`;
    B.wake();
  }

  pages.forEach((pg) => drawPage(pg, pg.i === HERO ? REST_HERO_LIFT : 0, pg.i * 2.1));
  paintMarks(HERO);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "writing-desk",
  means: "An open notebook of five fanned sheets: hovering lifts a note page while neighbouring sheets part.",
  rules: [1, 2, 5, 8],
  range: [0, 40, 90],
  tour: [[204, 152], [192, 136], [182, 118], null],
  mount,
});
