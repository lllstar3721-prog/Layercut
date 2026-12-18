(() => {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const SHAPE_CATEGORIES = [
    'All', 'Basic', 'Polygons', 'Stars', 'Arrows', 'Bubbles',
    'Badges', 'Frames', 'Symbols', 'UI', 'Lines', 'Abstract'
  ];

  const SHAPES_CATALOG = [
    // Basic
    { id: 'rect', name: 'Rectangle', cat: 'Basic' },
    { id: 'round', name: 'Rounded Rect', cat: 'Basic' },
    { id: 'pill', name: 'Pill', cat: 'Basic' },
    { id: 'circle', name: 'Circle / Ellipse', cat: 'Basic' },
    { id: 'chamfer', name: 'Chamfer Box', cat: 'Basic' },
    { id: 'squircle', name: 'Squircle', cat: 'Basic' },

    // Polygons
    { id: 'tri', name: 'Triangle', cat: 'Polygons' },
    { id: 'righttri', name: 'Right Triangle', cat: 'Polygons' },
    { id: 'diamond', name: 'Diamond', cat: 'Polygons' },
    { id: 'pentagon', name: 'Pentagon', cat: 'Polygons' },
    { id: 'hexagon', name: 'Hexagon', cat: 'Polygons' },
    { id: 'octagon', name: 'Octagon', cat: 'Polygons' },
    { id: 'trapezoid', name: 'Trapezoid', cat: 'Polygons' },
    { id: 'parallelogram', name: 'Parallelogram', cat: 'Polygons' },

    // Stars
    { id: 'star4', name: '4-Point Star', cat: 'Stars' },
    { id: 'star5', name: '5-Point Star', cat: 'Stars' },
    { id: 'star6', name: '6-Point Star', cat: 'Stars' },
    { id: 'star8', name: '8-Point Star', cat: 'Stars' },
    { id: 'star12', name: 'Sunburst 12', cat: 'Stars' },
    { id: 'spark', name: 'Sparkle', cat: 'Stars' },

    // Arrows
    { id: 'arrowR', name: 'Arrow Right', cat: 'Arrows' },
    { id: 'arrowDouble', name: 'Double Arrow', cat: 'Arrows' },
    { id: 'chevron', name: 'Chevron', cat: 'Arrows' },
    { id: 'pointer', name: 'Cursor Pointer', cat: 'Arrows' },

    // Bubbles
    { id: 'bubbleRound', name: 'Round Bubble', cat: 'Bubbles' },
    { id: 'bubbleRect', name: 'Rect Bubble', cat: 'Bubbles' },
    { id: 'bubbleThought', name: 'Thought Cloud', cat: 'Bubbles' },
    { id: 'bubbleShout', name: 'Shout Burst', cat: 'Bubbles' },

    // Badges
    { id: 'shield', name: 'Shield Badge', cat: 'Badges' },
    { id: 'ribbon', name: 'Ribbon Banner', cat: 'Badges' },
    { id: 'tag', name: 'Price Tag', cat: 'Badges' },
    { id: 'burstBadge', name: 'Seal Badge', cat: 'Badges' },

    // Frames
    { id: 'cornerFrame', name: 'Corner Brackets', cat: 'Frames' },
    { id: 'hudBox', name: 'HUD Frame', cat: 'Frames' },
    { id: 'crosshair', name: 'Crosshair Ring', cat: 'Frames' },
    { id: 'bracket', name: 'Split Frame', cat: 'Frames' },

    // Symbols
    { id: 'heart', name: 'Heart', cat: 'Symbols' },
    { id: 'bolt', name: 'Lightning', cat: 'Symbols' },
    { id: 'cross', name: 'Plus / Cross', cat: 'Symbols' },
    { id: 'crescent', name: 'Crescent', cat: 'Symbols' },

    // UI
    { id: 'togglePill', name: 'Switch Pill', cat: 'UI' },
    { id: 'searchBar', name: 'Search Bar', cat: 'UI' },
    { id: 'playBadge', name: 'Play Badge', cat: 'UI' },
    { id: 'notifPill', name: 'Notif Chip', cat: 'UI' },

    // Lines
    { id: 'waveLine', name: 'Wave Ribbon', cat: 'Lines' },
    { id: 'zigzag', name: 'Zigzag Bar', cat: 'Lines' },
    { id: 'lineDash', name: 'Divider Bar', cat: 'Lines' },

    // Abstract
    { id: 'blob1', name: 'Organic Blob', cat: 'Abstract' },
    { id: 'blob2', name: 'Liquid Pebble', cat: 'Abstract' },
    { id: 'petal', name: 'Four-Leaf', cat: 'Abstract' }
  ];

  function isBubble(kind) {
    return kind === 'bubbleRound' || kind === 'bubbleRect' || kind === 'bubbleThought' || kind === 'bubbleShout';
  }

  function polySidesFor(kind) {
    if (kind === 'tri' || kind === 'righttri') return 3;
    if (kind === 'diamond' || kind === 'trapezoid' || kind === 'parallelogram') return 4;
    if (kind === 'pentagon') return 5;
    if (kind === 'hexagon') return 6;
    if (kind === 'octagon') return 8;
    return 0;
  }

  function starCountFor(kind) {
    if (kind === 'star4') return 4;
    if (kind === 'star5') return 5;
    if (kind === 'star6') return 6;
    if (kind === 'star8') return 8;
    if (kind === 'star12' || kind === 'burstBadge') return 12;
    return 5;
  }

  function bubbleTailGeometry(w, h, opts) {
    const hw = w / 2, hh = h / 2;
    const deg = (opts && opts.tailAngle != null) ? opts.tailAngle : 132;
    const rad = deg * Math.PI / 180;
    const tailLen = clamp((opts && opts.tailLen != null) ? opts.tailLen : Math.min(w, h) * 0.24, 8, Math.max(w, h) * 1.4);
    const tailW = clamp((opts && opts.tailWidth != null) ? opts.tailWidth : Math.min(w, h) * 0.16, 8, Math.min(w, h) * 0.75);
    const tailCurve = clamp((opts && opts.tailCurve != null) ? opts.tailCurve : 12, -120, 120);
    const cos = Math.cos(rad), sin = Math.sin(rad);
    // Intersection of ray (cos, sin) with box (-hw..hw, -hh..hh)
    const txBox = Math.abs(cos) > 1e-4 ? hw / Math.abs(cos) : 1e9;
    const tyBox = Math.abs(sin) > 1e-4 ? hh / Math.abs(sin) : 1e9;
    const tBox = Math.min(txBox, tyBox);
    const rx = cos * tBox * 0.92;
    const ry = sin * tBox * 0.92;
    const tipX = cos * (tBox + tailLen);
    const tipY = sin * (tBox + tailLen);
    const nx = -sin, ny = cos;
    const baseA = [rx + nx * (tailW * 0.5), ry + ny * (tailW * 0.5)];
    const baseB = [rx - nx * (tailW * 0.5), ry - ny * (tailW * 0.5)];
    const ctrlA = [rx + (tipX - rx) * 0.45 + nx * (tailCurve + tailW * 0.15), ry + (tipY - ry) * 0.45 + ny * (tailCurve + tailW * 0.15)];
    const ctrlB = [rx + (tipX - rx) * 0.55 + nx * (tailCurve - tailW * 0.08), ry + (tipY - ry) * 0.55 + ny * (tailCurve - tailW * 0.08)];
    return { deg, rad, tailLen, tailW, tailCurve, rx, ry, tipX, tipY, baseA, baseB, ctrlA, ctrlB };
  }

  function traceRoundedRect(c, x, y, w, h, r) {
    const rad = clamp(r || 0, 0, Math.min(w, h) / 2);
    if (rad <= 0.5) { c.rect(x, y, w, h); return; }
    if (typeof c.roundRect === 'function') { c.roundRect(x, y, w, h, rad); return; }
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function tracePointsList(c, pts, closed = true) {
    if (!Array.isArray(pts) || pts.length < 2) return;
    c.beginPath();
    c.moveTo(pts[0].x, pts[0].y);
    const n = pts.length;
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const hasCurve = (a.hx2 || a.hy2 || b.hx1 || b.hy1);
      if (hasCurve) {
        c.bezierCurveTo(
          a.x + (a.hx2 || 0), a.y + (a.hy2 || 0),
          b.x + (b.hx1 || 0), b.y + (b.hy1 || 0),
          b.x, b.y
        );
      } else {
        c.lineTo(b.x, b.y);
      }
    }
    if (closed) c.closePath();
  }

  function traceShapePath(c, kind, w, h, opts = {}) {
    if (opts && opts.vectorMode && Array.isArray(opts.pointsList) && opts.pointsList.length >= 2) {
      tracePointsList(c, opts.pointsList, opts.closed !== false);
      return;
    }
    const hw = w / 2, hh = h / 2, rMin = Math.min(hw, hh);
    c.beginPath();
    if (kind === 'rect' || kind === 'round') {
      const rad = kind === 'round' ? clamp((opts.radius != null ? opts.radius : rMin * 0.28), 0, rMin) : clamp(opts.radius || 0, 0, rMin);
      traceRoundedRect(c, -hw, -hh, w, h, rad);
      return;
    }
    if (kind === 'pill' || kind === 'togglePill' || kind === 'searchBar' || kind === 'notifPill') {
      traceRoundedRect(c, -hw, -hh, w, h, rMin);
      if (kind === 'togglePill') {
        const kr = rMin * 0.68;
        c.moveTo(hw - rMin + kr, 0);
        c.arc(hw - rMin, 0, kr, 0, Math.PI * 2, true);
      }
      return;
    }
    if (kind === 'circle') {
      c.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
      return;
    }
    if (kind === 'squircle') {
      const k = 0.86;
      c.moveTo(0, -hh);
      c.bezierCurveTo(hw * k, -hh, hw, -hh * k, hw, 0);
      c.bezierCurveTo(hw, hh * k, hw * k, hh, 0, hh);
      c.bezierCurveTo(-hw * k, hh, -hw, hh * k, -hw, 0);
      c.bezierCurveTo(-hw, -hh * k, -hw * k, -hh, 0, -hh);
      c.closePath();
      return;
    }
    if (kind === 'chamfer') {
      const ch = clamp(opts.chamfer != null ? opts.chamfer : rMin * 0.32, 4, rMin * 0.9);
      const pts = [
        [-hw + ch, -hh], [hw - ch, -hh], [hw, -hh + ch], [hw, hh - ch],
        [hw - ch, hh], [-hw + ch, hh], [-hw, hh - ch], [-hw, -hh + ch]
      ];
      pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.closePath();
      return;
    }
    if (kind === 'tri') {
      c.moveTo(0, -hh); c.lineTo(hw, hh * 0.82); c.lineTo(-hw, hh * 0.82); c.closePath(); return;
    }
    if (kind === 'righttri') {
      c.moveTo(-hw, -hh); c.lineTo(hw, hh); c.lineTo(-hw, hh); c.closePath(); return;
    }
    if (kind === 'diamond') {
      c.moveTo(0, -hh); c.lineTo(hw, 0); c.lineTo(0, hh); c.lineTo(-hw, 0); c.closePath(); return;
    }
    if (kind === 'trapezoid') {
      const topInset = clamp(opts.skew != null ? opts.skew : 0.28, 0.05, 0.45) * w;
      c.moveTo(-hw + topInset, -hh); c.lineTo(hw - topInset, -hh); c.lineTo(hw, hh); c.lineTo(-hw, hh); c.closePath(); return;
    }
    if (kind === 'parallelogram') {
      const sk = clamp(opts.skew != null ? opts.skew : 0.24, 0.05, 0.45) * w;
      c.moveTo(-hw + sk, -hh); c.lineTo(hw, -hh); c.lineTo(hw - sk, hh); c.lineTo(-hw, hh); c.closePath(); return;
    }
    if (kind === 'pentagon' || kind === 'hexagon' || kind === 'octagon') {
      const sides = clamp(Math.round(opts.sides || polySidesFor(kind) || 6), 3, 24);
      for (let i = 0; i < sides; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / sides;
        const x = Math.cos(a) * hw, y = Math.sin(a) * hh;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath(); return;
    }
    if (kind === 'spark') {
      const ir = clamp(opts.inner != null ? opts.inner : 0.22, 0.08, 0.6);
      c.moveTo(0, -hh);
      c.quadraticCurveTo(hw * ir, -hh * ir, hw, 0);
      c.quadraticCurveTo(hw * ir, hh * ir, 0, hh);
      c.quadraticCurveTo(-hw * ir, hh * ir, -hw, 0);
      c.quadraticCurveTo(-hw * ir, -hh * ir, 0, -hh);
      c.closePath(); return;
    }
    if (kind === 'arrowR') {
      const shaft = hh * 0.42, headX = hw * 0.16;
      c.moveTo(-hw, -shaft); c.lineTo(headX, -shaft); c.lineTo(headX, -hh);
      c.lineTo(hw, 0); c.lineTo(headX, hh); c.lineTo(headX, shaft); c.lineTo(-hw, shaft);
      c.closePath(); return;
    }
    if (kind === 'arrowDouble') {
      const shaft = hh * 0.36, hl = hw * 0.34;
      c.moveTo(-hw, 0); c.lineTo(-hl, -hh); c.lineTo(-hl, -shaft); c.lineTo(hl, -shaft);
      c.lineTo(hl, -hh); c.lineTo(hw, 0); c.lineTo(hl, hh); c.lineTo(hl, shaft);
      c.lineTo(-hl, shaft); c.lineTo(-hl, hh); c.closePath(); return;
    }
    if (kind === 'chevron') {
      c.moveTo(-hw * 0.7, -hh); c.lineTo(0, -hh); c.lineTo(hw * 0.85, 0);
      c.lineTo(0, hh); c.lineTo(-hw * 0.7, hh); c.lineTo(hw * 0.12, 0); c.closePath(); return;
    }
    if (kind === 'pointer') {
      c.moveTo(-hw * 0.55, -hh); c.lineTo(hw * 0.85, hh * 0.12); c.lineTo(hw * 0.12, hh * 0.25);
      c.lineTo(hw * 0.42, hh * 0.88); c.lineTo(hw * 0.08, hh); c.lineTo(-hw * 0.22, hh * 0.36);
      c.lineTo(-hw * 0.55, hh * 0.72); c.closePath(); return;
    }
    if (isBubble(kind)) {
      const rad = kind === 'bubbleRect'
        ? clamp(opts.radius != null ? opts.radius : 18, 0, rMin * 0.65)
        : (kind === 'bubbleRound' ? clamp(opts.radius != null ? opts.radius : rMin * 0.55, 8, rMin) : rMin * 0.5);
      const g = bubbleTailGeometry(w, h, opts);
      if (kind === 'bubbleShout') {
        const spikes = 14;
        for (let i = 0; i < spikes * 2; i++) {
          const a = -Math.PI / 2 + i * Math.PI / spikes;
          const r = i % 2 ? 0.76 : 1.0;
          const x = Math.cos(a) * hw * r, y = Math.sin(a) * hh * r;
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.closePath();
      } else if (kind === 'bubbleThought') {
        c.ellipse(0, 0, hw * 0.94, hh * 0.82, 0, 0, Math.PI * 2);
        const dotR1 = clamp(g.tailW * 0.24, 4, 24);
        const dotR2 = dotR1 * 0.62;
        const p1x = g.rx + (g.tipX - g.rx) * 0.35, p1y = g.ry + (g.tipY - g.ry) * 0.35;
        const p2x = g.rx + (g.tipX - g.rx) * 0.78, p2y = g.ry + (g.tipY - g.ry) * 0.78;
        c.moveTo(p1x + dotR1, p1y); c.arc(p1x, p1y, dotR1, 0, Math.PI * 2);
        c.moveTo(p2x + dotR2, p2y); c.arc(p2x, p2y, dotR2, 0, Math.PI * 2);
        return;
      } else {
        traceRoundedRect(c, -hw, -hh, w, h, rad);
      }
      // Curved speech tail attached smoothly to the body
      c.moveTo(g.baseA[0], g.baseA[1]);
      c.quadraticCurveTo(g.ctrlA[0], g.ctrlA[1], g.tipX, g.tipY);
      c.quadraticCurveTo(g.ctrlB[0], g.ctrlB[1], g.baseB[0], g.baseB[1]);
      c.closePath();
      return;
    }
    if (kind === 'shield') {
      c.moveTo(0, -hh); c.lineTo(hw * 0.9, -hh * 0.72);
      c.bezierCurveTo(hw * 0.92, hh * 0.18, hw * 0.52, hh * 0.72, 0, hh);
      c.bezierCurveTo(-hw * 0.52, hh * 0.72, -hw * 0.92, hh * 0.18, -hw * 0.9, -hh * 0.72);
      c.closePath(); return;
    }
    if (kind === 'ribbon') {
      const notch = hw * 0.22;
      c.moveTo(-hw, -hh * 0.55); c.lineTo(hw, -hh * 0.55);
      c.lineTo(hw - notch, 0); c.lineTo(hw, hh * 0.55);
      c.lineTo(-hw, hh * 0.55); c.lineTo(-hw + notch, 0);
      c.closePath(); return;
    }
    if (kind === 'tag') {
      c.moveTo(-hw, -hh * 0.65); c.lineTo(hw * 0.42, -hh * 0.65); c.lineTo(hw, 0);
      c.lineTo(hw * 0.42, hh * 0.65); c.lineTo(-hw, hh * 0.65); c.closePath(); return;
    }
    if (kind === 'cornerFrame') {
      const th = rMin * 0.18, arm = rMin * 0.62;
      // Top-left L, top-right L, bottom-right L, bottom-left L
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      corners.forEach(([sx, sy]) => {
        c.moveTo(sx * hw, sy * hh);
        c.lineTo(sx * (hw - arm), sy * hh);
        c.lineTo(sx * (hw - arm), sy * (hh - th));
        c.lineTo(sx * (hw - th), sy * (hh - th));
        c.lineTo(sx * (hw - th), sy * (hh - arm));
        c.lineTo(sx * hw, sy * (hh - arm));
        c.closePath();
      });
      return;
    }
    if (kind === 'hudBox') {
      const ch = rMin * 0.24;
      c.moveTo(-hw + ch, -hh); c.lineTo(hw, -hh); c.lineTo(hw, hh - ch);
      c.lineTo(hw - ch, hh); c.lineTo(-hw, hh); c.lineTo(-hw, -hh + ch); c.closePath(); return;
    }
    if (kind === 'crosshair') {
      const rOut = rMin, rIn = rMin * 0.72;
      c.arc(0, 0, rOut, 0, Math.PI * 2);
      c.moveTo(rIn, 0); c.arc(0, 0, rIn, 0, Math.PI * 2, true);
      return;
    }
    if (kind === 'bracket') {
      const t = hw * 0.18, b = hw * 0.42;
      c.moveTo(-hw, -hh); c.lineTo(-hw + b, -hh); c.lineTo(-hw + b, -hh + t); c.lineTo(-hw + t, -hh + t);
      c.lineTo(-hw + t, hh - t); c.lineTo(-hw + b, hh - t); c.lineTo(-hw + b, hh); c.lineTo(-hw, hh); c.closePath();
      c.moveTo(hw, -hh); c.lineTo(hw - b, -hh); c.lineTo(hw - b, -hh + t); c.lineTo(hw - t, -hh + t);
      c.lineTo(hw - t, hh - t); c.lineTo(hw - b, hh - t); c.lineTo(hw - b, hh); c.lineTo(hw, hh); c.closePath();
      return;
    }
    if (kind === 'heart') {
      c.moveTo(0, hh * 0.85);
      c.bezierCurveTo(-hw * 1.15, hh * 0.2, -hw * 1.05, -hh * 0.9, 0, -hh * 0.32);
      c.bezierCurveTo(hw * 1.05, -hh * 0.9, hw * 1.15, hh * 0.2, 0, hh * 0.85);
      c.closePath(); return;
    }
    if (kind === 'bolt') {
      c.moveTo(hw * 0.16, -hh); c.lineTo(-hw * 0.7, hh * 0.08); c.lineTo(-hw * 0.06, hh * 0.08);
      c.lineTo(-hw * 0.22, hh); c.lineTo(hw * 0.72, -hh * 0.12); c.lineTo(hw * 0.06, -hh * 0.12);
      c.closePath(); return;
    }
    if (kind === 'cross') {
      const bar = clamp((opts.inner != null ? opts.inner : 0.36), 0.12, 0.7) * rMin;
      c.moveTo(-bar, -hh); c.lineTo(bar, -hh); c.lineTo(bar, -bar); c.lineTo(hw, -bar);
      c.lineTo(hw, bar); c.lineTo(bar, bar); c.lineTo(bar, hh); c.lineTo(-bar, hh);
      c.lineTo(-bar, bar); c.lineTo(-hw, bar); c.lineTo(-hw, -bar); c.lineTo(-bar, -bar);
      c.closePath(); return;
    }
    if (kind === 'crescent') {
      c.arc(0, 0, rMin * 0.95, 0.6, Math.PI * 2 - 0.6);
      c.bezierCurveTo(-rMin * 0.1, -rMin * 0.35, -rMin * 0.1, rMin * 0.35, Math.cos(0.6) * rMin * 0.95, Math.sin(0.6) * rMin * 0.95);
      c.closePath(); return;
    }
    if (kind === 'playBadge') {
      traceRoundedRect(c, -hw, -hh, w, h, rMin * 0.45);
      c.moveTo(-rMin * 0.26, -rMin * 0.38);
      c.lineTo(-rMin * 0.26, rMin * 0.38);
      c.lineTo(rMin * 0.42, 0);
      c.closePath(); return;
    }
    if (kind === 'waveLine') {
      const amp = hh * 0.42, thick = hh * 0.22;
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, x = -hw + u * w, y = Math.sin(u * Math.PI * 3) * amp - thick;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      for (let i = 24; i >= 0; i--) {
        const u = i / 24, x = -hw + u * w, y = Math.sin(u * Math.PI * 3) * amp + thick;
        c.lineTo(x, y);
      }
      c.closePath(); return;
    }
    if (kind === 'zigzag') {
      const steps = 6, amp = hh * 0.45, thick = hh * 0.2;
      for (let i = 0; i <= steps; i++) {
        const x = -hw + (i / steps) * w, y = (i % 2 ? amp : -amp) - thick;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const x = -hw + (i / steps) * w, y = (i % 2 ? amp : -amp) + thick;
        c.lineTo(x, y);
      }
      c.closePath(); return;
    }
    if (kind === 'lineDash') {
      const segs = 4, segW = w / (segs * 1.5), th = Math.max(4, hh * 0.22);
      for (let i = 0; i < segs; i++) {
        const sx = -hw + i * (segW * 1.5);
        traceRoundedRect(c, sx, -th / 2, segW, th, th / 2);
      }
      return;
    }
    if (kind === 'blob1' || kind === 'blob2') {
      const lobes = kind === 'blob1' ? 7 : 5;
      const amp = kind === 'blob1' ? 0.19 : 0.14;
      const pts = [];
      for (let i = 0; i < lobes; i++) {
        const a = (i / lobes) * Math.PI * 2;
        const r = 0.82 + Math.sin(i * 2.3 + (kind === 'blob2' ? 1.1 : 0)) * amp;
        pts.push([Math.cos(a) * hw * r, Math.sin(a) * hh * r]);
      }
      for (let i = 0; i < lobes; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % lobes];
        const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5;
        if (i === 0) c.moveTo((pts[lobes - 1][0] + p0[0]) * 0.5, (pts[lobes - 1][1] + p0[1]) * 0.5);
        c.quadraticCurveTo(p0[0], p0[1], mx, my);
      }
      c.closePath(); return;
    }
    if (kind === 'petal') {
      for (let i = 0; i < 4; i++) {
        const a0 = i * Math.PI / 2;
        const nx = Math.cos(a0) * hw, ny = Math.sin(a0) * hh;
        const px = -Math.sin(a0) * hw * 0.45, py = Math.cos(a0) * hh * 0.45;
        if (i === 0) c.moveTo(0, 0);
        c.quadraticCurveTo(nx * 0.65 + px, ny * 0.65 + py, nx, ny);
        c.quadraticCurveTo(nx * 0.65 - px, ny * 0.65 - py, 0, 0);
      }
      c.closePath(); return;
    }

    // Default stars (star4, star5, star6, star8, star12, burstBadge)
    const n = clamp(Math.round((opts && opts.points) || starCountFor(kind)), 3, 24);
    const defIr = kind === 'star4' ? 0.3 : kind === 'star6' ? 0.55 : kind === 'burstBadge' ? 0.82 : kind === 'star12' ? 0.65 : 0.45;
    const ir = clamp((opts && opts.inner != null) ? opts.inner : defIr, 0.12, 0.92);
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / n;
      const rr = i % 2 ? ir : 1;
      const x = Math.cos(a) * hw * rr, y = Math.sin(a) * hh * rr;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  }

  function shapePerimeter(kind, w, h, opts = {}) {
    if (opts && opts.vectorMode && Array.isArray(opts.pointsList) && opts.pointsList.length >= 2) {
      let sum = 0;
      const pts = opts.pointsList, n = pts.length, cnt = opts.closed === false ? n - 1 : n;
      for (let i = 0; i < cnt; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        sum += Math.hypot(b.x - a.x, b.y - a.y);
      }
      return Math.max(10, sum);
    }
    if (kind === 'circle' || kind === 'squircle') return Math.PI * (w + h) * 0.5;
    if (kind === 'rect' || kind === 'round' || kind === 'pill') return 2 * (w + h);
    if (kind === 'tri' || kind === 'righttri') return w + 2 * Math.hypot(w / 2, h * 0.9);
    if (kind === 'diamond') return 4 * Math.hypot(w / 2, h / 2);
    if (kind === 'pentagon' || kind === 'hexagon' || kind === 'octagon') {
      const s = clamp(Math.round(opts.sides || polySidesFor(kind) || 6), 3, 24);
      return s * Math.hypot(w, h) * Math.sin(Math.PI / s);
    }
    const n = clamp(Math.round((opts && opts.points) || starCountFor(kind) || 5), 3, 24);
    return n * 2 * Math.hypot(w * 0.25, h * 0.25);
  }

  function convertShapeToPath(kind, w, h, opts = {}) {
    const hw = w / 2, hh = h / 2, rMin = Math.min(hw, hh);
    if (Array.isArray(opts.pointsList) && opts.pointsList.length >= 3) {
      return opts.pointsList.map(p => ({ ...p }));
    }
    if (kind === 'circle' || kind === 'squircle') {
      const k = 0.55228;
      return [
        { x: 0, y: -hh, hx1: -hw * k, hy1: 0, hx2: hw * k, hy2: 0 },
        { x: hw, y: 0, hx1: 0, hy1: -hh * k, hx2: 0, hy2: hh * k },
        { x: 0, y: hh, hx1: hw * k, hy1: 0, hx2: -hw * k, hy2: 0 },
        { x: -hw, y: 0, hx1: 0, hy1: hh * k, hx2: 0, hy2: -hh * k }
      ];
    }
    if (kind === 'tri') return [{ x: 0, y: -hh }, { x: hw, y: hh * 0.82 }, { x: -hw, y: hh * 0.82 }];
    if (kind === 'righttri') return [{ x: -hw, y: -hh }, { x: hw, y: hh }, { x: -hw, y: hh }];
    if (kind === 'diamond') return [{ x: 0, y: -hh }, { x: hw, y: 0 }, { x: 0, y: hh }, { x: -hw, y: 0 }];
    if (kind === 'pentagon' || kind === 'hexagon' || kind === 'octagon') {
      const sides = clamp(Math.round(opts.sides || polySidesFor(kind) || 6), 3, 24);
      return Array.from({ length: sides }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / sides;
        return { x: Math.round(Math.cos(a) * hw), y: Math.round(Math.sin(a) * hh) };
      });
    }
    if (kind === 'star4' || kind === 'star5' || kind === 'star6' || kind === 'star8' || kind === 'star12') {
      const n = clamp(Math.round(opts.points || starCountFor(kind)), 3, 24);
      const ir = clamp(opts.inner != null ? opts.inner : (kind === 'star4' ? 0.3 : kind === 'star6' ? 0.55 : 0.45), 0.12, 0.92);
      return Array.from({ length: n * 2 }, (_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? ir : 1;
        return { x: Math.round(Math.cos(a) * hw * rr), y: Math.round(Math.sin(a) * hh * rr) };
      });
    }
    if (kind === 'arrowR') {
      const sh = hh * 0.42, hx = hw * 0.16;
      return [
        { x: -hw, y: -sh }, { x: hx, y: -sh }, { x: hx, y: -hh }, { x: hw, y: 0 },
        { x: hx, y: hh }, { x: hx, y: sh }, { x: -hw, y: sh }
      ];
    }
    if (kind === 'heart') {
      return [
        { x: 0, y: hh * 0.85, hx1: hw * 0.55, hy1: -hh * 0.2, hx2: -hw * 0.55, hy2: -hh * 0.2 },
        { x: -hw * 0.9, y: -hh * 0.25, hx1: 0, hy1: hh * 0.45, hx2: 0, hy2: -hh * 0.5 },
        { x: 0, y: -hh * 0.32, hx1: -hw * 0.35, hy1: -hh * 0.4, hx2: hw * 0.35, hy2: -hh * 0.4 },
        { x: hw * 0.9, y: -hh * 0.25, hx1: 0, hy1: -hh * 0.5, hx2: 0, hy2: hh * 0.45 }
      ];
    }
    if (kind === 'bolt') {
      return [
        { x: hw * 0.16, y: -hh }, { x: -hw * 0.7, y: hh * 0.08 }, { x: -hw * 0.06, y: hh * 0.08 },
        { x: -hw * 0.22, y: hh }, { x: hw * 0.72, y: -hh * 0.12 }, { x: hw * 0.06, y: -hh * 0.12 }
      ];
    }
    // Rounded rect / rect / bubble default 4-corner (with tail for bubbles)
    if (isBubble(kind)) {
      const g = bubbleTailGeometry(w, h, opts);
      return [
        { x: -hw, y: -hh }, { x: hw, y: -hh }, { x: hw, y: hh },
        { x: g.baseB[0], y: g.baseB[1] }, { x: g.tipX, y: g.tipY }, { x: g.baseA[0], y: g.baseA[1] },
        { x: -hw, y: hh }
      ];
    }
    const rad = clamp(opts.radius || 0, 0, rMin);
    if (rad <= 1) {
      return [{ x: -hw, y: -hh }, { x: hw, y: -hh }, { x: hw, y: hh }, { x: -hw, y: hh }];
    }
    const k = rad * 0.55;
    return [
      { x: -hw + rad, y: -hh, hx1: -k, hy1: 0, hx2: 0, hy2: 0 },
      { x: hw - rad, y: -hh, hx1: 0, hy1: 0, hx2: k, hy2: 0 },
      { x: hw, y: -hh + rad, hx1: 0, hy1: -k, hx2: 0, hy2: 0 },
      { x: hw, y: hh - rad, hx1: 0, hy1: 0, hx2: 0, hy2: k },
      { x: hw - rad, y: hh, hx1: k, hy1: 0, hx2: 0, hy2: 0 },
      { x: -hw + rad, y: hh, hx1: 0, hy1: 0, hx2: -k, hy2: 0 },
      { x: -hw, y: hh - rad, hx1: 0, hy1: k, hx2: 0, hy2: 0 },
      { x: -hw, y: -hh + rad, hx1: 0, hy1: 0, hx2: 0, hy2: -k }
    ];
  }

  function renderShapeIconCanvas(canvas, kind, color = '#f2f2f2') {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    const sz = Math.min(w, h) * 0.62;
    traceShapePath(ctx, kind, sz, sz * (kind === 'ribbon' || kind === 'togglePill' || kind === 'searchBar' || kind === 'notifPill' || kind === 'waveLine' || kind === 'zigzag' || kind === 'lineDash' ? 0.58 : 1), {
      radius: kind === 'round' ? sz * 0.22 : (kind === 'bubbleRect' ? 6 : undefined),
      tailLen: sz * 0.26,
      tailWidth: sz * 0.22,
      tailAngle: 132
    });
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  window.LC_SHAPES = {
    CATEGORIES: SHAPE_CATEGORIES,
    CATALOG: SHAPES_CATALOG,
    isBubble,
    polySidesFor,
    starCountFor,
    bubbleTailGeometry,
    tracePointsList,
    traceShapePath,
    shapePerimeter,
    convertShapeToPath,
    renderShapeIconCanvas
  };
})();
