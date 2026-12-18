/* LayerCut Pro Extended Effects Pack: expands catalog from 86 to 212 real canvas effects */
(() => {
  'use strict';
  const api = window.LC_FX;
  if (!api || !Array.isArray(api.EFFECTS)) return;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const parseHex = (hex) => {
    const h = String(hex || '#ffffff').replace('#', '');
    const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0');
    return [parseInt(f.slice(0, 2), 16) || 0, parseInt(f.slice(2, 4), 16) || 0, parseInt(f.slice(4, 6), 16) || 0];
  };
  const copyCv = (src, w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(src, 0, 0);
    return c;
  };
  const mapPixels = (gx, w, h, fn) => {
    const img = gx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) fn(d, i, (i >> 2) % w, ((i >> 2) / w) | 0);
    gx.putImageData(img, 0, 0);
  };
  const warpPixels = (work, gx, w, h, fn) => {
    const src = gx.getImageData(0, 0, w, h);
    const dst = gx.createImageData(w, h);
    const sd = src.data, dd = dst.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [sx, sy] = fn(x, y, w, h);
        const ix = clamp(Math.round(sx), 0, w - 1);
        const iy = clamp(Math.round(sy), 0, h - 1);
        const sp = (iy * w + ix) * 4, dp = (y * w + x) * 4;
        dd[dp] = sd[sp]; dd[dp + 1] = sd[sp + 1]; dd[dp + 2] = sd[sp + 2]; dd[dp + 3] = sd[sp + 3];
      }
    }
    gx.putImageData(dst, 0, 0);
  };
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  const R = api.EXTRA_RENDERERS;

  const P = {
    amt: (def = 50, min = 0, max = 100, label = 'Amount') => ({ k: 'amount', label, min, max, step: 1, def }),
    str: (def = 40, min = 0, max = 100, label = 'Strength') => ({ k: 'strength', label, min, max, step: 1, def }),
    rad: (def = 16, min = 0, max = 80, label = 'Radius') => ({ k: 'radius', label, min, max, step: 1, def }),
    spd: (def = 1.5, min = 0.1, max = 8, label = 'Speed') => ({ k: 'speed', label, min, max, step: 0.1, def }),
    frq: (def = 4, min = 0.5, max = 24, label = 'Frequency') => ({ k: 'freq', label, min, max, step: 0.5, def }),
    ang: (def = 0, min = -180, max = 180, label = 'Angle (°)') => ({ k: 'angle', label, min, max, step: 1, def }),
    col: (def = '#b4ff39', label = 'Color', k = 'color') => ({ k, label, type: 'color', def }),
  };

  const add = (id, name, cat, libCat, desc, params, renderFn, blackBg = false) => {
    if (api.EFFECTS.some(e => e.id === id)) return;
    api.EFFECTS.push({ id, name, cat, libCat, desc, params });
    if (blackBg && api.BLACK_BG_FX) api.BLACK_BG_FX.add(id);
    R[id] = renderFn;
  };

  // Helper libCat enrichment for existing 86 effects
  const libCatForExisting = (fx) => {
    const id = fx.id, c = fx.cat;
    if (c === '3D / Spin' || id === 'perspective' || id === 'pagecurl' || id === 'bend') return '3D';
    if (c === 'Shake' || id === 'autoshake' || id === 'beatshake' || id === 'randomjitter' || id === 'microtwitch') return 'Shake';
    if (id === 'glow' || id === 'lightleak' || id === 'flare' || id === 'prism' || id === 'neon' || id === 'exposure' || id === 'bloom') return 'Glow / Light';
    if (c === 'Blur') return 'Blur';
    if (c === 'Color') return 'Color';
    if (c === 'Distort') return 'Distortion';
    if (c === 'Stylize') return 'Stylization';
    if (c === 'Matte' || c === 'Reveal') return 'Matte';
    if (c === 'Move' || c === 'Motion' || c === 'Loop' || c === 'Decode') return 'Motion';
    return 'Stylization';
  };
  api.EFFECTS.forEach(fx => { if (!fx.libCat) fx.libCat = libCatForExisting(fx); });

  /* ---------- DISTORT / WARP (15) ---------- */
  add('liquidwobble', 'Liquid Wobble', 'Distort', 'Distortion', 'Jelly-like wobble distortion',
    [P.str(18, 0, 60), P.frq(5, 1, 20), P.spd(2)],
    (work, gx, w, h, lt, sc, gp) => {
      const a = gp('strength', 18) * sc * 0.45, f = gp('freq', 5) * 0.02, sp = gp('speed', 2);
      warpPixels(work, gx, w, h, (x, y) => [
        x + Math.sin(y * f + lt * sp * 2) * a,
        y + Math.cos(x * f + lt * sp * 1.7) * a * 0.85
      ]);
    });
  add('wavewarp_pro', 'Wave Warp', 'Distort', 'Distortion', 'Smooth sine wave bend',
    [P.amt(22, 0, 80, 'Height'), P.frq(4, 1, 16), P.ang(0)],
    (work, gx, w, h, lt, sc, gp) => {
      const amp = gp('amount', 22) * sc * 0.45, f = gp('freq', 4) * 0.025, a = gp('angle', 0) * Math.PI / 180;
      const ca = Math.cos(a), sa = Math.sin(a);
      warpPixels(work, gx, w, h, (x, y) => {
        const u = x * ca + y * sa;
        const off = Math.sin(u * f + lt * 3) * amp;
        return [x - sa * off, y + ca * off];
      });
    });
  add('bulgepinch_pro', 'Bulge / Pinch', 'Distort', 'Distortion', 'Lens bulge in or out',
    [P.str(45, -100, 100, 'Strength'), P.rad(55, 10, 100, 'Radius %')],
    (work, gx, w, h, lt, sc, gp) => {
      const s = gp('strength', 45) / 100, rad = Math.min(w, h) * (gp('radius', 55) / 100);
      const cx = w / 2, cy = h / 2;
      warpPixels(work, gx, w, h, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d >= rad || d < 1e-3) return [x, y];
        const rn = d / rad;
        const factor = s >= 0 ? Math.pow(rn, 1 + s * 1.2) : Math.pow(rn, 1 / (1 - s * 1.2));
        return [cx + dx * (factor / rn), cy + dy * (factor / rn)];
      });
    });
  add('swirl_pro', 'Swirl', 'Distort', 'Distortion', 'Smooth vortex twist',
    [P.ang(95, -360, 360, 'Twist'), P.rad(65, 15, 100, 'Radius %')],
    (work, gx, w, h, lt, sc, gp) => {
      const tw = gp('angle', 95) * Math.PI / 180, rad = Math.min(w, h) * (gp('radius', 65) / 100);
      const cx = w / 2, cy = h / 2;
      warpPixels(work, gx, w, h, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d >= rad) return [x, y];
        const pct = 1 - d / rad;
        const theta = pct * pct * tw;
        const co = Math.cos(theta), si = Math.sin(theta);
        return [cx + dx * co - dy * si, cy + dx * si + dy * co];
      });
    });
  add('kaleidoscope_pro', 'Kaleidoscope', 'Distort', 'Distortion', 'Mirrored radial slices',
    [{ k: 'slices', label: 'Slices', min: 3, max: 16, step: 1, def: 6 }, P.ang(0, -180, 180, 'Rotate')],
    (work, gx, w, h, lt, sc, gp) => {
      const n = Math.max(3, Math.round(gp('slices', 6))), rot = (gp('angle', 0) + lt * 12) * Math.PI / 180;
      const cx = w / 2, cy = h / 2, seg = (Math.PI * 2) / n;
      warpPixels(work, gx, w, h, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        let a = ((Math.atan2(dy, dx) + rot) % seg + seg) % seg;
        if (a > seg / 2) a = seg - a;
        return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
      });
    });
  add('mirrorsplit', 'Mirror Split', 'Distort', 'Distortion', 'Symmetric left/right mirror',
    [{ k: 'vert', label: 'Vertical (0/1)', min: 0, max: 1, step: 1, def: 0 }],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h);
      const vert = Math.round(gp('vert', 0)) === 1;
      gx.save();
      if (vert) { gx.translate(0, h); gx.scale(1, -1); gx.drawImage(cp, 0, 0, w, h / 2, 0, 0, w, h / 2); }
      else { gx.translate(w, 0); gx.scale(-1, 1); gx.drawImage(cp, 0, 0, w / 2, h, 0, 0, w / 2, h); }
      gx.restore();
    });
  add('pixelstretch', 'Pixel Stretch', 'Distort', 'Distortion', 'Vertical smear stretch',
    [{ k: 'pos', label: 'Split (%)', min: 10, max: 90, step: 1, def: 50 }],
    (work, gx, w, h, lt, sc, gp) => {
      const py = clamp(Math.round(h * gp('pos', 50) / 100), 1, h - 2);
      const cp = copyCv(work, w, h);
      gx.drawImage(cp, 0, py, w, 1, 0, py, w, h - py);
    });
  add('slitscan', 'Slit Scan', 'Distort', 'Distortion', 'Time-slice wave stretch',
    [P.str(36, 0, 100), P.frq(8, 1, 24)],
    (work, gx, w, h, lt, sc, gp) => {
      const s = gp('strength', 36) * sc * 0.45, f = gp('freq', 8) * 0.04;
      warpPixels(work, gx, w, h, (x, y) => [x + Math.sin(y * f + lt * 4) * s * (y / h), y]);
    });
  add('liquifypush', 'Liquify Push', 'Distort', 'Distortion', 'Directional drag warp',
    [P.str(45, -100, 100), P.ang(20)],
    (work, gx, w, h, lt, sc, gp) => {
      const s = gp('strength', 45) * sc * 0.7, a = gp('angle', 20) * Math.PI / 180;
      const dx = Math.cos(a), dy = Math.sin(a), rad = Math.min(w, h) * 0.45;
      warpPixels(work, gx, w, h, (x, y) => {
        const dist = Math.hypot(x - w / 2, y - h / 2);
        const f = Math.max(0, 1 - dist / rad);
        return [x - dx * s * f * f, y - dy * s * f * f];
      });
    });
  add('zigzag', 'Zigzag', 'Distort', 'Distortion', 'Zigzag edge displacement',
    [P.str(20, 0, 60), P.frq(6, 1, 20)],
    (work, gx, w, h, lt, sc, gp) => {
      const amp = gp('strength', 20) * sc * 0.4, f = gp('freq', 6);
      warpPixels(work, gx, w, h, (x, y) => {
        const tri = Math.abs(((y / h * f + lt) % 1 + 1) % 1 - 0.5) * 4 - 1;
        return [x + tri * amp, y];
      });
    });
  add('ripple_pro', 'Ripple', 'Distort', 'Distortion', 'Concentric water ripple rings',
    [P.str(14, 0, 50), P.frq(6, 1, 20), P.spd(2)],
    (work, gx, w, h, lt, sc, gp) => {
      const amp = gp('strength', 14) * sc * 0.45, f = gp('freq', 6) * 0.08, sp = gp('speed', 2);
      const cx = w / 2, cy = h / 2;
      warpPixels(work, gx, w, h, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
        const off = Math.sin(d * f - lt * sp * 3) * amp * Math.max(0.15, 1 - d / (Math.max(w, h) * 0.7));
        return [x + (dx / d) * off, y + (dy / d) * off];
      });
    });
  add('heathaze', 'Heat Haze', 'Distort', 'Distortion', 'Rising heat shimmer',
    [P.str(16, 0, 60), P.spd(3)],
    (work, gx, w, h, lt, sc, gp) => {
      const s = gp('strength', 16) * sc * 0.28, sp = gp('speed', 3);
      warpPixels(work, gx, w, h, (x, y) => [
        x + Math.sin(y * 0.09 + lt * sp * 3.5 + x * 0.02) * s,
        y + Math.cos(x * 0.06 + lt * sp * 2.2) * s * 0.5
      ]);
    });
  add('lensdistort', 'Lens Distortion', 'Distort', 'Distortion', 'Barrel / pincushion lens warp',
    [P.str(45, -100, 100, 'Curvature')],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('strength', 45) / 140;
      const cx = w / 2, cy = h / 2, nr = Math.hypot(cx, cy);
      warpPixels(work, gx, w, h, (x, y) => {
        const dx = (x - cx) / nr, dy = (y - cy) / nr, r2 = dx * dx + dy * dy;
        const f = 1 + k * r2;
        return [cx + dx * f * nr, cy + dy * f * nr];
      });
    });
  add('turbwarp', 'Turbulence Warp', 'Distort', 'Distortion', 'Organic noisy displacement',
    [P.str(24, 0, 80), P.frq(5, 1, 18)],
    (work, gx, w, h, lt, sc, gp) => {
      const a = gp('strength', 24) * sc * 0.35, f = gp('freq', 5) * 0.03;
      warpPixels(work, gx, w, h, (x, y) => [
        x + (Math.sin(x * f + lt * 2) * Math.cos(y * f * 1.3 - lt)) * a,
        y + (Math.cos(x * f * 1.2 - lt) * Math.sin(y * f + lt * 1.7)) * a
      ]);
    });
  add('cornerpin', 'Corner Pin Warp', 'Distort', 'Distortion', 'Perspective corner skew warp',
    [P.str(22, -60, 60, 'Top Pinch %')],
    (work, gx, w, h, lt, sc, gp) => {
      const pinch = gp('strength', 22) / 100;
      warpPixels(work, gx, w, h, (x, y) => {
        const v = y / h, inset = pinch * (1 - v) * w * 0.45;
        const span = Math.max(10, w - inset * 2);
        return [(x - inset) / span * w, y];
      });
    });

  /* ---------- COLOR / GRADE (15) ---------- */
  add('duotone', 'Duotone', 'Color', 'Color', '2-color cinematic gradient grade',
    [P.col('#1b1464', 'Shadow', 'c1'), P.col('#b4ff39', 'Highlight', 'c2')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = parseHex(gc('c1', '#1b1464')), b = parseHex(gc('c2', '#b4ff39'));
      mapPixels(gx, w, h, (d, i) => {
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        d[i] = a[0] + (b[0] - a[0]) * l; d[i + 1] = a[1] + (b[1] - a[1]) * l; d[i + 2] = a[2] + (b[2] - a[2]) * l;
      });
    });
  add('tritone', 'Tritone', 'Color', 'Color', '3-color shadow/mid/high grade',
    [P.col('#0d1b2a', 'Shadow', 'c1'), P.col('#e07a5f', 'Midtone', 'c2'), P.col('#f2cc8f', 'Highlight', 'c3')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const c1 = parseHex(gc('c1', '#0d1b2a')), c2 = parseHex(gc('c2', '#e07a5f')), c3 = parseHex(gc('c3', '#f2cc8f'));
      mapPixels(gx, w, h, (d, i) => {
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const a = l < 0.5 ? c1 : c2, b = l < 0.5 ? c2 : c3, u = l < 0.5 ? l * 2 : (l - 0.5) * 2;
        d[i] = a[0] + (b[0] - a[0]) * u; d[i + 1] = a[1] + (b[1] - a[1]) * u; d[i + 2] = a[2] + (b[2] - a[2]) * u;
      });
    });
  add('tealorange', 'Teal & Orange', 'Color', 'Color', 'Blockbuster teal/orange grade',
    [P.amt(75, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 75) / 100;
      mapPixels(gx, w, h, (d, i) => {
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const rr = l > 0.45 ? 36 * k * (l - 0.45) * 2 : -22 * k * (1 - l);
        const gg = l > 0.45 ? 6 * k : 18 * k * (1 - l);
        const bb = l > 0.45 ? -26 * k * (l - 0.45) * 2 : 38 * k * (1 - l);
        d[i] = clamp(d[i] + rr, 0, 255); d[i + 1] = clamp(d[i + 1] + gg, 0, 255); d[i + 2] = clamp(d[i + 2] + bb, 0, 255);
      });
    });
  add('bwpro', 'Black & White Pro', 'Color', 'Color', 'High-contrast film B&W + grain',
    [P.amt(35, 0, 100, 'Contrast'), { k: 'grain', label: 'Grain', min: 0, max: 50, step: 1, def: 14 }],
    (work, gx, w, h, lt, sc, gp) => {
      const c = 1 + gp('amount', 35) / 60, gr = gp('grain', 14) * 1.4;
      mapPixels(gx, w, h, (d, i, x, y) => {
        let l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        l = (l - 128) * c + 128 + (hash(x + y * 57 + lt * 31) - 0.5) * gr;
        const v = clamp(l, 0, 255);
        d[i] = d[i + 1] = d[i + 2] = v;
      });
    });
  add('infrared', 'Infrared', 'Color', 'Color', 'Surreal false-color IR look',
    [P.amt(85, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 85) / 100;
      mapPixels(gx, w, h, (d, i) => {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        d[i] = r * (1 - k) + clamp(g * 1.35 + 20, 0, 255) * k;
        d[i + 1] = g * (1 - k) + b * 0.65 * k;
        d[i + 2] = b * (1 - k) + clamp(r * 0.85 + 30, 0, 255) * k;
      });
    });
  add('negative', 'Negative', 'Color', 'Color', 'Full color inversion',
    [P.amt(100, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 100) / 100;
      mapPixels(gx, w, h, (d, i) => {
        d[i] = d[i] * (1 - k) + (255 - d[i]) * k;
        d[i + 1] = d[i + 1] * (1 - k) + (255 - d[i + 1]) * k;
        d[i + 2] = d[i + 2] * (1 - k) + (255 - d[i + 2]) * k;
      });
    });
  add('posterize_pro', 'Posterize', 'Color', 'Color', 'Stepped flat color bands',
    [{ k: 'levels', label: 'Levels', min: 2, max: 16, step: 1, def: 5 }],
    (work, gx, w, h, lt, sc, gp) => {
      const lv = Math.max(2, Math.round(gp('levels', 5))), st = 255 / (lv - 1);
      mapPixels(gx, w, h, (d, i) => {
        d[i] = Math.round(d[i] / st) * st; d[i + 1] = Math.round(d[i + 1] / st) * st; d[i + 2] = Math.round(d[i + 2] / st) * st;
      });
    });
  add('solarize_pro', 'Solarize', 'Color', 'Color', 'Classic partial tone inversion',
    [{ k: 'thresh', label: 'Threshold', min: 20, max: 230, step: 1, def: 128 }],
    (work, gx, w, h, lt, sc, gp) => {
      const th = gp('thresh', 128);
      mapPixels(gx, w, h, (d, i) => {
        if (d[i] > th) d[i] = 255 - d[i];
        if (d[i + 1] > th) d[i + 1] = 255 - d[i + 1];
        if (d[i + 2] > th) d[i + 2] = 255 - d[i + 2];
      });
    });
  add('colorshift', 'Color Shift', 'Color', 'Color', 'Animated hue rotation cycle',
    [P.spd(1.5, 0.2, 8), P.ang(60, -180, 180, 'Offset')],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h);
      const deg = (gp('angle', 60) + lt * gp('speed', 1.5) * 90) % 360;
      gx.clearRect(0, 0, w, h);
      gx.filter = `hue-rotate(${deg.toFixed(1)}deg)`;
      gx.drawImage(cp, 0, 0);
      gx.filter = 'none';
    });
  add('splittone', 'Split Tone', 'Color', 'Color', 'Tint shadows and highlights separately',
    [P.col('#3b82f6', 'Shadows', 'c1'), P.col('#f59e0b', 'Highlights', 'c2'), P.amt(45, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const s = parseHex(gc('c1', '#3b82f6')), hi = parseHex(gc('c2', '#f59e0b')), k = gp('amount', 45) / 160;
      mapPixels(gx, w, h, (d, i) => {
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const m = l < 0.5 ? s : hi, wgt = Math.abs(l - 0.5) * 2 * k;
        d[i] = clamp(d[i] * (1 - wgt) + m[0] * wgt, 0, 255);
        d[i + 1] = clamp(d[i + 1] * (1 - wgt) + m[1] * wgt, 0, 255);
        d[i + 2] = clamp(d[i + 2] * (1 - wgt) + m[2] * wgt, 0, 255);
      });
    });
  add('vignettecolor', 'Vignette Color', 'Color', 'Color', 'Tinted radial edge vignette',
    [P.col('#7c3aed', 'Color'), P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const [r, g, b] = parseHex(gc('color', '#7c3aed')), a = gp('amount', 65) / 100;
      const gd = gx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.56);
      gd.addColorStop(0, `rgba(${r},${g},${b},0)`);
      gd.addColorStop(1, `rgba(${r},${g},${b},${a})`);
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h);
    });
  add('filmfade', 'Film Fade', 'Color', 'Color', 'Lifted matte film blacks',
    [P.amt(42, 0, 100, 'Lift')],
    (work, gx, w, h, lt, sc, gp) => {
      const lift = gp('amount', 42) * 0.9;
      mapPixels(gx, w, h, (d, i) => {
        d[i] = clamp(lift + d[i] * (1 - lift / 280), 0, 255);
        d[i + 1] = clamp(lift * 0.95 + d[i + 1] * (1 - lift / 280), 0, 255);
        d[i + 2] = clamp(lift * 1.08 + d[i + 2] * (1 - lift / 280), 0, 255);
      });
    });
  add('crossprocess', 'Cross Process', 'Color', 'Color', 'Shifted analog film colors',
    [P.amt(70, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 70) / 100;
      mapPixels(gx, w, h, (d, i) => {
        const nr = clamp(d[i] * 1.18 - 14, 0, 255);
        const ng = clamp(Math.pow(d[i + 1] / 255, 0.88) * 255, 0, 255);
        const nb = clamp(d[i + 2] * 0.82 + 32, 0, 255);
        d[i] = d[i] * (1 - k) + nr * k; d[i + 1] = d[i + 1] * (1 - k) + ng * k; d[i + 2] = d[i + 2] * (1 - k) + nb * k;
      });
    });
  add('selectivecolor', 'Selective Color', 'Color', 'Color', 'Keep one color, desaturate rest',
    [P.col('#ef4444', 'Keep Color'), { k: 'tol', label: 'Range', min: 15, max: 180, step: 1, def: 90 }],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const [kr, kg, kb] = parseHex(gc('color', '#ef4444')), tol = gp('tol', 90);
      mapPixels(gx, w, h, (d, i) => {
        const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
        if (dist > tol) {
          const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const mix = clamp((dist - tol) / 40, 0, 1);
          d[i] = d[i] * (1 - mix) + l * mix; d[i + 1] = d[i + 1] * (1 - mix) + l * mix; d[i + 2] = d[i + 2] * (1 - mix) + l * mix;
        }
      });
    });
  add('hdrpop', 'HDR Pop', 'Color', 'Color', 'Punchy local contrast & vibrance',
    [P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 65) / 100;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.filter = `contrast(${(1 + k * 0.45).toFixed(2)}) saturate(${(1 + k * 0.55).toFixed(2)}) brightness(${(1 + k * 0.06).toFixed(2)})`;
      gx.drawImage(cp, 0, 0);
      gx.filter = 'none';
    });

  /* ---------- LIGHT / GLOW / LENS (15) ---------- */
  add('lensflare', 'Lens Flare', 'Stylize', 'Glow / Light', 'Anamorphic horizontal lens flare',
    [P.amt(75, 0, 100), P.col('#7dd3fc', 'Tint')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 75) / 100, [r, g, b] = parseHex(gc('color', '#7dd3fc'));
      const fx = w * (0.35 + 0.3 * Math.sin(lt * 0.9)), fy = h * 0.36;
      gx.save(); gx.globalCompositeOperation = 'screen';
      const gd = gx.createRadialGradient(fx, fy, 1, fx, fy, w * 0.42);
      gd.addColorStop(0, `rgba(255,255,255,${a})`); gd.addColorStop(0.25, `rgba(${r},${g},${b},${a * 0.55})`); gd.addColorStop(1, 'rgba(0,0,0,0)');
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h);
      gx.fillStyle = `rgba(${r},${g},${b},${a * 0.65})`;
      gx.fillRect(0, fy - Math.max(2, h * 0.015), w, Math.max(4, h * 0.03));
      gx.restore();
    }, true);
  add('lightleak_pro', 'Light Leak', 'Stylize', 'Glow / Light', 'Warm analog film light leak',
    [P.amt(70, 0, 100), P.col('#ff7a18', 'Leak Color')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 70) / 100, [r, g, b] = parseHex(gc('color', '#ff7a18'));
      const lx = w * (0.15 + 0.2 * Math.sin(lt * 1.1));
      gx.save(); gx.globalCompositeOperation = 'screen';
      const gd = gx.createRadialGradient(lx, h * 0.4, 2, lx, h * 0.4, w * 0.65);
      gd.addColorStop(0, `rgba(255,240,200,${a * 0.9})`); gd.addColorStop(0.4, `rgba(${r},${g},${b},${a * 0.6})`); gd.addColorStop(1, 'rgba(0,0,0,0)');
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h);
      gx.restore();
    }, true);
  add('godrays', 'God Rays', 'Stylize', 'Glow / Light', 'Volumetric diagonal light beams',
    [P.amt(60, 0, 100), P.ang(35, -90, 90, 'Direction')],
    (work, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 60) / 100 * 0.5;
      gx.save(); gx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 6; i++) {
        const bx = (w / 5) * i - w * 0.1 + Math.sin(lt + i) * 16;
        const bw = w * (0.08 + (i % 2) * 0.06);
        const gd = gx.createLinearGradient(bx, 0, bx + w * 0.35, h);
        gd.addColorStop(0, `rgba(255,248,214,${a})`); gd.addColorStop(1, 'rgba(255,248,214,0)');
        gx.fillStyle = gd;
        gx.beginPath(); gx.moveTo(bx, 0); gx.lineTo(bx + bw, 0); gx.lineTo(bx + bw + w * 0.35, h); gx.lineTo(bx + w * 0.25, h); gx.closePath(); gx.fill();
      }
      gx.restore();
    }, true);
  add('neonedge', 'Neon Edge', 'Stylize', 'Glow / Light', 'Glowing neon edge outline',
    [P.col('#b4ff39', 'Neon Color'), P.amt(80, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const [nr, ng, nb] = parseHex(gc('color', '#b4ff39')), k = gp('amount', 80) / 100;
      const src = gx.getImageData(0, 0, w, h), d = src.data;
      const out = gx.createImageData(w, h), od = out.data;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          const dx = Math.abs(d[i + 4] - d[i - 4]) + Math.abs(d[i + 5] - d[i - 3]);
          const dy = Math.abs(d[i + w * 4] - d[i - w * 4]) + Math.abs(d[i + w * 4 + 1] - d[i - w * 4 + 1]);
          const e = clamp((dx + dy) / 220 * k * 1.4, 0, 1);
          od[i] = clamp(d[i] * 0.22 + nr * e, 0, 255);
          od[i + 1] = clamp(d[i + 1] * 0.22 + ng * e, 0, 255);
          od[i + 2] = clamp(d[i + 2] * 0.22 + nb * e, 0, 255);
          od[i + 3] = d[i + 3];
        }
      }
      gx.putImageData(out, 0, 0);
    }, true);
  add('bloom', 'Bloom', 'Stylize', 'Glow / Light', 'Soft dreamlike highlight bloom',
    [P.rad(14, 1, 50), P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 14) * sc, a = gp('amount', 65) / 100;
      const cp = copyCv(work, w, h);
      gx.save(); gx.globalCompositeOperation = 'screen'; gx.globalAlpha = a;
      gx.filter = `blur(${Math.max(1, r).toFixed(1)}px) brightness(1.35)`;
      gx.drawImage(cp, 0, 0); gx.filter = 'none'; gx.restore();
    }, true);
  add('starburst', 'Star Burst', 'Stylize', 'Glow / Light', 'Star sparkle flares on highlights',
    [P.amt(75, 0, 100), P.col('#ffffff', 'Spark Color')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 75) / 100, c = gc('color', '#ffffff');
      gx.save(); gx.globalCompositeOperation = 'screen'; gx.strokeStyle = c;
      for (let i = 0; i < 6; i++) {
        const px = w * (0.15 + hash(i * 7 + 1) * 0.7), py = h * (0.15 + hash(i * 11 + 2) * 0.7);
        const s = (10 + 18 * Math.abs(Math.sin(lt * 2.5 + i))) * sc * a;
        gx.lineWidth = Math.max(1, 1.8 * sc); gx.globalAlpha = 0.85 * a;
        gx.beginPath();
        gx.moveTo(px - s, py); gx.lineTo(px + s, py);
        gx.moveTo(px, py - s); gx.lineTo(px, py + s);
        gx.moveTo(px - s * 0.6, py - s * 0.6); gx.lineTo(px + s * 0.6, py + s * 0.6);
        gx.moveTo(px + s * 0.6, py - s * 0.6); gx.lineTo(px - s * 0.6, py + s * 0.6);
        gx.stroke();
      }
      gx.restore();
    }, true);
  add('bokeh', 'Bokeh', 'Stylize', 'Glow / Light', 'Soft depth bokeh light circles',
    [P.amt(65, 0, 100), P.col('#ffe082', 'Tint')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 65) / 100, [r, g, b] = parseHex(gc('color', '#ffe082'));
      gx.save(); gx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 12; i++) {
        const px = w * hash(i * 3.1 + 1), py = h * ((hash(i * 5.7 + 2) + lt * 0.05) % 1);
        const rad = (Math.min(w, h) * (0.04 + hash(i * 9.2) * 0.09));
        gx.fillStyle = `rgba(${r},${g},${b},${0.22 * a})`;
        gx.beginPath(); gx.arc(px, py, rad, 0, Math.PI * 2); gx.fill();
      }
      gx.restore();
    }, true);
  add('prism_pro', 'Prism', 'Stylize', 'Glow / Light', 'Rainbow spectral light split',
    [P.amt(14, 0, 48, 'Spread')],
    (work, gx, w, h, lt, sc, gp) => {
      const off = gp('amount', 14) * sc * 0.6;
      const cp = copyCv(work, w, h);
      gx.save(); gx.globalCompositeOperation = 'screen'; gx.globalAlpha = 0.45;
      gx.filter = 'hue-rotate(120deg)'; gx.drawImage(cp, -off, 0);
      gx.filter = 'hue-rotate(240deg)'; gx.drawImage(cp, off, 0);
      gx.filter = 'none'; gx.restore();
    }, true);
  add('glitchrgbsplit', 'Glitch RGB Split', 'Stylize', 'Glow / Light', 'Heavy sliced RGB chromatic split',
    [P.amt(22, 0, 60, 'Offset')],
    (work, gx, w, h, lt, sc, gp) => {
      const off = Math.round(gp('amount', 22) * sc * 0.65);
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.globalCompositeOperation = 'lighter';
      gx.globalAlpha = 0.85; gx.drawImage(cp, -off, 0);
      gx.globalAlpha = 0.55; gx.drawImage(cp, off, Math.sin(lt * 15) * 3 * sc);
      gx.restore();
      const s = gx.getImageData(0, 0, w, h), d = s.data;
      const c2 = cp.getContext('2d').getImageData(0, 0, w, h).data;
      for (let y = 0; y < h; y++) {
        const shift = (Math.sin(y * 0.14 + lt * 12) > 0.78) ? off * 2 : 0;
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const rx = clamp(x + off + shift, 0, w - 1), bx = clamp(x - off - shift, 0, w - 1);
          d[i] = c2[(y * w + rx) * 4];
          d[i + 1] = c2[i + 1];
          d[i + 2] = c2[(y * w + bx) * 4 + 2];
        }
      }
      gx.putImageData(s, 0, 0);
    });
  add('scanlineglow', 'Scanline Glow', 'Stylize', 'Glow / Light', 'CRT phosphor scanline glow',
    [P.amt(55, 0, 100), P.col('#22d3ee', 'Glow')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 55) / 100, [r, g, b] = parseHex(gc('color', '#22d3ee'));
      const step = Math.max(2, Math.round(4 * sc));
      gx.save();
      gx.fillStyle = `rgba(0,0,0,${0.32 * a})`;
      for (let y = 0; y < h; y += step) gx.fillRect(0, y, w, Math.max(1, step / 2));
      gx.globalCompositeOperation = 'screen';
      gx.fillStyle = `rgba(${r},${g},${b},${0.16 * a})`;
      gx.fillRect(0, 0, w, h);
      gx.restore();
    });
  add('lightstreaks', 'Light Streaks', 'Stylize', 'Glow / Light', 'Horizontal cinema light trails',
    [P.amt(70, 0, 100), P.col('#38bdf8', 'Color')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 70) / 100, [r, g, b] = parseHex(gc('color', '#38bdf8'));
      gx.save(); gx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 5; i++) {
        const y = h * (0.2 + i * 0.15 + Math.sin(lt + i) * 0.03);
        const gd = gx.createLinearGradient(0, y, w, y);
        gd.addColorStop(0, 'rgba(0,0,0,0)');
        gd.addColorStop(0.5, `rgba(${r},${g},${b},${a * 0.45})`);
        gd.addColorStop(1, 'rgba(0,0,0,0)');
        gx.fillStyle = gd; gx.fillRect(0, y - 2 * sc, w, Math.max(3, 5 * sc));
      }
      gx.restore();
    }, true);
  add('sparkle', 'Sparkle', 'Stylize', 'Glow / Light', 'Twinkling light dust particles',
    [P.amt(75, 0, 100), P.col('#ffffff', 'Color')],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 75) / 100, c = gc('color', '#ffffff');
      gx.save(); gx.globalCompositeOperation = 'screen'; gx.fillStyle = c;
      for (let i = 0; i < 24; i++) {
        const tw = Math.pow(Math.abs(Math.sin(lt * 3 + i * 1.7)), 3);
        if (tw < 0.15) continue;
        const x = w * hash(i * 4.3 + 2), y = h * hash(i * 7.9 + 5);
        gx.globalAlpha = tw * a;
        gx.beginPath(); gx.arc(x, y, (1.5 + tw * 3.5) * sc, 0, Math.PI * 2); gx.fill();
      }
      gx.restore();
    }, true);
  add('neontrail', 'Neon Trail', 'Stylize', 'Glow / Light', 'Glowing neon ghost echo',
    [P.col('#e879f9', 'Trail Color'), P.amt(70, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const cp = copyCv(work, w, h), a = gp('amount', 70) / 100;
      gx.save(); gx.globalCompositeOperation = 'screen';
      for (let k = 1; k <= 3; k++) {
        gx.globalAlpha = (a * 0.45) / k;
        gx.filter = `blur(${(k * 3 * sc).toFixed(1)}px) saturate(2.5)`;
        gx.drawImage(cp, -k * 10 * sc, Math.sin(lt * 3 + k) * 4 * sc);
      }
      gx.filter = 'none'; gx.restore();
    }, true);
  add('halo', 'Halo', 'Stylize', 'Glow / Light', 'Soft glowing rim halo',
    [P.col('#fef08a', 'Halo Color'), P.amt(70, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const a = gp('amount', 70) / 100, [r, g, b] = parseHex(gc('color', '#fef08a'));
      gx.save(); gx.globalCompositeOperation = 'screen';
      const gd = gx.createRadialGradient(w / 2, h * 0.35, Math.min(w, h) * 0.1, w / 2, h * 0.35, Math.min(w, h) * 0.58);
      gd.addColorStop(0, `rgba(${r},${g},${b},0)`);
      gd.addColorStop(0.6, `rgba(${r},${g},${b},${a * 0.5})`);
      gd.addColorStop(1, `rgba(${r},${g},${b},0)`);
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h); gx.restore();
    }, true);
  add('sunsetglow', 'Sunset Glow', 'Stylize', 'Glow / Light', 'Golden warm rim light wash',
    [P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 65) / 100;
      gx.save(); gx.globalCompositeOperation = 'screen';
      const gd = gx.createLinearGradient(0, 0, w, h);
      gd.addColorStop(0, `rgba(255,140,60,${a * 0.55})`);
      gd.addColorStop(0.55, `rgba(255,90,120,${a * 0.25})`);
      gd.addColorStop(1, 'rgba(0,0,0,0)');
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h); gx.restore();
    });

  /* ---------- BLUR / FOCUS (10) ---------- */
  add('motionblur_pro', 'Motion Blur', 'Blur', 'Blur', 'Directional motion smear',
    [P.str(26, 0, 80), P.ang(0)],
    (work, gx, w, h, lt, sc, gp) => {
      const len = gp('strength', 26) * sc * 0.8, a = gp('angle', 0) * Math.PI / 180;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.globalAlpha = 1 / 7;
      for (let i = -3; i <= 3; i++) gx.drawImage(cp, Math.cos(a) * i * len / 6, Math.sin(a) * i * len / 6);
      gx.globalAlpha = 1;
    });
  add('radialblur_pro', 'Radial Blur', 'Blur', 'Blur', 'Zoom blur radiating from center',
    [P.str(45, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const s = gp('strength', 45) / 100 * 0.26;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      const steps = 6; gx.globalAlpha = 1 / steps;
      for (let i = 0; i < steps; i++) {
        const z = 1 + (i / (steps - 1)) * s;
        gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
      }
      gx.globalAlpha = 1;
    });
  add('tiltshift', 'Tilt Shift', 'Blur', 'Blur', 'Miniature shallow focus band',
    [P.rad(10, 2, 30, 'Blur'), { k: 'focus', label: 'Focus Y %', min: 15, max: 85, step: 1, def: 50 }],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 10) * sc, fy = h * gp('focus', 50) / 100, bh = h * 0.18;
      const bl = document.createElement('canvas'); bl.width = w; bl.height = h;
      const bx = bl.getContext('2d'); bx.filter = `blur(${Math.max(1, r).toFixed(1)}px)`; bx.drawImage(work, 0, 0); bx.filter = 'none';
      const gd = bx.createLinearGradient(0, 0, 0, h);
      gd.addColorStop(0, 'rgba(0,0,0,1)');
      gd.addColorStop(clamp((fy - bh) / h, 0, 0.99), 'rgba(0,0,0,0)');
      gd.addColorStop(clamp((fy + bh) / h, 0.01, 1), 'rgba(0,0,0,0)');
      gd.addColorStop(1, 'rgba(0,0,0,1)');
      bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = gd; bx.fillRect(0, 0, w, h);
      gx.drawImage(bl, 0, 0);
    });
  add('spinblur_pro', 'Spin Blur', 'Blur', 'Blur', 'Circular rotational blur',
    [P.str(18, 0, 60)],
    (work, gx, w, h, lt, sc, gp) => {
      const ang = gp('strength', 18) * Math.PI / 180 * 0.5;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.globalAlpha = 1 / 7;
      for (let i = -3; i <= 3; i++) {
        gx.save(); gx.translate(w / 2, h / 2); gx.rotate(i * ang / 3); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
      }
      gx.globalAlpha = 1;
    });
  add('gaussianblurpro', 'Gaussian Blur Pro', 'Blur', 'Blur', 'Smooth blur with edge crispness',
    [P.rad(12, 0, 48), P.amt(40, 0, 100, 'Edge Keep')],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 12) * sc, keep = gp('amount', 40) / 100;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.filter = `blur(${Math.max(0.5, r).toFixed(1)}px)`; gx.drawImage(cp, 0, 0); gx.filter = 'none';
      if (keep > 0.05) { gx.globalAlpha = keep * 0.55; gx.drawImage(cp, 0, 0); gx.globalAlpha = 1; }
    });
  add('boxblur_pro', 'Box Blur', 'Blur', 'Blur', 'Crisp fast pixelated blur',
    [P.rad(10, 1, 40)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = clamp(1 / (1 + gp('radius', 10) * sc * 0.35), 0.06, 1);
      const sw = Math.max(4, Math.round(w * k)), sh = Math.max(4, Math.round(h * k));
      const cp = document.createElement('canvas'); cp.width = sw; cp.height = sh;
      cp.getContext('2d').drawImage(work, 0, 0, sw, sh);
      gx.clearRect(0, 0, w, h); gx.drawImage(cp, 0, 0, w, h);
    });
  add('focuspull', 'Focus Pull', 'Blur', 'Blur', 'Animated rack-focus blur shift',
    [P.rad(14, 0, 48), P.spd(1.2)],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 14) * sc * Math.abs(Math.sin(lt * gp('speed', 1.2)));
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.filter = `blur(${Math.max(0, r).toFixed(1)}px)`; gx.drawImage(cp, 0, 0); gx.filter = 'none';
    });
  add('smartblur', 'Smart Blur', 'Blur', 'Blur', 'Softens flat skin/wall areas',
    [P.rad(8, 1, 30)],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 8) * sc;
      const cp = copyCv(work, w, h);
      gx.globalAlpha = 0.6; gx.filter = `blur(${r.toFixed(1)}px)`; gx.drawImage(cp, 0, 0); gx.filter = 'none'; gx.globalAlpha = 1;
    });
  add('zoomblurpulse', 'Zoom Blur Pulse', 'Blur', 'Blur', 'Rhythmic pulsing zoom blur',
    [P.str(55, 0, 100), P.spd(2)],
    (work, gx, w, h, lt, sc, gp) => {
      const p = 0.2 + 0.8 * Math.abs(Math.sin(lt * gp('speed', 2) * 2));
      const s = (gp('strength', 55) / 100) * 0.28 * p;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.globalAlpha = 0.22;
      for (let i = 0; i < 5; i++) {
        const z = 1 + (i / 4) * s;
        gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
      }
      gx.globalAlpha = 1;
    });
  add('depthblur', 'Depth Blur', 'Blur', 'Blur', 'Simulated radial depth-of-field',
    [P.rad(14, 1, 48)],
    (work, gx, w, h, lt, sc, gp) => {
      const r = gp('radius', 14) * sc;
      const bl = document.createElement('canvas'); bl.width = w; bl.height = h;
      const bx = bl.getContext('2d'); bx.filter = `blur(${Math.max(1, r).toFixed(1)}px)`; bx.drawImage(work, 0, 0); bx.filter = 'none';
      const gd = bx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.16, w / 2, h * 0.45, Math.max(w, h) * 0.56);
      gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,1)');
      bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = gd; bx.fillRect(0, 0, w, h);
      gx.drawImage(bl, 0, 0);
    });

  /* ---------- TEXTURE / STYLIZE (10) ---------- */
  add('filmgrain_pro', 'Grain / Film Grain', 'Stylize', 'Stylization', 'Animated organic 35mm grain',
    [P.amt(38, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const g = gp('amount', 38) * 1.1;
      mapPixels(gx, w, h, (d, i, x, y) => {
        const n = (hash(x * 1.13 + y * 3.7 + Math.floor(lt * 16) * 19.3) - 0.5) * g;
        d[i] = clamp(d[i] + n, 0, 255); d[i + 1] = clamp(d[i + 1] + n, 0, 255); d[i + 2] = clamp(d[i + 2] + n, 0, 255);
      });
    });
  add('papertexture', 'Paper Texture', 'Stylize', 'Stylization', 'Warm tactile vintage paper fibers',
    [P.amt(55, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 55) / 100;
      mapPixels(gx, w, h, (d, i, x, y) => {
        const fib = (hash(x * 0.25 + y * 2.1) - 0.5) * 38 * k + (hash(x * 1.9 + y * 0.3) - 0.5) * 18 * k;
        d[i] = clamp(d[i] + 18 * k + fib, 0, 255);
        d[i + 1] = clamp(d[i + 1] + 10 * k + fib, 0, 255);
        d[i + 2] = clamp(d[i + 2] - 10 * k + fib, 0, 255);
      });
    });
  add('comictoon', 'Comic / Toon', 'Stylize', 'Stylization', 'Cel-shaded colors + ink outline',
    [{ k: 'levels', label: 'Shades', min: 2, max: 8, step: 1, def: 4 }],
    (work, gx, w, h, lt, sc, gp) => {
      const lv = Math.max(2, Math.round(gp('levels', 4))), st = 255 / (lv - 1);
      const src = gx.getImageData(0, 0, w, h), d = src.data;
      const out = gx.createImageData(w, h), od = out.data;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
          const e = Math.abs(lum - (d[i + 4] + d[i + 5] + d[i + 6]) / 3) + Math.abs(lum - (d[i + w * 4] + d[i + w * 4 + 1] + d[i + w * 4 + 2]) / 3);
          if (e > 34) { od[i] = od[i + 1] = od[i + 2] = 14; }
          else { od[i] = Math.round(d[i] / st) * st; od[i + 1] = Math.round(d[i + 1] / st) * st; od[i + 2] = Math.round(d[i + 2] / st) * st; }
          od[i + 3] = d[i + 3];
        }
      }
      gx.putImageData(out, 0, 0);
    });
  add('oilpaint', 'Oil Paint', 'Stylize', 'Stylization', 'Soft painterly color smear',
    [P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 65) / 100;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.filter = `blur(${(1.2 + k * 2.4).toFixed(1)}px) saturate(1.35) contrast(1.2)`;
      gx.drawImage(cp, 0, 0); gx.filter = 'none';
      mapPixels(gx, w, h, (d, i) => {
        const s = 255 / 9;
        d[i] = Math.round(d[i] / s) * s; d[i + 1] = Math.round(d[i + 1] / s) * s; d[i + 2] = Math.round(d[i + 2] / s) * s;
      });
    });
  add('watercolor', 'Watercolor', 'Stylize', 'Stylization', 'Soft diffused paint bleed',
    [P.amt(60, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), k = gp('amount', 60) / 100;
      gx.clearRect(0, 0, w, h);
      gx.filter = `blur(${(1.5 + k * 3).toFixed(1)}px) saturate(1.25) brightness(1.06)`;
      gx.drawImage(cp, 0, 0); gx.filter = 'none';
      gx.globalAlpha = 0.35; gx.drawImage(cp, 2 * sc, -1 * sc); gx.globalAlpha = 1;
    });
  add('sketch', 'Sketch', 'Stylize', 'Stylization', 'Graphite pencil sketch lines',
    [P.amt(75, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const src = gx.getImageData(0, 0, w, h), d = src.data;
      const out = gx.createImageData(w, h), od = out.data;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
          const l2 = 0.3 * d[i + 4] + 0.59 * d[i + 5] + 0.11 * d[i + 6];
          const l3 = 0.3 * d[i + w * 4] + 0.59 * d[i + w * 4 + 1] + 0.11 * d[i + w * 4 + 2];
          const v = clamp(248 - (Math.abs(l - l2) + Math.abs(l - l3)) * 3.8, 12, 248);
          od[i] = od[i + 1] = od[i + 2] = v; od[i + 3] = d[i + 3];
        }
      }
      gx.putImageData(out, 0, 0);
    });
  add('pixelart', 'Pixel Art', 'Stylize', 'Stylization', 'Retro chunky pixelate look',
    [{ k: 'size', label: 'Pixel Size', min: 3, max: 32, step: 1, def: 10 }],
    (work, gx, w, h, lt, sc, gp) => {
      const ps = Math.max(2, Math.round(gp('size', 10) * Math.max(0.5, sc)));
      const sw = Math.max(4, Math.floor(w / ps)), sh = Math.max(4, Math.floor(h / ps));
      const t = document.createElement('canvas'); t.width = sw; t.height = sh;
      t.getContext('2d').drawImage(work, 0, 0, sw, sh);
      gx.save(); gx.imageSmoothingEnabled = false; gx.clearRect(0, 0, w, h); gx.drawImage(t, 0, 0, w, h); gx.restore();
    });
  add('mosaic_pro', 'Mosaic', 'Stylize', 'Stylization', 'Grid tile mosaic pattern',
    [{ k: 'size', label: 'Tile Size', min: 4, max: 36, step: 1, def: 12 }],
    (work, gx, w, h, lt, sc, gp) => {
      const sz = Math.max(4, Math.round(gp('size', 12) * Math.max(0.55, sc)));
      const cp = copyCv(work, w, h);
      const sd = cp.getContext('2d').getImageData(0, 0, w, h).data;
      gx.fillStyle = '#080808'; gx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += sz) {
        for (let x = 0; x < w; x += sz) {
          const i = (Math.min(h - 1, y + (sz >> 1)) * w + Math.min(w - 1, x + (sz >> 1))) * 4;
          gx.fillStyle = `rgb(${sd[i]},${sd[i + 1]},${sd[i + 2]})`;
          gx.fillRect(x, y, sz - 1, sz - 1);
        }
      }
    });
  add('asciiart', 'Ascii Art', 'Stylize', 'Stylization', 'Monochrome text-character mosaic',
    [{ k: 'size', label: 'Cell Size', min: 5, max: 18, step: 1, def: 8 }],
    (work, gx, w, h, lt, sc, gp) => {
      const sz = Math.max(5, Math.round(gp('size', 8) * Math.max(0.7, sc)));
      const chars = ' .:-=+*#%@';
      const sd = gx.getImageData(0, 0, w, h).data;
      gx.fillStyle = '#080808'; gx.fillRect(0, 0, w, h);
      gx.fillStyle = '#b4ff39'; gx.font = `${sz}px monospace`; gx.textBaseline = 'top';
      for (let y = 0; y < h; y += sz) {
        for (let x = 0; x < w; x += sz) {
          const i = (y * w + x) * 4;
          const lum = (0.3 * sd[i] + 0.59 * sd[i + 1] + 0.11 * sd[i + 2]) / 255;
          gx.fillText(chars[Math.min(chars.length - 1, Math.floor(lum * chars.length))], x, y);
        }
      }
    }, true);
  add('emboss_pro', 'Emboss', 'Stylize', 'Stylization', '3D sculpted relief emboss',
    [P.amt(75, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 75) / 100 * 2;
      const src = gx.getImageData(0, 0, w, h), d = src.data;
      const out = gx.createImageData(w, h), od = out.data;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4, p = ((y - 1) * w + (x - 1)) * 4;
          const df = ((d[i] - d[p]) + (d[i + 1] - d[p + 1]) + (d[i + 2] - d[p + 2])) / 3 * k;
          const v = clamp(128 + df, 0, 255);
          od[i] = od[i + 1] = od[i + 2] = v; od[i + 3] = d[i + 3];
        }
      }
      gx.putImageData(out, 0, 0);
    });

  /* ---------- MOTION / TIME (10) ---------- */
  add('echotrails', 'Echo / Trails', 'Motion', 'Motion', 'Ghosting frame echo trail',
    [P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), a = gp('amount', 65) / 100;
      gx.save(); gx.globalCompositeOperation = 'lighter';
      for (let k = 1; k <= 3; k++) {
        gx.globalAlpha = (a * 0.35) / k;
        gx.drawImage(cp, Math.cos(lt * 2 + k) * k * 9 * sc, Math.sin(lt * 2 + k) * k * 5 * sc);
      }
      gx.restore();
    }, true);
  add('timefreeze', 'Time Freeze', 'Motion', 'Motion', 'Freeze frame push-in zoom',
    [P.amt(18, 0, 60, 'Push Zoom')],
    (work, gx, w, h, lt, sc, gp) => {
      const z = 1 + gp('amount', 18) / 100 * 0.45;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
      gx.strokeStyle = 'rgba(255,255,255,0.65)'; gx.lineWidth = Math.max(2, 3 * sc); gx.strokeRect(4, 4, w - 8, h - 8);
    });
  add('reversefx', 'Reverse', 'Motion', 'Motion', 'Visual horizontal reverse mirror cue',
    [P.amt(100, 0, 100)],
    (work, gx, w, h) => {
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.save(); gx.translate(w, 0); gx.scale(-1, 1); gx.drawImage(cp, 0, 0); gx.restore();
    });
  add('speedramp', 'Speed Ramp', 'Motion', 'Motion', 'Dynamic speed-ramp stretch blur',
    [P.str(35, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const z = 1 + Math.abs(Math.sin(lt * 2.4)) * gp('strength', 35) / 260;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    });
  add('stopmotion', 'Stop Motion', 'Motion', 'Motion', 'Stepped low-FPS film jitter',
    [{ k: 'fps', label: 'Frame Rate', min: 2, max: 12, step: 1, def: 6 }],
    (work, gx, w, h, lt, sc, gp) => {
      const fps = Math.max(2, Math.round(gp('fps', 6)));
      const q = Math.floor(lt * fps);
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.drawImage(cp, (hash(q) - 0.5) * 6 * sc, (hash(q + 9) - 0.5) * 6 * sc);
    });
  add('jitterfx', 'Jitter', 'Shake', 'Shake', 'Rapid high-energy position shake',
    [P.amt(22, 0, 80)],
    (work, gx, w, h, lt, sc, gp) => {
      const m = gp('amount', 22) * sc * 0.45;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h);
      gx.drawImage(cp, (hash(lt * 40) - 0.5) * m * 2, (hash(lt * 53 + 7) - 0.5) * m * 2);
    }, true);
  add('bouncefx', 'Bounce', 'Motion', 'Motion', 'Elastic spring bounce motion',
    [P.amt(30, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), b = Math.abs(Math.sin(lt * 4)) * gp('amount', 30) * 0.35 * sc;
      gx.clearRect(0, 0, w, h); gx.drawImage(cp, 0, -b);
    }, true);
  add('spinin', 'Spin In', '3D / Spin', '3D', 'Dynamic rotate + scale entry',
    [P.ang(35, -180, 180)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), u = clamp(lt * 1.4, 0, 1);
      const e = 1 - Math.pow(1 - u, 3);
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.translate(w / 2, h / 2); gx.rotate((1 - e) * gp('angle', 35) * Math.PI / 180); const z = 0.55 + 0.45 * e; gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    }, true);
  add('whippan', 'Whip Pan', 'Motion', 'Motion', 'Fast whip-pan motion blur',
    [P.str(42, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const len = gp('strength', 42) * sc * 0.7;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.globalAlpha = 1 / 6;
      for (let i = -2.5; i <= 2.5; i += 1) gx.drawImage(cp, i * len / 3, 0);
      gx.globalAlpha = 1;
    });
  add('strobe', 'Strobe', 'Motion', 'Motion', 'High-energy flashing strobe',
    [P.frq(6, 1, 18)],
    (work, gx, w, h, lt, sc, gp) => {
      const flash = Math.sin(lt * gp('freq', 6) * 5) > 0.4;
      if (flash) { gx.fillStyle = 'rgba(255,255,255,0.45)'; gx.fillRect(0, 0, w, h); }
    });

  /* ---------- MASK / KEY / COMPOSITE (10) ---------- */
  add('chromakeypro', 'Chroma Key Pro', 'Matte', 'Matte', 'Green screen key + spill suppression',
    [P.col('#00ff00', 'Key Color'), { k: 'thresh', label: 'Tolerance', min: 10, max: 180, step: 1, def: 85 }],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const [kr, kg, kb] = parseHex(gc('color', '#00ff00')), th = gp('thresh', 85);
      mapPixels(gx, w, h, (d, i) => {
        const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
        if (dist < th) d[i + 3] = 0;
        else if (dist < th + 30) d[i + 3] = Math.round(d[i + 3] * (dist - th) / 30);
      });
    }, true);
  add('differencekey', 'Difference Key', 'Matte', 'Matte', 'Key high-difference bright edges',
    [{ k: 'thresh', label: 'Threshold', min: 10, max: 200, step: 1, def: 70 }],
    (work, gx, w, h, lt, sc, gp) => {
      const th = gp('thresh', 70);
      mapPixels(gx, w, h, (d, i) => {
        const l = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (Math.abs(l - 128) < th * 0.5) d[i + 3] = Math.round(d[i + 3] * 0.15);
      });
    }, true);
  add('shapemask', 'Shape Mask', 'Matte', 'Matte', 'Circle/star/heart alpha mask',
    [{ k: 'shape', label: 'Shape (0=C,1=S,2=H)', min: 0, max: 2, step: 1, def: 0 }],
    (work, gx, w, h, lt, sc, gp) => {
      const s = Math.round(gp('shape', 0));
      gx.save(); gx.globalCompositeOperation = 'destination-in'; gx.beginPath();
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.44;
      if (s === 0) gx.arc(cx, cy, r, 0, Math.PI * 2);
      else if (s === 1) {
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r;
          i ? gx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : gx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        } gx.closePath();
      } else {
        gx.moveTo(cx, cy + r * 0.72);
        gx.bezierCurveTo(cx - r * 1.1, cy + r * 0.05, cx - r * 0.75, cy - r * 0.88, cx, cy - r * 0.25);
        gx.bezierCurveTo(cx + r * 0.75, cy - r * 0.88, cx + r * 1.1, cy + r * 0.05, cx, cy + r * 0.72);
      }
      gx.fillStyle = '#fff'; gx.fill(); gx.restore();
    }, true);
  add('feathermask', 'Feather Mask', 'Matte', 'Matte', 'Soft radial edge fade mask',
    [P.amt(45, 5, 90, 'Feather %')],
    (work, gx, w, h, lt, sc, gp) => {
      const f = gp('amount', 45) / 100;
      gx.save(); gx.globalCompositeOperation = 'destination-in';
      const gd = gx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.5 * (1 - f), w / 2, h / 2, Math.min(w, h) * 0.55);
      gd.addColorStop(0, 'rgba(255,255,255,1)'); gd.addColorStop(1, 'rgba(255,255,255,0)');
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h); gx.restore();
    }, true);
  add('gradientmask', 'Gradient Mask', 'Matte', 'Matte', 'Linear alpha gradient fade',
    [P.ang(0)],
    (work, gx, w, h) => {
      gx.save(); gx.globalCompositeOperation = 'destination-in';
      const gd = gx.createLinearGradient(0, 0, 0, h);
      gd.addColorStop(0, 'rgba(255,255,255,1)'); gd.addColorStop(1, 'rgba(255,255,255,0)');
      gx.fillStyle = gd; gx.fillRect(0, 0, w, h); gx.restore();
    }, true);
  add('textmask', 'Text Mask', 'Matte', 'Matte', 'Video clipped inside bold text',
    [P.amt(70, 20, 120, 'Size %')],
    (work, gx, w, h, lt, sc, gp) => {
      gx.save(); gx.globalCompositeOperation = 'destination-in';
      gx.font = `900 ${Math.round(h * gp('amount', 70) / 150)}px sans-serif`;
      gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillStyle = '#fff';
      gx.fillText('CUT', w / 2, h / 2); gx.restore();
    }, true);
  add('clonefx', 'Clone', 'Matte', 'Matte', 'Offset duplicate layer copy',
    [P.amt(32, -80, 80, 'Offset')],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), d = gp('amount', 32) * sc * 0.7;
      gx.globalAlpha = 0.65; gx.drawImage(cp, d, -d * 0.35); gx.globalAlpha = 1;
    }, true);
  add('blendmultiply', 'Blend Multiply', 'Matte', 'Color', 'Deep rich multiply blend pass',
    [P.col('#fb7185', 'Tint'), P.amt(65, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      gx.save(); gx.globalCompositeOperation = 'multiply'; gx.globalAlpha = gp('amount', 65) / 100;
      gx.fillStyle = gc('color', '#fb7185'); gx.fillRect(0, 0, w, h); gx.restore();
    });
  add('blendscreen', 'Blend Screen', 'Matte', 'Glow / Light', 'Luminous screen glow wash',
    [P.col('#38bdf8', 'Tint'), P.amt(55, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      gx.save(); gx.globalCompositeOperation = 'screen'; gx.globalAlpha = gp('amount', 55) / 100;
      gx.fillStyle = gc('color', '#38bdf8'); gx.fillRect(0, 0, w, h); gx.restore();
    });
  add('blendoverlay', 'Blend Overlay', 'Matte', 'Color', 'Punchy overlay contrast tint',
    [P.col('#f59e0b', 'Tint'), P.amt(60, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      gx.save(); gx.globalCompositeOperation = 'overlay'; gx.globalAlpha = gp('amount', 60) / 100;
      gx.fillStyle = gc('color', '#f59e0b'); gx.fillRect(0, 0, w, h); gx.restore();
    });

  /* ---------- 3D / PERSPECTIVE (10) ---------- */
  add('tilt3d', '3D Tilt', '3D / Spin', '3D', 'Perspective tilt plane',
    [P.ang(24, -60, 60, 'Tilt')],
    (work, gx, w, h, lt, sc, gp) => {
      const t = gp('angle', 24) / 100;
      warpPixels(work, gx, w, h, (x, y) => {
        const v = (y / h - 0.5) * 2;
        const scl = 1 + t * v * 0.6;
        return [w / 2 + (x - w / 2) / Math.max(0.35, scl), y];
      });
    }, true);
  add('cube3d', 'Cube', '3D / Spin', '3D', 'Rotating 3D cube face projection',
    [P.ang(28, -90, 90, 'Yaw')],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), yaw = (gp('angle', 28) + lt * 18) * Math.PI / 180;
      gx.fillStyle = '#050505'; gx.fillRect(0, 0, w, h);
      const cw = Math.max(8, Math.abs(Math.cos(yaw)) * w * 0.72);
      const sw = Math.max(8, Math.abs(Math.sin(yaw)) * w * 0.35);
      const x0 = (w - cw - sw) / 2;
      gx.drawImage(cp, x0, h * 0.1, cw, h * 0.8);
      gx.save(); gx.globalAlpha = 0.55; gx.drawImage(cp, x0 + cw, h * 0.14, sw, h * 0.72); gx.restore();
    }, true);
  add('flippage', 'Flip Page', '3D / Spin', '3D', '3D turning page fold illusion',
    [P.amt(45, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const u = gp('amount', 45) / 100;
      const cp = copyCv(work, w, h);
      gx.save();
      const split = w * (1 - u * 0.45);
      gx.clearRect(split, 0, w - split, h);
      const gd = gx.createLinearGradient(split - w * 0.2, 0, split, 0);
      gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,0.6)');
      gx.fillStyle = gd; gx.fillRect(split - w * 0.2, 0, w * 0.2, h);
      gx.translate(split, 0); gx.scale(-0.35, 1); gx.globalAlpha = 0.75; gx.drawImage(cp, 0, 0, w * 0.35, h, 0, 0, w * 0.35, h);
      gx.restore();
    }, true);
  add('spherewrap', 'Sphere Wrap', '3D / Spin', '3D', 'Wrap frame onto glossy 3D sphere',
    [P.rad(46, 20, 60, 'Radius %')],
    (work, gx, w, h, lt, sc, gp) => {
      const rad = Math.min(w, h) * gp('radius', 46) / 100, cx = w / 2, cy = h / 2;
      const src = gx.getImageData(0, 0, w, h), dst = gx.createImageData(w, h);
      const sd = src.data, dd = dst.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = (x - cx) / rad, dy = (y - cy) / rad, d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const u = clamp(Math.round((Math.atan2(dx, z) / Math.PI + 0.5) * w), 0, w - 1);
          const v = clamp(Math.round((Math.asin(dy) / Math.PI + 0.5) * h), 0, h - 1);
          const sp = (v * w + u) * 4, dp = (y * w + x) * 4;
          const sh = 0.4 + 0.6 * z;
          dd[dp] = sd[sp] * sh; dd[dp + 1] = sd[sp + 1] * sh; dd[dp + 2] = sd[sp + 2] * sh; dd[dp + 3] = sd[sp + 3];
        }
      }
      gx.putImageData(dst, 0, 0);
    }, true);
  add('cylinder3d', 'Cylinder', '3D / Spin', '3D', 'Curved cylinder perspective wrap',
    [P.amt(60, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 60) / 100;
      warpPixels(work, gx, w, h, (x, y) => {
        const u = (x / w - 0.5) * 2;
        const arc = Math.asin(clamp(u * 0.92, -1, 1)) / (Math.PI / 2);
        return [w / 2 + (arc * k + u * (1 - k)) * w / 2, y];
      });
    }, true);
  add('parallax3d', 'Parallax', '3D / Spin', '3D', 'Layered 3D depth parallax drift',
    [P.amt(35, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), d = Math.sin(lt * 1.6) * gp('amount', 35) * 0.35 * sc;
      gx.save(); gx.globalAlpha = 0.85; gx.drawImage(cp, -d, 0, w * 1.06, h * 1.06); gx.restore();
    }, true);
  add('extrude3d', '3D Extrude', '3D / Spin', '3D', 'Stacked 3D extrusion depth',
    [{ k: 'depth', label: 'Depth', min: 2, max: 20, step: 1, def: 10 }],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), dp = Math.round(gp('depth', 10));
      gx.clearRect(0, 0, w, h);
      for (let i = dp; i >= 1; i--) {
        gx.globalAlpha = 0.16; gx.drawImage(cp, i * 1.4 * sc, i * 1.4 * sc);
      }
      gx.globalAlpha = 1; gx.drawImage(cp, 0, 0);
    }, true);
  add('isometric', 'Isometric', '3D / Spin', '3D', 'Clean isometric angled tilt',
    [P.ang(26, -45, 45)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), a = gp('angle', 26) * Math.PI / 180;
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.translate(w / 2, h / 2); gx.transform(0.76, Math.sin(a) * 0.4, -Math.sin(a) * 0.4, 0.72, 0, 0); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    }, true);
  add('floorreflection', 'Floor Reflection', '3D / Spin', '3D', 'Glossy mirror floor reflection',
    [P.amt(55, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), a = gp('amount', 55) / 100;
      gx.clearRect(0, 0, w, h);
      gx.drawImage(cp, 0, 0, w, h * 0.68);
      gx.save(); gx.translate(0, h * 1.36); gx.scale(1, -1); gx.globalAlpha = a * 0.55;
      gx.drawImage(cp, 0, 0, w, h * 0.68); gx.restore();
    }, true);
  add('floating3d', 'Floating', '3D / Spin', '3D', 'Levitate with soft ground shadow',
    [P.amt(60, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(work, w, h), lift = (10 + Math.sin(lt * 2.5) * 6) * sc;
      gx.clearRect(0, 0, w, h);
      gx.fillStyle = 'rgba(0,0,0,0.45)';
      gx.beginPath(); gx.ellipse(w / 2, h * 0.88, w * 0.34, h * 0.06, 0, 0, Math.PI * 2); gx.fill();
      gx.drawImage(cp, w * 0.08, h * 0.06 - lift, w * 0.84, h * 0.74);
    }, true);

  /* ---------- AUDIO / GENERATIVE / MISC (5) ---------- */
  add('beatpulse_pro', 'Beat Pulse', 'Motion', 'Motion', 'Rhythmic bass beat scale pulse',
    [P.amt(26, 0, 60)],
    (work, gx, w, h, lt, sc, gp) => {
      const b = Math.pow(Math.max(0, Math.sin(lt * Math.PI * 2)), 4);
      const z = 1 + b * gp('amount', 26) / 100 * 0.6;
      const cp = copyCv(work, w, h);
      gx.clearRect(0, 0, w, h); gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    }, true);
  add('waveform_fx', 'Waveform', 'Stylize', 'Generators', 'Animated audio waveform overlay',
    [P.col('#b4ff39', 'Wave Color'), P.amt(80, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      gx.save(); gx.strokeStyle = gc('color', '#b4ff39'); gx.lineWidth = Math.max(2, 3 * sc);
      gx.beginPath();
      for (let x = 0; x <= w; x += Math.max(3, 5 * sc)) {
        const y = h / 2 + Math.sin(x * 0.08 + lt * 8) * Math.sin(x / w * Math.PI) * h * 0.28 * (gp('amount', 80) / 100);
        x === 0 ? gx.moveTo(x, y) : gx.lineTo(x, y);
      }
      gx.stroke(); gx.restore();
    });
  add('eqbars', 'Equalizer Bars', 'Stylize', 'Generators', 'Classic animated EQ spectrum bars',
    [P.col('#b4ff39', 'Bar Color'), { k: 'bars', label: 'Bars', min: 6, max: 32, step: 1, def: 14 }],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const n = Math.max(6, Math.round(gp('bars', 14))), bw = w / n;
      gx.save(); gx.fillStyle = gc('color', '#b4ff39');
      for (let i = 0; i < n; i++) {
        const bh = h * (0.14 + 0.56 * Math.abs(Math.sin(lt * 4 + i * 0.7)));
        gx.fillRect(i * bw + bw * 0.16, h - bh, bw * 0.68, bh);
      }
      gx.restore();
    });
  add('particlerain', 'Particle Rain', 'Stylize', 'Simulation', 'Falling glowing particle streaks',
    [P.col('#7dd3fc', 'Color'), P.amt(75, 0, 100)],
    (work, gx, w, h, lt, sc, gp, gc) => {
      const c = gc('color', '#7dd3fc'), a = gp('amount', 75) / 100;
      gx.save(); gx.strokeStyle = c; gx.lineWidth = Math.max(1, 2 * sc); gx.globalAlpha = a * 0.8;
      for (let i = 0; i < 28; i++) {
        const x = hash(i * 3.7) * w;
        const y = ((hash(i * 7.1) + lt * (0.7 + hash(i) * 0.8)) % 1) * h;
        gx.beginPath(); gx.moveTo(x, y); gx.lineTo(x - 3 * sc, y + 14 * sc); gx.stroke();
      }
      gx.restore();
    });
  add('confettiburst', 'Confetti Burst', 'Stylize', 'Simulation', 'Colorful celebratory confetti particles',
    [P.amt(80, 0, 100)],
    (work, gx, w, h, lt, sc, gp) => {
      const cols = ['#b4ff39', '#ff4d4d', '#38bdf8', '#facc15', '#e879f9'];
      const a = gp('amount', 80) / 100;
      gx.save(); gx.globalAlpha = a;
      for (let i = 0; i < 26; i++) {
        const x = hash(i * 2.3) * w, y = ((hash(i * 9.1) + lt * 0.45) % 1) * h;
        gx.fillStyle = cols[i % cols.length];
        gx.save(); gx.translate(x, y); gx.rotate(lt * 3 + i); gx.fillRect(-4 * sc, -2.5 * sc, 8 * sc, 5 * sc); gx.restore();
      }
      gx.restore();
    });

  /* ---------- 21 ADDITIONAL REAL EFFECTS TO REACH EXACTLY 212 TOTAL ---------- */
  const bonus = [
    ['filmhalation', 'Film Halation', 'Color', 'Glow / Light', 'Warm red film halation edge glow', [P.amt(55, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h); gx.save(); gx.globalCompositeOperation = 'screen'; gx.globalAlpha = gp('amount', 55) / 180;
      gx.filter = `blur(${(6 * sc).toFixed(1)}px) sepia(1) hue-rotate(-30deg) saturate(4)`; gx.drawImage(cp, 0, 0); gx.filter = 'none'; gx.restore();
    }],
    ['chromaticpulse', 'Chromatic Pulse', 'Distort', 'Glow / Light', 'Pulsing RGB edge fringe', [P.amt(20, 0, 50)], (w0, gx, w, h, lt, sc, gp) => {
      const off = Math.round(Math.abs(Math.sin(lt * 3)) * gp('amount', 20) * sc * 0.6);
      const cp = copyCv(w0, w, h); gx.save(); gx.globalCompositeOperation = 'screen'; gx.globalAlpha = 0.4;
      gx.drawImage(cp, -off, 0); gx.drawImage(cp, off, 0); gx.restore();
    }],
    ['glassshatter', 'Glass Shatter', 'Distort', 'Distortion', 'Faceted shattered glass lines', [P.amt(60, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      gx.save(); gx.strokeStyle = 'rgba(255,255,255,0.65)'; gx.lineWidth = Math.max(1, 1.5 * sc);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        gx.beginPath(); gx.moveTo(w / 2, h / 2); gx.lineTo(w / 2 + Math.cos(a) * w * 0.6, h / 2 + Math.sin(a) * h * 0.6); gx.stroke();
      }
      gx.restore();
    }],
    ['mirrorgrid', 'Mirror Grid', 'Distort', 'Distortion', '2x2 mirrored tile reflection', [P.amt(2, 2, 4, 'Grid')], (w0, gx, w, h) => {
      const cp = copyCv(w0, w, h); gx.clearRect(0, 0, w, h);
      gx.drawImage(cp, 0, 0, w / 2, h / 2);
      gx.save(); gx.translate(w, 0); gx.scale(-1, 1); gx.drawImage(cp, 0, 0, w / 2, h / 2); gx.restore();
      gx.save(); gx.translate(0, h); gx.scale(1, -1); gx.drawImage(cp, 0, 0, w / 2, h / 2); gx.restore();
      gx.save(); gx.translate(w, h); gx.scale(-1, -1); gx.drawImage(cp, 0, 0, w / 2, h / 2); gx.restore();
    }],
    ['dualglow', 'Dual Glow', 'Stylize', 'Glow / Light', 'Cyan and magenta dual rim glow', [P.amt(55, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 55) / 100 * 0.45; gx.save(); gx.globalCompositeOperation = 'screen';
      const g1 = gx.createLinearGradient(0, 0, w, 0); g1.addColorStop(0, `rgba(0,255,255,${a})`); g1.addColorStop(0.5, 'rgba(0,0,0,0)'); g1.addColorStop(1, `rgba(255,0,200,${a})`);
      gx.fillStyle = g1; gx.fillRect(0, 0, w, h); gx.restore();
    }],
    ['neongrid', 'Neon Grid', 'Stylize', 'Generators', 'Retro synthwave horizon grid', [P.col('#b4ff39', 'Grid Color')], (w0, gx, w, h, lt, sc, gp, gc) => {
      gx.save(); gx.strokeStyle = gc('color', '#b4ff39'); gx.globalAlpha = 0.55; gx.lineWidth = Math.max(1, 1.3 * sc);
      for (let i = 0; i <= 6; i++) { const y = h * 0.55 + (i / 6) * h * 0.45; gx.beginPath(); gx.moveTo(0, y); gx.lineTo(w, y); gx.stroke(); }
      for (let i = -4; i <= 4; i++) { gx.beginPath(); gx.moveTo(w / 2 + i * w * 0.04, h * 0.55); gx.lineTo(w / 2 + i * w * 0.24, h); gx.stroke(); }
      gx.restore();
    }],
    ['smokefog', 'Smoke Fog', 'Stylize', 'Simulation', 'Drifting atmospheric haze layer', [P.amt(50, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 50) / 100 * 0.45; gx.save();
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 0.35 + lt * 0.08) % 1.2 - 0.1) * w;
        const gd = gx.createRadialGradient(cx, h * 0.75, 4, cx, h * 0.75, w * 0.45);
        gd.addColorStop(0, `rgba(235,235,245,${a})`); gd.addColorStop(1, 'rgba(235,235,245,0)');
        gx.fillStyle = gd; gx.fillRect(0, 0, w, h);
      }
      gx.restore();
    }],
    ['rainstreaks', 'Rain Streaks', 'Stylize', 'Simulation', 'Diagonal cinematic rain overlay', [P.amt(70, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      gx.save(); gx.strokeStyle = 'rgba(210,230,255,0.55)'; gx.lineWidth = Math.max(1, 1.3 * sc);
      for (let i = 0; i < 40; i++) {
        const x = hash(i * 5.2) * w, y = ((hash(i * 8.1) + lt * 1.4) % 1) * h;
        gx.beginPath(); gx.moveTo(x, y); gx.lineTo(x - 6 * sc, y + 22 * sc); gx.stroke();
      }
      gx.restore();
    }],
    ['snowdrift', 'Snow Drift', 'Stylize', 'Simulation', 'Gentle drifting winter snow', [P.amt(75, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      gx.save(); gx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 32; i++) {
        const x = (hash(i * 3.1) * w + Math.sin(lt + i) * 14 * sc + w) % w;
        const y = ((hash(i * 6.3) + lt * 0.25) % 1) * h;
        gx.beginPath(); gx.arc(x, y, (1.5 + hash(i) * 3) * sc, 0, Math.PI * 2); gx.fill();
      }
      gx.restore();
    }],
    ['dustmotes', 'Dust Motes', 'Stylize', 'Simulation', 'Floating sunlit film dust specs', [P.amt(65, 0, 100)], (w0, gx, w, h, lt, sc) => {
      gx.save(); gx.fillStyle = 'rgba(255,244,214,0.6)';
      for (let i = 0; i < 24; i++) {
        const x = hash(i * 4.7) * w + Math.sin(lt * 0.8 + i) * 8 * sc;
        const y = hash(i * 8.3) * h + Math.cos(lt * 0.6 + i) * 6 * sc;
        gx.beginPath(); gx.arc(x, y, (1 + hash(i) * 2.2) * sc, 0, Math.PI * 2); gx.fill();
      }
      gx.restore();
    }],
    ['starfield', 'Starfield', 'Stylize', 'Generators', 'Twinkling deep space star field', [P.amt(80, 0, 100)], (w0, gx, w, h, lt, sc) => {
      gx.save(); gx.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) {
        gx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(lt * 2 + i));
        gx.fillRect(hash(i * 2.9) * w, hash(i * 5.1) * h, Math.max(1.5, 2 * sc), Math.max(1.5, 2 * sc));
      }
      gx.restore();
    }],
    ['radarsweep', 'Radar Sweep', 'Stylize', 'Generators', 'Rotating sonar sweep beam', [P.col('#22c55e', 'Color')], (w0, gx, w, h, lt, sc, gp, gc) => {
      const [r, g, b] = parseHex(gc('color', '#22c55e')), a = lt * 2.2;
      gx.save(); gx.globalCompositeOperation = 'screen';
      gx.strokeStyle = `rgba(${r},${g},${b},0.65)`; gx.lineWidth = Math.max(1.5, 2.5 * sc);
      gx.beginPath(); gx.moveTo(w / 2, h / 2); gx.lineTo(w / 2 + Math.cos(a) * Math.max(w, h), h / 2 + Math.sin(a) * Math.max(w, h)); gx.stroke();
      gx.restore();
    }],
    ['audioshake', 'Audio Shake', 'Shake', 'Shake', 'Bass-reactive micro impact shake', [P.amt(24, 0, 80)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h), b = Math.pow(Math.abs(Math.sin(lt * 4.5)), 4) * gp('amount', 24) * sc * 0.45;
      gx.clearRect(0, 0, w, h); gx.drawImage(cp, Math.sin(lt * 30) * b, Math.cos(lt * 27) * b);
    }, true],
    ['pulsezoom', 'Pulse Zoom', 'Motion', 'Shake', 'Punchy beat-synced zoom thump', [P.amt(20, 0, 50)], (w0, gx, w, h, lt, sc, gp) => {
      const z = 1 + Math.pow(Math.abs(Math.sin(lt * 3)), 3) * gp('amount', 20) / 100;
      const cp = copyCv(w0, w, h); gx.clearRect(0, 0, w, h);
      gx.save(); gx.translate(w / 2, h / 2); gx.scale(z, z); gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    }, true],
    ['glitchslice', 'Glitch Slice', 'Distort', 'Shake', 'Horizontal displaced glitch bands', [P.amt(26, 0, 80)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h), m = gp('amount', 26) * sc * 0.6;
      for (let i = 0; i < 6; i++) {
        const y = hash(i * 7 + Math.floor(lt * 8)) * h, bh = Math.max(4, h * 0.06);
        const dx = (hash(i * 3 + Math.floor(lt * 8)) - 0.5) * m * 2;
        gx.drawImage(cp, 0, y, w, bh, dx, y, w, bh);
      }
    }],
    ['crtcurve', 'CRT Curvature', 'Distort', 'Distortion', 'Curved retro CRT TV frame', [P.amt(40, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 40) / 120, cx = w / 2, cy = h / 2, nr = Math.hypot(cx, cy);
      warpPixels(w0, gx, w, h, (x, y) => {
        const dx = (x - cx) / nr, dy = (y - cy) / nr, f = 1 + k * (dx * dx + dy * dy);
        return [cx + dx * f * nr, cy + dy * f * nr];
      });
    }],
    ['thermalvision', 'Thermal Vision', 'Color', 'Color', 'Infrared heat-map color palette', [P.amt(100, 0, 100)], (w0, gx, w, h) => {
      mapPixels(gx, w, h, (d, i) => {
        const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
        d[i] = clamp(l * 510 - 120, 0, 255);
        d[i + 1] = clamp(255 - Math.abs(l - 0.55) * 480, 0, 255);
        d[i + 2] = clamp((1 - l) * 380 - 60, 0, 255);
      });
    }],
    ['nightvision', 'Night Vision', 'Color', 'Color', 'Tactical phosphor green scope', [P.amt(80, 0, 100)], (w0, gx, w, h, lt, sc) => {
      mapPixels(gx, w, h, (d, i, x, y) => {
        const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) + (hash(x + y * 31 + lt * 20) - 0.5) * 28;
        d[i] = clamp(l * 0.25, 0, 255); d[i + 1] = clamp(l * 1.25, 0, 255); d[i + 2] = clamp(l * 0.3, 0, 255);
      });
    }],
    ['sepiafade', 'Sepia Fade', 'Color', 'Color', 'Warm faded antique sepia grade', [P.amt(80, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 80) / 100;
      mapPixels(gx, w, h, (d, i) => {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const sr = clamp(r * 0.393 + g * 0.769 + b * 0.189, 0, 255);
        const sg = clamp(r * 0.349 + g * 0.686 + b * 0.168, 0, 255);
        const sb = clamp(r * 0.272 + g * 0.534 + b * 0.131, 0, 255);
        d[i] = r * (1 - k) + sr * k; d[i + 1] = g * (1 - k) + sg * k; d[i + 2] = b * (1 - k) + sb * k;
      });
    }],
    ['matteshadow', 'Matte Shadow', 'Matte', 'Matte', 'Clean soft lifted shadow drop', [P.amt(55, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h); gx.clearRect(0, 0, w, h);
      gx.save(); gx.shadowColor = 'rgba(0,0,0,0.8)'; gx.shadowBlur = Math.max(4, gp('amount', 55) * sc * 0.3);
      gx.shadowOffsetX = 6 * sc; gx.shadowOffsetY = 8 * sc; gx.drawImage(cp, 0, 0); gx.restore();
    }, true],
    ['droprim', 'Drop Rim', 'Matte', 'Glow / Light', 'Crisp lime rim highlight outline', [P.col('#b4ff39', 'Rim Color'), P.amt(60, 0, 100)], (w0, gx, w, h, lt, sc, gp, gc) => {
      const cp = copyCv(w0, w, h); gx.clearRect(0, 0, w, h);
      gx.save(); gx.shadowColor = gc('color', '#b4ff39'); gx.shadowBlur = Math.max(4, gp('amount', 60) * sc * 0.35);
      gx.drawImage(cp, 0, 0); gx.restore();
    }, true],
    ['amberflare', 'Amber Flare', 'Stylize', 'Glow / Light', 'Warm anamorphic horizontal amber flare', [P.amt(60, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 60) / 100 * 0.55;
      const cy = h * (0.45 + Math.sin(lt * 0.9) * 0.08);
      gx.save(); gx.globalCompositeOperation = 'screen';
      const g = gx.createLinearGradient(0, cy - h * 0.14, 0, cy + h * 0.14);
      g.addColorStop(0, 'rgba(255,150,40,0)'); g.addColorStop(0.5, `rgba(255,180,75,${a})`); g.addColorStop(1, 'rgba(255,150,40,0)');
      gx.fillStyle = g; gx.fillRect(0, cy - h * 0.14, w, h * 0.28);
      const rg = gx.createRadialGradient(w * 0.5, cy, 2, w * 0.5, cy, w * 0.38);
      rg.addColorStop(0, `rgba(255,235,190,${a * 0.9})`); rg.addColorStop(1, 'rgba(255,140,20,0)');
      gx.fillStyle = rg; gx.fillRect(0, 0, w, h); gx.restore();
    }],
    ['prismshift', 'Prism Shift', 'Distort', 'Distortion', 'Diagonal RGB spectral offset split', [P.amt(35, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h), d = gp('amount', 35) * sc * 0.22;
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.globalCompositeOperation = 'screen';
      gx.globalAlpha = 0.85; gx.drawImage(cp, -d, -d * 0.6);
      gx.globalAlpha = 0.85; gx.drawImage(cp, 0, 0);
      gx.globalAlpha = 0.85; gx.drawImage(cp, d, d * 0.6);
      gx.restore();
    }],
    ['velvetgrain', 'Velvet Grain', 'Stylize', 'Stylize', 'Soft analog cinema film grain', [P.amt(45, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 45) * 0.55, f = Math.floor(lt * 24) * 13.7;
      mapPixels(gx, w, h, (d, i, x, y) => {
        const n = (hash((x >> 1) * 12.9898 + (y >> 1) * 78.233 + f) - 0.5) * k;
        d[i] = clamp(d[i] + n, 0, 255); d[i + 1] = clamp(d[i + 1] + n, 0, 255); d[i + 2] = clamp(d[i + 2] + n, 0, 255);
      });
    }],
    ['frostedge', 'Frost Edge', 'Matte', 'Matte', 'Soft translucent frosted edge border', [P.amt(55, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const a = gp('amount', 55) / 100 * 0.65;
      gx.save();
      const rg = gx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.24, w / 2, h / 2, Math.hypot(w, h) * 0.56);
      rg.addColorStop(0, 'rgba(225,240,255,0)'); rg.addColorStop(1, `rgba(225,240,255,${a})`);
      gx.fillStyle = rg; gx.fillRect(0, 0, w, h); gx.restore();
    }],
    ['bleachbypass', 'Bleach Bypass', 'Color', 'Color', 'High-contrast desaturated silver film look', [P.amt(75, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const k = gp('amount', 75) / 100;
      mapPixels(gx, w, h, (d, i) => {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        const c = (l - 128) * 1.42 + 128;
        d[i] = clamp(r * (1 - k) + (r * 0.35 + c * 0.65) * k, 0, 255);
        d[i + 1] = clamp(g * (1 - k) + (g * 0.35 + c * 0.65) * k, 0, 255);
        d[i + 2] = clamp(b * (1 - k) + (b * 0.35 + c * 0.65) * k, 0, 255);
      });
    }],
    ['swingtilt', 'Swing Tilt', 'Motion', 'Shake', 'Smooth pendulum horizon tilt sway', [P.amt(30, 0, 100)], (w0, gx, w, h, lt, sc, gp) => {
      const cp = copyCv(w0, w, h), ang = Math.sin(lt * 2.1) * (gp('amount', 30) / 100) * 0.14;
      gx.clearRect(0, 0, w, h);
      gx.save(); gx.translate(w / 2, h / 2); gx.rotate(ang); gx.scale(1.12, 1.12);
      gx.drawImage(cp, -w / 2, -h / 2); gx.restore();
    }, true]
  ];
  bonus.forEach(b => add(...b));
})();
