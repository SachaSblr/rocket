import { chime, countdownWord, hit, play } from "./audio";
import { glow, random, scenery } from "./space";
export const stages = [
  "IDLE",
  "ASSEMBLY",
  "COUNTDOWN",
  "FLIGHT",
  "AGE_COUNTER",
  "FINALE",
] as const;
export type Screen = { stage: (typeof stages)[number]; value: number };
const age = Array.from(
    { length: 19 },
    (_, i) => 34 + 0.14 * i + 0.00105 * i ** 3,
  ),
  finish = age[18] + 1.65;
export function screen(t: number): Screen {
  if (t < 0) return { stage: "IDLE", value: 0 };
  if (t < 17)
    return {
      stage: "ASSEMBLY",
      value: [3, 6, 9, 12, 14, 17].findIndex((x) => x > t),
    };
  if (t < 25)
    return { stage: "COUNTDOWN", value: Math.max(0, 22 - Math.floor(t)) };
  if (t < 34) return { stage: "FLIGHT", value: 0 };
  if (t < finish)
    return { stage: "AGE_COUNTER", value: age.filter((x) => x <= t).length };
  return { stage: "FINALE", value: 0 };
}
const gold = ["#ffd873", "#fff8dc", "#ff8722", "#fff"],
  neon = ["#68eeff", "#477bff", "#ed79ff", "#fff7a5", "#fff"];
export function run(
  root: HTMLElement,
  clock: { current: number },
  change: (s: Screen) => void,
) {
  const [sky, horizon, stars, fx] = root.querySelectorAll("canvas"),
    c = stars.getContext("2d")!,
    p = fx.getContext("2d")!;
  let w = 0,
    h = 0,
    m = 0,
    request = 0,
    resizeTimer = 0,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    previous = performance.now(),
    last = -1,
    old = screen(-1),
    firework = 0;
  function resize() {
    w = innerWidth;
    h = innerHeight;
    m = Math.min(w, h);
    const d = Math.min(2, devicePixelRatio);
    for (const canvas of [stars, fx]) {
      canvas.width = w * d;
      canvas.height = h * d;
      canvas.getContext("2d")!.scale(d, d);
    }
    scenery(sky, false);
    scenery(horizon, true);
  }
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  }
  function move(e: PointerEvent) {
    mx = e.clientX / w - 0.5;
    my = e.clientY / h - 0.5;
  }
  function tilt(e: DeviceOrientationEvent) {
    if (e.gamma != null) {
      mx = e.gamma / 90;
      my = ((e.beta || 0) - 45) / 100;
    }
  }
  const R = random(293),
    dots = Array.from({ length: 510 }, (_, i) => ({
      x: R(),
      y: R(),
      z: R() * 0.86 + 0.14,
      r: i < 24 ? R() + 1 : R() + 0.25,
    }));
  type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    g: number;
    size: number;
    life: number;
    max: number;
    color: string;
    kind: string;
  };
  let particles: Particle[] = [];
  function burst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    speed: number,
    kind = "spark",
  ) {
    for (let i = 0; i < count; i++) {
      const angle = R() * 6.28,
        v = speed * (R() * 0.84 + 0.16),
        smoke = kind === "smoke",
        conf = kind === "conf",
        life = conf
          ? 5 + R() * 3
          : smoke
            ? 1 + R()
            : 0.35 + R() * (count > 60 ? 1.6 : 0.46);
      particles.push({
        x,
        y,
        vx: Math.sin(angle) * v,
        vy: smoke ? -R() * speed : conf ? 35 + R() * 80 : Math.cos(angle) * v,
        g: smoke ? -22 : conf ? 14 : count > 60 ? 89 : 280,
        size: smoke ? 10 + R() * 23 : conf ? 3 + R() * 4 : 1 + R() * 2.2,
        life,
        max: life,
        color: colors[Math.floor(R() * colors.length)],
        kind,
      });
    }
  }
  function flash(color: string, strength = 0.38) {
    root.animate(
      [
        { boxShadow: `inset 0 0 20vmax ${color}`, opacity: 1 },
        { boxShadow: "inset 0 0 0 transparent", opacity: 1 },
      ],
      { duration: 330 },
    );
    root
      .querySelector(".flash")
      ?.animate([{ background: color, opacity: strength }, { opacity: 0 }], {
        duration: 420,
      });
  }
  function shake(s: number) {
    root
      .querySelector(".ship")
      ?.animate(
        [
          {
            translate: `${s}px 1px`,
            filter: `drop-shadow(${s}px 0 #ff543c) drop-shadow(-${s}px 0 #15caff)`,
          },
          { translate: `-${s}px -2px` },
          { translate: `${s * 0.6}px 2px` },
          { translate: "0 0" },
        ],
        { duration: 310 },
      );
  }
  function wave(x: number, y: number) {
    const el = root.querySelector<HTMLElement>(".wave")!;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.animate(
      [
        { transform: "scale(.05)", opacity: 0.85 },
        { transform: "scale(4)", opacity: 0 },
      ],
      { duration: 690 },
    );
  }
  function tick(now: number) {
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    const t = clock.current ? (now - clock.current) / 1000 : -1,
      s = screen(t),
      { stage, value } = s,
      idle = t < 0,
      final = stage === "FINALE",
      flying = t >= 25 && !final,
      ship = Math.min(h * 0.77, w * 1.35),
      center = h * 0.49;
    px += (mx - px) * 0.04;
    py += (my - py) * 0.04;
    sky.style.translate = `${px * 11}px ${py * 11}px`;
    horizon.style.translate = `${px * 21}px ${py * 16}px`;
    if (stage !== old.stage || value !== old.value) {
      change(s);
      if (idle) {
        particles = [];
        firework = 0;
      }
      if (stage === "COUNTDOWN") {
        flash(value ? "#7ccaff" : "#ffbd74", value ? 0.2 : 0.7);
        shake(6 - value);
        if (value) {
          countdownWord(value);
          play(750, 750, 0.29, 0.49);
        }
        else {
          wave(w / 2, h * 0.82);
          play(72, 27, 6, 0.74, "triangle", 0, 1);
          play(350, 1000, 6, 1.3, "noise", 0, 0.85);
        }
      }
      if (stage === "AGE_COUNTER") {
        const end = value === 19;
        play(340 + value * 32, 360 + value * 32, 0.46, 0.32);
        flash(end ? "#fff1ad" : "#8edaff", end ? 1 : 0.16);
        burst(
          w * 0.67,
          h * 0.48,
          end ? 510 : 35,
          end ? [...gold, ...neon] : neon,
          end ? m * 0.84 : 141,
        );
        if (end) {
          chime();
          hit(true);
          wave(w * 0.67, h * 0.48);
        }
      }
      if (final) {
        flash("#fff7ce", 0.93);
        chime();
      }
      old = s;
    }
    const at = (a: number) => last < a && t >= a;
    if (t >= 0 && t < 17.2) {
      if (at(0)) play(90, 260, 1.65, 0.34, "triangle");
      for (let i = 0; i < 7; i++)
        if (at(1.14 + i * 0.25)) {
          hit();
          shake(2);
          play(6600, 2100, 0.4, 0.21, "noise");
          for (const k of [-1, 1])
            burst(
              w / 2 + k * ship * 0.1,
              center + ship * (0.28 - i * 0.0875),
              22,
              ["white", "#b7ebff"],
              152,
            );
        }
      for (let i = 0; i < 3; i++) {
        if (at(3.65 + i * 0.72)) {
          hit();
          play(155, 490, 0.5, 0.13, "sawtooth");
          for (let j = -1; j <= 1; j++)
            burst(
              w / 2 + j * ship * 0.09,
              center + ship * (0.235 - i * 0.18),
              15,
              gold,
              92,
            );
        }
        if (at(6.8 + i * 0.72)) {
          hit(true);
          shake(3);
          play(2120, 660, 0.73, 0.4, "noise");
          const x = w / 2 + ship * [-0.083, 0.083, 0][i];
          wave(x, center + 0.32 * ship);
          burst(x, center + 0.32 * ship, 24, ["#c8e7ff"], 87, "smoke");
        }
      }
      if (at(9)) play(70, 65, 3.4, 0.21, "triangle");
      for (let i = 0; i < 6; i++)
        if (at(9.65 + i * 0.4)) play(470 + 110 * i, 690 + 110 * i, 0.16);
      for (let i = 0; i < 2; i++) {
        if (at(12 + i * 0.8)) play(550, 2300, 0.6, 0.28, "noise");
        if (at(12.5 + i * 0.8)) hit();
      }
      if (at(14)) play(2200, 660, 2.2, 0.12);
      if (at(16.32)) chime();
    }
    last = t;
    c.clearRect(0, 0, w, h);
    p.clearRect(0, 0, w, h);
    if (idle || t > 24) {
      const speed = flying ? Math.min(2, (t - 24) * 0.19) : 0.004;
      for (const [i, d] of dots.entries()) {
        d.y = (d.y + dt * speed * d.z) % 1;
        const x = d.x * w + d.z * px * 38,
          y = d.y * h + d.z * py * 34,
          r = d.r;
        c.globalAlpha = 0.68 + Math.sin(now * 0.0019 + i) * 0.28;
        c.fillStyle = i % 4 ? "#fff" : "#85beff";
        if (flying) {
          c.fillRect(x, y, r, 1 + speed * speed * d.z * 21);
        } else {
          if (i < 24) {
            glow(c, x, y, r * 8, i % 3 ? "#5599ff99" : "#bc9aff88");
            c.fillRect(x - 0.43, y - r * 4, 0.86, r * 8);
            c.fillRect(x - r * 4, y - 0.43, r * 8, 0.86);
          }
          c.beginPath();
          c.arc(x, y, r * 0.84, 0, 7);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      if (idle) {
        for (let i = 0; i < 3; i++) {
          const q = (now * 0.00005 + i * 0.345) % 1,
            x = w * (1.1 - q * 1.3),
            y = h * (0.02 + q * 0.64 + i * 0.1),
            len = m * 0.158,
            g = c.createLinearGradient(x, y, x + len, y - len * 0.46);
          g.addColorStop(0, "#c6eaff");
          g.addColorStop(0.1, "#75bfffaa");
          g.addColorStop(1, "#4877ff00");
          c.strokeStyle = g;
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + len, y - len * 0.46);
          c.stroke();
          glow(c, x, y, 4, "#abe3ff");
        }
      }
    }
    if (t >= 22 && t < 24.4) {
      const y = center + ship * 0.428 - (t - 22) ** 2 * h * 0.24;
      burst(w / 2 + (R() - 0.5) * ship * 0.23, y, 5, gold, 140);
      if (t < 23.55)
        burst(
          w / 2 + (R() - 0.5) * m * 0.53,
          h * 0.9,
          5,
          ["#b5c3d3", "#ebdbc1"],
          165,
          "smoke",
        );
    }
    if (final) {
      if (t > firework) {
        const x = w * (R() * 0.85 + 0.075),
          y = h * (0.07 + R() * 0.18);
        burst(x, y, 99, R() > 0.5 ? gold : neon, m * 0.26);
        play(432, 100, 0.71, 0.41, "noise");
        firework = t + 0.48 + R() * 0.81;
      }
      if (R() < dt * 23) burst(R() * w, -6, 1, [...gold, ...neon], 28, "conf");
    }
    particles = particles.filter((a) => {
      a.life -= dt;
      if (a.life <= 0) return false;
      a.vy += a.g * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      const f = a.life / a.max;
      p.globalAlpha = f;
      p.fillStyle = a.color;
      if (a.kind === "smoke") {
        p.globalAlpha = 0.39 * f;
        glow(p, a.x, a.y, a.size * (3 - f) * 1.7, a.color);
      } else if (a.kind === "conf") {
        p.save();
        p.translate(a.x, a.y);
        p.rotate(a.life * 3);
        p.fillRect(0, 0, a.size * Math.cos(a.life * 7), a.size * 1.6);
        p.restore();
      } else {
        p.strokeStyle = a.color;
        p.lineWidth = a.size;
        p.beginPath();
        p.moveTo(a.x, a.y);
        p.lineTo(a.x - a.vx * 0.04, a.y - a.vy * 0.04);
        p.stroke();
        p.fillRect(a.x, a.y, a.size, a.size);
      }
      return true;
    });
    p.globalAlpha = 1;
    request = requestAnimationFrame(tick);
  }
  request = requestAnimationFrame(() => {
    resize();
    tick(performance.now());
  });
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", move);
  window.addEventListener("deviceorientation", tilt);
  return () => {
    cancelAnimationFrame(request);
    clearTimeout(resizeTimer);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("deviceorientation", tilt);
  };
}
