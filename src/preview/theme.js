// Theme maths ported from the Mokio prototype bundle: turns a design system into CSS variables for the preview.
export { $r };
// OKLCH to linear sRGB.
const Rr = Math.PI / 180;
function zr(e, t, n) {
  let r = t * Math.cos(n * Rr),
    i = t * Math.sin(n * Rr),
    a = (e + 0.3963377774 * r + 0.2158037573 * i) ** 3,
    o = (e - 0.1055613458 * r - 0.0638541728 * i) ** 3,
    s = (e - 0.0894841775 * r - 1.291485548 * i) ** 3;
  return [
    4.0767416621 * a - 3.3077115913 * o + 0.2309699292 * s,
    -1.2684380046 * a + 2.6097574011 * o - 0.3413193965 * s,
    -0.0041960863 * a - 0.7034186147 * o + 1.707614701 * s,
  ];
}
var Br = (e) => (e <= 0.0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - 0.055),
  Vr = (e) => Math.min(1, Math.max(0, e));
function Hr(e) {
  return (
    `#` +
    e
      .map((e) =>
        Math.round(Vr(Br(Vr(e))) * 255)
          .toString(16)
          .padStart(2, `0`),
      )
      .join(``)
      .toUpperCase()
  );
}
function Ur(e, t, n) {
  let r = t;
  for (let t = 0; t < 48; t++) {
    let t = zr(e, r, n);
    if (t.every((e) => e >= -5e-4 && e <= 1.0005)) return Hr(t);
    r *= 0.93;
  }
  return Hr(zr(e, 0, n));
}
function Wr(e) {
  let t = e.replace(`#`, ``),
    n =
      t.length === 3
        ? t
            .split(``)
            .map((e) => e + e)
            .join(``)
        : t;
  return [0, 2, 4].map((e) => parseInt(n.slice(e, e + 2), 16));
}
function Gr(e) {
  let [t, n, r] = Wr(e).map((e) => {
    let t = e / 255;
    return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * t + 0.7152 * n + 0.0722 * r;
}
function Kr(e, t) {
  let n = Gr(e),
    r = Gr(t);
  return (Math.max(n, r) + 0.05) / (Math.min(n, r) + 0.05);
}
var qr = [
    { key: `bg`, css: `--bg`, role: `Page background` },
    { key: `surface`, css: `--surface`, role: `Cards and panels` },
    { key: `sunken`, css: `--sunken`, role: `Wells and inputs` },
    { key: `line`, css: `--line`, role: `Borders and dividers` },
    { key: `ink`, css: `--ink`, role: `Main text`, text: `surface` },
    { key: `muted`, css: `--muted`, role: `Secondary text`, text: `surface` },
    {
      key: `accent`,
      css: `--accent`,
      role: `Primary actions, selection`,
      text: `surface`,
    },
    {
      key: `accentInk`,
      css: `--accent-ink`,
      role: `Text on accent`,
      text: `accent`,
    },
    {
      key: `accentSoft`,
      css: `--accent-soft`,
      role: `Selected rows, soft fills`,
    },
    { key: `accentLine`, css: `--accent-line`, role: `Accent borders` },
  ],
  Jr = [`bg`, `surface`, `sunken`, `line`, `ink`, `muted`],
  Yr = [`accent`, `accentInk`, `accentSoft`, `accentLine`];
function Xr(e, t, n) {
  let r = n ?? e.accentHue,
    i = e.accentChroma,
    a = e.neutralHue,
    o = e.neutralChroma,
    s = e.contrast,
    c;
  if (
    ((c =
      t === `light`
        ? {
            bg: Ur(0.968, o, a),
            surface: Ur(1, 0, a),
            sunken: Ur(0.945, o * 1.25, a),
            line: Ur(0.905 - s * 0.04, o * 1.3, a),
            ink: Ur(0.24 - s * 0.06, Math.min(0.045, o * 3), a),
            muted: Ur(0.52 - s * 0.09, Math.min(0.04, o * 2.4), a),
            accent: Ur(e.accentL - s * 0.04, i, r),
            accentInk: `#FFFFFF`,
            accentSoft: Ur(0.945, i * 0.2, r),
            accentLine: Ur(0.86, i * 0.36, r),
          }
        : {
            bg: Ur(0.185, o * 1.3, a),
            surface: Ur(0.235, o * 1.5, a),
            sunken: Ur(0.165, o * 1.3, a),
            line: Ur(0.315 + s * 0.04, o * 2, a),
            ink: Ur(0.935, o * 0.9, a),
            muted: Ur(0.7 + s * 0.07, o * 2, a),
            accent: Ur(Math.max(0.72, e.accentL) + s * 0.03, i * 0.72, r),
            accentInk: Ur(0.2, 0.05, r),
            accentSoft: Ur(0.3, i * 0.36, r),
            accentLine: Ur(0.43, i * 0.45, r),
          }),
    Kr(c.accent, c.accentInk) < 4.5)
  ) {
    let e = Ur(0.2, 0.05, r);
    c.accentInk = Kr(c.accent, e) > Kr(c.accent, `#FFFFFF`) ? e : `#FFFFFF`;
  }
  return n == null ? { ...c, ...e.pins[t] } : c;
}
var Zr = {
    light: {
      "--ok": `#1C7C54`,
      "--ok-bg": `#DDF3E8`,
      "--warn": `#9A6212`,
      "--warn-bg": `#FBEFD5`,
      "--bad": `#B8344A`,
      "--bad-bg": `#FBE3E7`,
      "--c0-bg": `#E1E2FB`,
      "--c0-fg": `#3A3DB0`,
      "--c1-bg": `#D4F1EA`,
      "--c1-fg": `#17695A`,
      "--c2-bg": `#FBE9C9`,
      "--c2-fg": `#845411`,
      "--c3-bg": `#FADDE3`,
      "--c3-fg": `#A02E45`,
      "--c4-bg": `#E4E8D3`,
      "--c4-fg": `#516025`,
    },
    dark: {
      "--ok": `#5DD3A0`,
      "--ok-bg": `#163428`,
      "--warn": `#E8B45C`,
      "--warn-bg": `#3A2D12`,
      "--bad": `#F08196`,
      "--bad-bg": `#3E1D26`,
      "--c0-bg": `#2A2B5E`,
      "--c0-fg": `#B9BBFA`,
      "--c1-bg": `#163A33`,
      "--c1-fg": `#8ADBC8`,
      "--c2-bg": `#443214`,
      "--c2-fg": `#F0C47A`,
      "--c3-bg": `#4A2230`,
      "--c3-fg": `#F4A3B4`,
      "--c4-bg": `#2E3519`,
      "--c4-fg": `#C2D27F`,
    },
  },
  Qr = (e, t) => `"${e}", ${t}`;
function $r(e, t, n) {
  let r = Xr(e, t, n),
    i = { ...Zr[t] };
  for (let { key: e, css: t } of qr) i[t] = r[e];
  return (
    (i[`--r`] = `${e.radius}px`),
    (i[`--pv-sans`] = Qr(e.sans, `"Segoe UI", system-ui, sans-serif`)),
    (i[`--pv-display`] = Qr(e.display, `"Segoe UI", system-ui, sans-serif`)),
    (i[`--pv-mono`] = Qr(e.mono, `ui-monospace, Consolas, monospace`)),
    (i[`--pv-pad`] = e.density === `compact` ? `10px` : `14px`),
    { ...i, colorScheme: t }
  );
}
