/**
 * Mail Tray: a minimalist desktop letter tray holding a sealed envelope for
 * the contact section ("Contact Me"). Hovering lifts the envelope smoothly out
 * of the tray slot and opens its flap on springs, brightening the envelope and
 * seal dot. The slider sets the lift reach.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg,
  spring, stepS, disposer, mk, place, pointer, put, reflect, register, solid,
} = HL;

const TW = 96, TD = 40, TH = 15;
const EW = 80, EH = 54, EZ_REST = 8;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;

  const C = Cam(45, 0.5, 1.88);
  fit(C, [
    [-4, -4, -2], [TW + 4, TD + 4, -2],
    [TW + 4, -4, 0], [-4, TD + 4, 0],
    [8, TD * 0.5, EH + 38],
  ], 200, 174);
  const P = proj(C), front = facing(C);

  const outer = rrect(0, 0, TW, TD, 6, 6);
  const inner = rrect(3, 3, TW - 3, TD - 3, 3.6, 6);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);

  // Far half of the letter tray (painted behind the envelope).
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, TH)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, TH)), class: "nf" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), class: "nf lo" }, g);

  // Envelope group (sits inside the tray slot, upright).
  const envG = mk("g", {}, g);
  const envShape = fillet([[8, 0], [8 + EW, 0], [8 + EW, EH], [8, EH]], [2.2, 2.2, 3.4, 3.4]);
  const envBack = mk("path", { class: "lo" }, envG);
  const envFace = mk("path", { class: "sil" }, envG);
  const foldL = mk("path", { class: "nf lo" }, envG);
  const flapEl = mk("path", { class: "sil" }, envG);
  const rules = mk("path", { class: "nf lo" }, envG);
  const seal = mk("circle", { r: 2.1, class: "dot" }, envG);

  // Near half of the tray (painted in front of the envelope).
  const iF = LR(ringAt(P, run(inner, front), TH));
  const oT = LR(ringAt(P, run(outer, front), TH));
  const oB = LR(ringAt(P, run(outer, front), 0));
  const hx = TW / 2, onFront = (ring) => ring.map((q) => P(q.u, TD, q.v));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);
  // Subtle front thumb notch on the tray.
  mk("path", { d: poly(onFront(rrect(hx - 12, 5.5, hx + 12, 10.5, 2.4, 5))), class: "nf lo" }, g);

  const lift = spring(EZ_REST, { k: 100, c: 18, m: 1, eps: 0.04 });
  const flap = spring(14, { k: 100, c: 18, m: 1, eps: 0.04 });
  let drawnL = NaN, drawnF = NaN;

  function drawEnv(lz, angDeg) {
    if (lz === drawnL && angDeg === drawnF) return;
    drawnL = lz;
    drawnF = angDeg;
    const ey = TD * 0.44;
    const w = (u, v) => P(u, ey, v + lz);
    const wb = (u, v) => P(u, ey - 1.6, v + lz);

    envBack.setAttribute("d", poly(envShape.map((p) => wb(p[0], p[1]))));
    envFace.setAttribute("d", poly(envShape.map((p) => w(p[0], p[1]))));

    // Faint inner V crease toward the bottom corners of the face.
    foldL.setAttribute("d",
      seg(w(10, 4), w(8 + EW / 2, EH * 0.48)) +
      seg(w(8 + EW - 2, 4), w(8 + EW / 2, EH * 0.48))
    );

    // Subtle address lines peeking on the front face.
    rules.setAttribute("d",
      seg(w(20, 16), w(52, 16)) +
      seg(w(20, 22), w(46, 22))
    );

    // Hinged top flap swinging upward as angDeg increases.
    const a = rad(clamp(angDeg, 0, 145));
    const tipY = ey - Math.sin(a) * (EH * 0.46);
    const tipZ = EH + lz - Math.cos(a) * (EH * 0.46);
    const tip = P(8 + EW / 2, tipY, tipZ);
    const left = w(9, EH - 1);
    const right = w(8 + EW - 1, EH - 1);
    flapEl.setAttribute("d", poly([left, tip, right]));

    // Seal dot rides the flap tip.
    place(seal, tip);
  }

  function paint(on) {
    envFace.classList.toggle("hi", on);
    flapEl.classList.toggle("hi", on);
    seal.setAttribute("class", on ? "dot" : "dot m");
  }

  const B = register(stage, (dt) => {
    const m1 = stepS(lift, dt);
    const m2 = stepS(flap, dt);
    drawEnv(lift.x, flap.x);
    return m1 || m2;
  });
  bag.add(B.unregister);

  // Rest hit box on the envelope center (rule 01).
  const center = P(8 + EW / 2, TD * 0.44, EH * 0.55 + EZ_REST);

  let over = null;
  function update() {
    if (!over) {
      lift.t = EZ_REST;
      flap.t = 14;
      paint(false);
      read.textContent = "rest";
    } else {
      const dist = Math.hypot(over[0] - center[0], over[1] - center[1]);
      if (dist < 115) {
        const k = clamp(1 - dist / 115, 0, 1);
        lift.t = EZ_REST + k * reach;
        flap.t = 22 + k * 102;
        paint(true);
        read.textContent = k > 0.55 ? "open" : "draft";
      } else {
        lift.t = EZ_REST;
        flap.t = 14;
        paint(false);
        read.textContent = "rest";
      }
    }
    B.wake();
  }

  drawEnv(EZ_REST, 14);
  paint(false);

  bag.add(pointer(stage, {
    move: (p) => { over = p; update(); },
    leave: () => { over = null; update(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; if (over) update(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mail-tray",
  means: "A desktop letter tray with a sealed envelope: hovering lifts it out and opens the flap.",
  rules: [1, 3, 5, 6],
  range: [10, 18, 28],
  tour: [[148, 174], [202, 148], [248, 162], null],
  mount,
});
