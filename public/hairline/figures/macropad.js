/**
 * Macropad: a 4 × 4 sculpted mechanical keycap tray. Moving the pointer
 * depresses the keycaps near it on springs with a smooth radial falloff and
 * brightens the key directly underneath. The back rows sit slightly higher
 * than the front like a real sculpted keyboard profile. The slider sets the
 * press radius, in keys.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rings, rrect, run,
  ringAt, unproj, spring, stepS, flatDot, mk, place, pointer, put, reflect,
  register, disposer, solid,
} = HL;

const COLS = 4, ROWS = 4, PITCH = 24, KEY = 19, TOP = 13.5, PAD = 10;
const EXT_X = COLS * PITCH, EXT_Y = ROWS * PITCH;
const CASE_H = 12, WELL_Z = 2, TRAVEL = 7.5;
const X0 = -PAD, Y0 = -PAD, X1 = EXT_X + PAD, Y1 = EXT_Y + PAD;

const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.45 ? 1 - (u / 0.45) * 0.62 : u <= 1 ? 0.38 - ((u - 0.45) / 0.55) * 0.28 : 0.1;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.82);
  fit(C, [[X0, Y0, -2], [X1, Y1, -2], [X1, Y0, CASE_H + 18], [X0, Y1, CASE_H + 18], [X0, Y0, CASE_H + 20]], 200, 170);
  const P = proj(C), front = facing(C);
  let R = value * PITCH, over = null;

  const g = mk("g", {}, svg);
  const [caseRing, caseInner] = rings(X0, Y0, X1, Y1, 10, 2.2);
  reflect(svg, g, P, front, caseRing, 0, 14);
  put(solid(g), prism(P, front, caseRing, caseInner, 0, CASE_H));

  // Subtle top bezel inset well outline (the recessed cavity the switches sit in).
  const [wellRing] = rings(-2, -2, EXT_X + 2, EXT_Y + 2, 5.5, 1);
  mk("path", { d: poly(ringAt(P, wellRing, CASE_H)), class: "nf lo" }, g);

  // Small rubber foot accent / USB-C notch on the far edge (-y face) as a quiet feature.
  const notchX = EXT_X / 2;
  const notch = rrect(notchX - 7, CASE_H * 0.32, notchX + 7, CASE_H * 0.64, 1.8, 4).map((q) => P(q.u, Y0, q.v));
  mk("path", { d: poly(notch), class: "nf lo" }, g);

  // Keys appended back to front (ascending i + j).
  const keys = [];
  for (let s = 0; s <= (COLS - 1) + (ROWS - 1); s++) {
    for (let i = 0; i < COLS; i++) {
      const j = s - i;
      if (j < 0 || j >= ROWS) continue;
      const cx = (i + 0.5) * PITCH, cy = (j + 0.5) * PITCH;
      // Sculpted profile: back rows (smaller j) sit higher than front rows, with a gentle diagonal wave.
      const rowLift = (ROWS - 1 - j) * 2.2;
      const wave = 1.6 * Math.sin((i + 0.6) * 0.9) * Math.cos((j + 0.4) * 0.6);
      const h0 = WELL_Z + 11.5 + rowLift + wave;
      const foot = rrect(cx - KEY / 2, cy - KEY / 2, cx + KEY / 2, cy + KEY / 2, 3.2, 5);
      const top = rrect(cx - TOP / 2, cy - TOP / 2, cx + TOP / 2, cy + TOP / 2, 2.6, 5);
      const inner = rrect(cx - TOP / 2 + 1.4, cy - TOP / 2 + 1.4, cx + TOP / 2 - 1.4, cy + TOP / 2 - 1.4, 1.4, 5);
      const el = solid(g);
      const dot = flatDot(el.g, C, 0.9, "dot off");
      keys.push({ i, j, cx, cy, h0, foot, top, inner, sp: spring(h0, { eps: 0.04 }), el, dot, drawn: NaN });
    }
  }

  // Hero rest key (row 2, col 2 -> i=1, j=1) holds the bright mark when at rest.
  const hero = keys.find((k) => k.i === 1 && k.j === 1) || keys[0];
  let active = hero;

  // Slightly depress the hero key at rest so the surface feels touched and composed.
  hero.h0 -= 2.4;
  hero.sp.x = hero.h0;
  hero.sp.t = hero.h0;

  function drawKey(k) {
    const h = Math.max(WELL_Z + 2.5, k.sp.x);
    if (h === k.drawn) return;
    k.drawn = h;
    const z0 = Math.max(WELL_Z, h - 10.5);
    const sil = poly(hull(ringAt(P, k.foot, z0).concat(ringAt(P, k.top, h))));
    const crease = open(ringAt(P, run(k.inner, front), h));
    put(k.el, { sil, crease });
    place(k.dot, P(k.cx, k.cy, h));
  }

  function paintMarks() {
    for (const k of keys) {
      const on = k === active;
      k.el.sil.classList.toggle("hi", on);
      k.dot.setAttribute("class", on ? "dot" : "dot off");
    }
  }

  const B = register(stage, (dt) => {
    let moving = false;
    for (const k of keys) {
      if (stepS(k.sp, dt)) moving = true;
      drawKey(k);
    }
    return moving;
  });
  bag.add(B.unregister);

  // Pick against each key's fixed rest height plane so moving caps cannot flicker the choice.
  function pick(sx, sy) {
    let best = null, bestD = Infinity;
    for (const k of keys) {
      const w = unproj(C, sx, sy, k.h0);
      const dx = Math.abs(w[0] - k.cx), dy = Math.abs(w[1] - k.cy);
      if (dx <= PITCH * 0.56 && dy <= PITCH * 0.56) {
        const d = Math.hypot(dx, dy);
        if (d < bestD) { bestD = d; best = k; }
      }
    }
    return best;
  }

  function retarget() {
    if (over) {
      const target = pick(over[0], over[1]);
      if (target) {
        active = target;
        const wx = target.cx, wy = target.cy;
        for (const k of keys) {
          const d = Math.hypot(k.cx - wx, k.cy - wy);
          k.sp.t = k.h0 - TRAVEL * falloff(d / R);
        }
        read.textContent = `key ${target.j + 1}·${target.i + 1}`;
      } else {
        const w = unproj(C, over[0], over[1], CASE_H);
        const inside = w[0] >= X0 && w[0] <= X1 && w[1] >= Y0 && w[1] <= Y1;
        if (!inside) {
          active = hero;
          for (const k of keys) k.sp.t = k.h0;
          read.textContent = "rest";
        }
      }
    } else {
      active = hero;
      for (const k of keys) k.sp.t = k.h0;
      read.textContent = "rest";
    }
    paintMarks();
    B.wake();
  }

  for (const k of keys) drawKey(k);
  paintMarks();

  bag.add(pointer(stage, {
    move: (p) => { over = p; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * PITCH; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "macropad",
  means: "A sculpted 4 × 4 mechanical keycap tray: keys depress around the pointer and the active cap lights up.",
  rules: [1, 3, 5, 9],
  range: [1.2, 2.2, 3.6],
  tour: [[156, 178], [202, 152], [244, 128], null],
  mount,
});
