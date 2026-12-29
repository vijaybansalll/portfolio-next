/**
 * Career Steps: five ascending rounded milestone plinths on a base plate for
 * the work experience section ("Worked at reputed firm"). Hovering a step lifts
 * it clear while the other steps settle softly, staggered outward from the
 * hovered step on the 700ms lift curve. The slider sets the stagger, in ms.
 */
const {
  Cam, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg,
  tdone, tset, tval, tween, disposer, flatDot, mk, place, pointer, put, reflect, register, solid,
} = HL;

const N = 5, SW = 26, SD = 36, GAP = 4, STEP_H = 11, LIFT = 12;
const TOTAL_X = N * SW + (N - 1) * GAP;
const HERO = 4; // Most recent role (step 5) stands proud at rest.

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.54);
  const topZ = N * STEP_H + LIFT + 4;
  fit(C, [
    [-8, -10, -2], [TOTAL_X + 8, SD + 10, -2],
    [TOTAL_X + 8, -10, 0], [-8, SD + 10, 0],
    [TOTAL_X - 10, SD * 0.5, topZ],
  ], 200, 174);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [baseRing, baseInner] = rings(-8, -10, TOTAL_X + 8, SD + 10, 8, 2.0);
  reflect(svg, g, P, front, baseRing, 0, 14);
  put(solid(g), prism(P, front, baseRing, baseInner, 0, 4.5));

  // Quiet base track line running along the front edge.
  mk("path", { d: seg(P(2, SD + 4, 4.5), P(TOTAL_X - 2, SD + 4, 4.5)), class: "nf lo" }, g);

  // Build steps back to front (ascending x).
  const steps = [];
  for (let i = 0; i < N; i++) {
    const x0 = i * (SW + GAP), x1 = x0 + SW;
    const h0 = 4.5 + (i + 1) * STEP_H;
    const [ring, inner] = rings(x0, 0, x1, SD, 4.8, 1.3);
    const grp = mk("g", {}, g);
    const sl = solid(grp);
    const mark = mk("path", { class: "nf lo" }, grp);
    const dot = flatDot(grp, C, 1.15, "dot off");
    steps.push({ i, x0, x1, cx: (x0 + x1) / 2, h0, ring, inner, sl, mark, dot, h: tween(h0) });
  }

  // Static hit centers projected from each step's REST top (rule 01).
  const restCenters = steps.map((st) => P(st.cx, SD * 0.5, st.h0 * 0.65));

  function drawStep(st, height) {
    put(st.sl, prism(P, front, st.ring, st.inner, 4.5, height));
    st.mark.setAttribute("d", seg(P(st.x0 + 6, SD - 12, height), P(st.x1 - 6, SD - 12, height)));
    place(st.dot, P(st.cx, 11, height));
  }

  function paintMarks(hiIdx) {
    steps.forEach((st, i) => {
      const on = i === hiIdx;
      st.sl.sil.classList.toggle("hi", on);
      st.dot.setAttribute("class", on ? "dot" : "dot off");
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    steps.forEach((st) => {
      drawStep(st, tval(st.h, now));
      if (!tdone(st.h, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function hit([sx, sy]) {
    let best = -1, bestD = 34;
    for (let i = 0; i < N; i++) {
      const dx = sx - restCenters[i][0];
      const dy = sy - restCenters[i][1];
      const d = Math.hypot(dx * 0.85, dy * 0.65);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    steps.forEach((st, i) => {
      const delay = Math.abs(i - from) * stag;
      const target = a < 0 ? st.h0 : i === a ? st.h0 + LIFT : st.h0 - 2.5;
      tset(st.h, target, now, delay);
    });
    paintMarks(a >= 0 ? a : HERO);
    read.textContent = a < 0 ? "rest" : `step ${a + 1}`;
    B.wake();
  }

  steps.forEach((st) => drawStep(st, st.h0));
  paintMarks(HERO);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "career-steps",
  means: "Five ascending milestone plinths: hovering raises a role while neighbouring steps settle.",
  rules: [1, 2, 5, 8],
  range: [0, 45, 95],
  tour: [[146, 152], [202, 166], [256, 180], null],
  mount,
});
