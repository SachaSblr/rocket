export function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const rand = random(120),
  field = Float32Array.from({ length: 65536 }, rand);
function noise(x: number, y: number) {
  let a = Math.floor(x),
    b = Math.floor(y);
  x -= a;
  y -= b;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  const i = a + b * 256;
  return (
    (field[i & 65535] * (1 - x) + field[(i + 1) & 65535] * x) * (1 - y) +
    (field[(i + 256) & 65535] * (1 - x) + field[(i + 257) & 65535] * x) * y
  );
}
function cloud(x: number, y: number, n = 7) {
  let f = 0,
    s = 0.53;
  for (let i = 0; i < n; i++) {
    f += noise(x, y) * s;
    const z = x * 1.74 + y * 1.1;
    y = y * 1.74 - x * 1.1;
    x = z;
    s *= 0.5;
  }
  return f;
}
export function glow(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  scale = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, scale);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
export function scenery(canvas: HTMLCanvasElement, foreground: boolean) {
  const d = Math.min(1.6, 1850 / innerWidth, devicePixelRatio),
    w = (canvas.width = Math.round(innerWidth * d)),
    h = (canvas.height = Math.round(innerHeight * d)),
    c = canvas.getContext("2d")!,
    img = c.createImageData(w, h),
    data = img.data,
    R = random(37),
    m = Math.min(w, h * 1.65),
    mobile = w < h * 0.95;
  const cx = w * (mobile ? 0.18 : 0.141),
    cy = h * (mobile ? 0.235 : 0.257),
    r = m * (mobile ? 0.125 : 0.069),
    earth = (w * w) / (0.83 * h) + h * 0.75,
    base = h * 0.795;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h,
        k = (j * w + i) * 4,
        dx = i - w / 2;
      let red = 0,
        g = 0,
        b = 0,
        a = 255;
      if (!foreground) {
        const u = (i / m) * 4,
          v = (j / m) * 4,
          F = cloud(u + 7, v, 4),
          f = cloud(u * 2 + F * 2, v * 2 + F),
          t = y + 0.82 * x - 0.88 + (F - 0.5) * 0.52,
          band = Math.exp(-t * t * 16),
          side = Math.min(1, Math.abs(x - 0.47) * 2.7 + 0.09),
          light = (0.15 + band * side * 2.1) * Math.pow(f, 3.6),
          purple = Math.max(0, Math.min(1, (x - 0.57) * 4 + F - 0.25)),
          grain = R() * 3;
        red = 2 + grain + light * (48 + purple * 148) + band * purple * 9;
        g = 5 + grain + light * (120 - purple * 46) + band * 4;
        b =
          16 +
          grain +
          light * (286 + purple * 60) +
          band * (17 + purple * 14) +
          F * 8;
      } else {
        const X = (i - cx) / r,
          Y = (j - cy) / r,
          L = Math.hypot(X, Y),
          s = X * 0.83 + Y * 0.56,
          D = Math.hypot(dx, j - base - earth) - earth,
          hot = Math.exp((-dx * dx) / (m * m * 0.021));
        if (L < 1) {
          const z = Math.sqrt(1 - L * L),
            v = Math.max(0, s * 0.77 - z * 0.59),
            f = cloud(X * 4 + z * 2, Y * 5),
            albedo = 0.35 + f * f * 2.2 + R() * 0.1,
            light = v * albedo,
            edge = Math.exp((L - 1) * 37) * Math.max(0.03, s);
          red = 4 + light * 88 + edge * 80;
          g = 7 + light * 149 + edge * 129;
          b = 19 + light * 224 + edge * 172;
        } else if (L < 1.55) {
          red = 66;
          g = 140;
          b = 255;
          a = 175 * Math.exp((1 - L) * 12) * Math.max(0.025, s);
        } else if (D < 0) {
          const depth = -D / h,
            dist = Math.sqrt(depth) * 9,
            u = (dx / m) * 10,
            v = dist + noise(u, dist) * 0.33,
            f = cloud(u * 2 + v, v * 6),
            land = cloud(u * 1.5, v * 2),
            mist = Math.pow(Math.max(0, f - 0.32), 1.6) * 4,
            blue = Math.exp(-depth * 18) * (0.33 + mist + land * 0.33),
            rim = Math.exp(-depth * 155),
            sun = hot * Math.exp(-depth * 46),
            city =
              land > 0.58 && f < 0.56 && noise(u * 18, v * 48) > 0.63
                ? Math.pow(R(), 6) * Math.exp(-depth * 6) * 235
                : 0;
          red = 2 + blue * 42 + rim * 105 + sun * 134 + city;
          g = 5 + blue * 102 + rim * 127 + sun * 145 + city * 0.64;
          b = 14 + blue * 183 + rim * 120 + sun * 140 + city * 0.32;
        } else {
          const z = D / h,
            rim = Math.exp(-z * 190),
            air = Math.exp(-z * 35);
          a =
            255 *
            Math.min(1, rim * 2 + air * 0.72 + hot * Math.exp(-z * 12) * 0.54);
          red = 26 + rim * 163 + hot * air * 135;
          g = 98 + rim * 145 + hot * air * 97;
          b = 255;
        }
      }
      data[k] = red;
      data[k + 1] = g;
      data[k + 2] = b;
      data[k + 3] = a;
    }
  c.putImageData(img, 0, 0);
  if (!foreground) {
    for (let i = 0; i < (w * h) / 550; i++) {
      const x = R() * w,
        y = R() * h,
        size = R() ** 6 * 1.18 + 0.32;
      c.fillStyle = `rgba(195,218,255,${R() * 0.78 + 0.16})`;
      c.fillRect(x, y, size, size);
    }
  } else {
    c.globalCompositeOperation = "lighter";
    glow(c, w / 2, base, m * 0.2, "#529aff", 0.055);
    glow(c, w / 2, base, m * 0.09, "#89caff", 0.27);
    glow(c, w / 2, base, m * 0.36, "#356aff66", 0.32);
  }
}
