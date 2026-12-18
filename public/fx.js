(() => {
  'use strict';

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  function bez(c, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const [x1, y1, x2, y2] = c;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 18; i++) {
      t = (lo + hi) / 2;
      const cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
      if (cx < x) lo = t; else hi = t;
    }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  }

  function parseHexRgb(hex) {
    const str = String(hex || '').trim();
    const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(str);
    if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    const rm = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(str);
    if (rm) return [clamp(+rm[1], 0, 255), clamp(+rm[2], 0, 255), clamp(+rm[3], 0, 255)];
    return [180, 255, 57];
  }

  function lerpColor(c1, c2, u) {
    const a = parseHexRgb(c1), b = parseHexRgb(c2);
    const t = clamp(u, 0, 1);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return '#' + [r, g, bl].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function evalFxParam(item, key, L, t, fallback) {
    const kfs = item.kf && item.kf[key];
    if (!kfs || !kfs.length) {
      return item.params && item.params[key] != null ? item.params[key] : fallback;
    }
    const lt = t - (L ? L.start : 0);
    if (lt <= kfs[0].t) return kfs[0].v;
    const last = kfs[kfs.length - 1];
    if (lt >= last.t) return last.v;
    let i = 0;
    while (i + 1 < kfs.length && kfs[i + 1].t < lt) i++;
    const A = kfs[i], B = kfs[i + 1];
    let u = (lt - A.t) / Math.max(1e-6, B.t - A.t);
    u = A.e === 'hold' ? 0 : bez(A.e || [0, 0, 1, 1], u);
    return A.v + (B.v - A.v) * u;
  }

  function evalFxColor(item, key, L, t, fallback) {
    const kfs = item.kf && item.kf[key];
    if (!kfs || !kfs.length) {
      return (item.params && item.params[key]) || fallback;
    }
    const lt = t - (L ? L.start : 0);
    if (lt <= kfs[0].t) return kfs[0].v || fallback;
    const last = kfs[kfs.length - 1];
    if (lt >= last.t) return last.v || fallback;
    let i = 0;
    while (i + 1 < kfs.length && kfs[i + 1].t < lt) i++;
    const A = kfs[i], B = kfs[i + 1];
    let u = (lt - A.t) / Math.max(1e-6, B.t - A.t);
    u = A.e === 'hold' ? 0 : bez(A.e || [0, 0, 1, 1], u);
    return lerpColor(A.v || fallback, B.v || fallback, u);
  }

  /* ================= TEXT ANIMATIONS (TEXT-ONLY) ================= */
  const TEXT_ANIMS = [
    { id: 'type', name: 'Typewriter', cat: 'Reveal', thumb: 'effects/thumb/textprogress.typewriter.webp', desc: 'Types characters one by one' },
    { id: 'textblips', name: 'Blips Typewriter', cat: 'Reveal', thumb: 'effects/thumb/textblips.typewriter.webp', desc: 'Snappy pop-in cursor typewriter' },
    { id: 'wordfade', name: 'Word Fade', cat: 'Reveal', thumb: 'effects/thumb/textprogress.fade-in-by-word.webp', desc: 'Reveals characters smoothly' },
    { id: 'pop', name: 'Pop In', cat: 'Motion', thumb: 'effects/thumb/textprogress.pop-in.webp', desc: 'Bouncy scale pop entrance' },
    { id: 'up', name: 'Slide Up', cat: 'Motion', thumb: 'effects/thumb/textprogress.slide-up-by-letter.webp', desc: 'Letters rise upward into place' },
    { id: 'textspacing', name: 'Text Spacing', cat: 'Motion', thumb: 'effects/thumb/textspacing.webp', desc: 'Tracking expands & settles into place' },
    { id: 'fade', name: 'Fade In', cat: 'Reveal', thumb: 'effects/thumb/fade.webp', desc: 'Smooth opacity fade in' },
    { id: 'left', name: 'Slide In', cat: 'Motion', thumb: 'effects/thumb/wipe.webp', desc: 'Slides smoothly from left' },
    { id: 'spincascade', name: 'Spin Cascade', cat: '3D / Spin', thumb: 'effects/thumb/texttransform.spin-cascade.webp', desc: 'Letters spin & settle in order' },
    { id: 'text3d', name: '3D Flip In', cat: '3D / Spin', thumb: 'effects/thumb/text3d.webp', desc: '3D card flip per character' },
    { id: 'wave', name: 'Wave', cat: 'Loop', thumb: 'effects/thumb/texttransform.wave.webp', desc: 'Smooth sine wave across letters' },
    { id: 'scramble', name: 'Scramble', cat: 'Decode', thumb: 'effects/thumb/textrandomizer.scramble.webp', desc: 'Scrambled glyphs resolve to text' },
    { id: 'wavy', name: 'Wavy Shake', cat: 'Shake', thumb: 'effects/thumb/textshake.wavy.webp', desc: 'Organic wavy letter drift' },
    { id: 'floaty', name: 'Floaty', cat: 'Shake', thumb: 'effects/thumb/textshake.floaty.webp', desc: 'Gentle floating per-letter motion' },
    { id: 'dizzy', name: 'Dizzy', cat: 'Shake', thumb: 'effects/thumb/textshake.dizzy.webp', desc: 'Orbital spinning letter drift' },
    { id: 'wobbly', name: 'Wobbly', cat: 'Shake', thumb: 'effects/thumb/textshake.wobbly.webp', desc: 'Elastic letter tilt wobble' },
    { id: 'nervous', name: 'Nervous', cat: 'Shake', thumb: 'effects/thumb/textshake.nervous.webp', desc: 'High-energy jittery letters' }
  ];

  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&*';

  const REVEAL_ANIMS = new Set(['type', 'textblips', 'fade', 'wordfade', 'pop', 'up', 'left', 'textspacing', 'spincascade', 'text3d', 'scramble']);

  function evalSingleTextAnim(a, lt, charIdx, totalChars) {
    const out = { dx: 0, dy: 0, rot: 0, scale: 1, sx: 1, alpha: 1, charOverride: null, visible: true };
    if (!a || !a.type || a.on === false) return out;
    const kfAt = (k, def) => {
      const kfs = a.kf && a.kf[k];
      if (!kfs || !kfs.length) return a[k] != null ? a[k] : def;
      if (lt <= kfs[0].t) return kfs[0].v;
      const last = kfs[kfs.length - 1];
      if (lt >= last.t) return last.v;
      let i = 0;
      while (i + 1 < kfs.length && kfs[i + 1].t < lt) i++;
      const A = kfs[i], B = kfs[i + 1];
      let ku = (lt - A.t) / Math.max(1e-6, B.t - A.t);
      ku = A.e === 'hold' ? 0 : bez(A.e || [0, 0, 1, 1], ku);
      return A.v + (B.v - A.v) * ku;
    };
    const alt = lt - kfAt('start', 0);
    const dur = Math.max(0.1, kfAt('dur', 0.8));
    const strength = kfAt('strength', 1);
    if (alt < 0) {
      // Reveal anims wait at their initial frame until start delay is reached; loop/shake anims sit neutral
      if (!REVEAL_ANIMS.has(a.type)) return out;
    }
    const clampedT = Math.max(0, alt);
    const u = clamp(clampedT / dur, 0, 1);
    const stagger = totalChars > 1 ? (charIdx / (totalChars - 1)) * 0.55 : 0;
    const cu = clamp((u - stagger) / Math.max(0.12, 1 - 0.55), 0, 1);
    const easeOut = 1 - Math.pow(1 - cu, 3);

    switch (a.type) {
      case 'type': {
        const count = Math.ceil(totalChars * u);
        if (charIdx >= count) out.visible = false;
        break;
      }
      case 'textblips': {
        const count = Math.ceil(totalChars * u);
        if (charIdx >= count) {
          out.visible = false;
        } else if (charIdx === count - 1 && u < 0.99 && clampedT > 0) {
          out.scale = 1 + 0.35 * strength;
          out.alpha = 0.85;
        }
        break;
      }
      case 'textspacing': {
        const e = 1 - Math.pow(1 - u, 3);
        const center = (totalChars - 1) * 0.5;
        out.dx = (charIdx - center) * (1 - e) * 28 * strength;
        out.alpha = clamp(e * 1.4, 0, 1);
        break;
      }
      case 'fade': {
        out.alpha = 1 - Math.pow(1 - u, 2.2);
        break;
      }
      case 'wordfade': {
        out.alpha = easeOut;
        out.dy = (1 - easeOut) * 10 * strength;
        break;
      }
      case 'pop': {
        const c1 = 1.70158, c3 = c1 + 1;
        const back = cu === 0 ? 0 : 1 + c3 * Math.pow(cu - 1, 3) + c1 * Math.pow(cu - 1, 2);
        out.scale = Math.max(0.01, back);
        out.alpha = clamp(cu * 3.5, 0, 1);
        break;
      }
      case 'up': {
        out.dy = (1 - easeOut) * 44 * strength;
        out.alpha = easeOut;
        break;
      }
      case 'left': {
        const e = 1 - Math.pow(1 - u, 3);
        out.dx = -(1 - e) * 140 * strength;
        out.alpha = e;
        break;
      }
      case 'spincascade': {
        out.rot = (1 - easeOut) * -140 * strength;
        out.scale = 0.4 + 0.6 * easeOut;
        out.alpha = easeOut;
        break;
      }
      case 'text3d': {
        out.sx = Math.max(0.05, Math.sin(easeOut * Math.PI * 0.5));
        out.dy = (1 - easeOut) * -18 * strength;
        out.alpha = easeOut;
        break;
      }
      case 'wave': {
        const phase = clampedT * 5.5 - charIdx * 0.65;
        out.dy = Math.sin(phase) * 14 * strength;
        out.rot = Math.cos(phase) * 5 * strength;
        break;
      }
      case 'scramble': {
        if (cu < 0.999) {
          const step = Math.floor(clampedT * 18) + charIdx * 7;
          out.charOverride = SCRAMBLE_CHARS[Math.floor(hash(step) * SCRAMBLE_CHARS.length)];
        }
        out.alpha = clamp(cu * 3 + 0.25, 0, 1);
        break;
      }
      case 'wavy': {
        out.dx = Math.sin(clampedT * 3.8 + charIdx * 0.9) * 6 * strength;
        out.dy = Math.cos(clampedT * 4.2 + charIdx * 1.1) * 10 * strength;
        out.rot = Math.sin(clampedT * 3.0 + charIdx * 0.7) * 6 * strength;
        break;
      }
      case 'floaty': {
        out.dy = Math.sin(clampedT * 2.2 + charIdx * 0.8) * 12 * strength;
        out.rot = Math.sin(clampedT * 1.6 + charIdx * 0.5) * 4 * strength;
        break;
      }
      case 'dizzy': {
        const ph = clampedT * 4.2 + charIdx * 0.85;
        out.dx = Math.cos(ph) * 9 * strength;
        out.dy = Math.sin(ph) * 9 * strength;
        out.rot = Math.sin(ph * 0.5) * 12 * strength;
        break;
      }
      case 'wobbly': {
        const ph = clampedT * 5.0 + charIdx * 0.75;
        out.rot = Math.sin(ph) * 16 * strength;
        out.scale = 1 + Math.cos(ph * 2) * 0.08 * strength;
        break;
      }
      case 'nervous': {
        const f = Math.floor(clampedT * 24);
        out.dx = (hash(f * 13 + charIdx * 3) - 0.5) * 14 * strength;
        out.dy = (hash(f * 29 + charIdx * 7) - 0.5) * 14 * strength;
        out.rot = (hash(f * 41 + charIdx * 11) - 0.5) * 16 * strength;
        break;
      }
    }
    return out;
  }

  function evalTextCharState(L, lt, charIdx, totalChars) {
    const out = { dx: 0, dy: 0, rot: 0, scale: 1, sx: 1, alpha: 1, charOverride: null, visible: true };
    const list = (Array.isArray(L.anims) && L.anims.length) ? L.anims : (L.anim ? [L.anim] : []);
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a || !a.type || a.on === false) continue;
      const st = evalSingleTextAnim(a, lt, charIdx, totalChars);
      out.dx += st.dx;
      out.dy += st.dy;
      out.rot += st.rot;
      out.scale *= st.scale;
      out.sx *= st.sx;
      out.alpha *= st.alpha;
      if (!st.visible) out.visible = false;
      if (st.charOverride) out.charOverride = st.charOverride;
    }
    return out;
  }

  /* ================= ABSENTMOTION EFFECTS CATALOG ================= */
  const EFFECTS = [
    // MOVE / TRANSFORM
    {
      id: 'autoshake', name: 'Auto-Shake', cat: 'Move',
      desc: 'Smooth procedural camera/layer shake',
      params: [
        { k: 'mag', label: 'Magnitude', min: 0, max: 160, step: 1, def: 24 },
        { k: 'speed', label: 'Speed', min: 0.2, max: 12, step: 0.1, def: 3.5 },
        { k: 'rot', label: 'Angle Shake', min: 0, max: 35, step: 0.5, def: 4 }
      ]
    },
    {
      id: 'oscillate', name: 'Oscillate', cat: 'Move',
      desc: 'Smooth sine-wave back & forth motion',
      params: [
        { k: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 1, def: 90 },
        { k: 'freq', label: 'Frequency', min: 0.1, max: 10, step: 0.1, def: 1.5 },
        { k: 'mag', label: 'Magnitude', min: 0, max: 300, step: 1, def: 32 }
      ]
    },
    {
      id: 'swing', name: 'Swing', cat: 'Move',
      desc: 'Pendulum rotation back and forth',
      params: [
        { k: 'freq', label: 'Frequency', min: 0.1, max: 8, step: 0.1, def: 1.2 },
        { k: 'a1', label: 'Angle 1 (°)', min: -90, max: 90, step: 1, def: -14 },
        { k: 'a2', label: 'Angle 2 (°)', min: -90, max: 90, step: 1, def: 14 }
      ]
    },
    {
      id: 'spin', name: 'Spin', cat: 'Move',
      desc: 'Continuous rotation speed (°/sec)',
      params: [
        { k: 'speed', label: 'Speed (°/s)', min: -720, max: 720, step: 5, def: 90 }
      ]
    },
    {
      id: 'pulsesize', name: 'Pulse Size', cat: 'Move',
      desc: 'Rhythmic grow and shrink pulse',
      params: [
        { k: 'freq', label: 'Frequency', min: 0.2, max: 10, step: 0.1, def: 2 },
        { k: 'amount', label: 'Amount (%)', min: 0, max: 100, step: 1, def: 18 }
      ]
    },
    {
      id: 'pulseopacity', name: 'Pulse Opacity', cat: 'Move',
      desc: 'Breathing opacity pulse',
      params: [
        { k: 'freq', label: 'Frequency', min: 0.2, max: 10, step: 0.1, def: 2 },
        { k: 'min', label: 'Min Alpha (%)', min: 0, max: 100, step: 1, def: 25 }
      ]
    },
    {
      id: 'randomjitter', name: 'Random Jitter', cat: 'Move',
      desc: 'Stepped random position jitter',
      params: [
        { k: 'mag', label: 'Distance', min: 0, max: 120, step: 1, def: 18 },
        { k: 'rate', label: 'Steps / sec', min: 1, max: 30, step: 1, def: 12 }
      ]
    },
    {
      id: 'randomdisplace', name: 'Random Displace', cat: 'Move',
      desc: 'Smooth random drift across X & Y',
      params: [
        { k: 'mag', label: 'Magnitude', min: 0, max: 200, step: 1, def: 45 },
        { k: 'speed', label: 'Evolution', min: 0.1, max: 10, step: 0.1, def: 1.5 }
      ]
    },
    {
      id: 'beatzoom', name: 'Beat Zoom', cat: 'Move',
      desc: 'Punchy rhythmic beat zoom kick',
      params: [
        { k: 'bpm', label: 'BPM', min: 60, max: 200, step: 1, def: 128 },
        { k: 'punch', label: 'Punch (%)', min: 0, max: 80, step: 1, def: 22 }
      ]
    },
    {
      id: 'beatrotate', name: 'Beat Rotate', cat: 'Move',
      desc: 'Rhythmic BPM angle snap kick',
      params: [
        { k: 'bpm', label: 'BPM', min: 60, max: 200, step: 1, def: 128 },
        { k: 'angle', label: 'Angle (°)', min: -45, max: 45, step: 0.5, def: 10 }
      ]
    },
    {
      id: 'beatshake', name: 'Beat Shake', cat: 'Move',
      desc: 'Impact camera shake on every beat',
      params: [
        { k: 'bpm', label: 'BPM', min: 60, max: 200, step: 1, def: 128 },
        { k: 'mag', label: 'Magnitude', min: 0, max: 120, step: 1, def: 30 }
      ]
    },
    {
      id: 'stretchaxis', name: 'Stretch Axis', cat: 'Move',
      desc: 'Directional squash & stretch scale',
      params: [
        { k: 'stretchX', label: 'Stretch X (%)', min: 20, max: 250, step: 1, def: 135 },
        { k: 'stretchY', label: 'Stretch Y (%)', min: 20, max: 250, step: 1, def: 85 }
      ]
    },
    {
      id: 'offset', name: 'Offset', cat: 'Move',
      desc: 'Shift position in X and Y',
      params: [
        { k: 'x', label: 'Offset X', min: -1000, max: 1000, step: 1, def: 0 },
        { k: 'y', label: 'Offset Y', min: -1000, max: 1000, step: 1, def: 0 }
      ]
    },
    {
      id: 'timequant', name: 'Time Quantize', cat: 'Move',
      desc: 'Stop-motion posterized motion steps',
      params: [
        { k: 'fps', label: 'Step FPS', min: 2, max: 24, step: 1, def: 8 }
      ]
    },
    {
      id: 'motionwave', name: 'Float Wave', cat: 'Move',
      desc: 'Organic multi-axis floating pendulum drift',
      params: [
        { k: 'ampX', label: 'Drift X', min: 0, max: 140, step: 1, def: 28 },
        { k: 'ampY', label: 'Drift Y', min: 0, max: 140, step: 1, def: 22 },
        { k: 'speed', label: 'Speed', min: 0.2, max: 6, step: 0.1, def: 1.4 }
      ]
    },
    {
      id: 'orbitalspin', name: 'Orbital Path', cat: 'Move',
      desc: 'Circular orbit travel around anchor center',
      params: [
        { k: 'radius', label: 'Radius', min: 0, max: 240, step: 2, def: 48 },
        { k: 'speed', label: 'RPS', min: -4, max: 4, step: 0.1, def: 0.8 }
      ]
    },
    {
      id: 'microtwitch', name: 'Velocity Twitch', cat: 'Move',
      desc: 'Snap velocity punch on scale, angle & XY',
      params: [
        { k: 'mag', label: 'Strength', min: 0, max: 100, step: 1, def: 45 },
        { k: 'rate', label: 'Rate', min: 1, max: 30, step: 1, def: 10 }
      ]
    },

    // BLUR
    {
      id: 'blur', name: 'Gaussian Blur', cat: 'Blur',
      desc: 'Soft optical blur across the layer',
      params: [
        { k: 'radius', label: 'Strength', min: 0, max: 45, step: 0.5, def: 8 }
      ]
    },
    {
      id: 'boxblur', name: 'Box Blur', cat: 'Blur',
      desc: 'Fast uniform box average blur',
      params: [
        { k: 'radius', label: 'Radius', min: 0, max: 40, step: 0.5, def: 10 }
      ]
    },
    {
      id: 'dirblur', name: 'Directional Blur', cat: 'Blur',
      desc: 'Streaked motion directional blur',
      params: [
        { k: 'strength', label: 'Length', min: 0, max: 70, step: 1, def: 20 },
        { k: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 1, def: 0 }
      ]
    },
    {
      id: 'zoomblur', name: 'Zoom Blur', cat: 'Blur',
      desc: 'Radial speed streaks from center',
      params: [
        { k: 'strength', label: 'Zoom (%)', min: 0, max: 100, step: 1, def: 35 }
      ]
    },
    {
      id: 'spinblur', name: 'Spin Blur', cat: 'Blur',
      desc: 'Circular rotational motion blur',
      params: [
        { k: 'angle', label: 'Spin (°)', min: 0, max: 45, step: 0.5, def: 14 }
      ]
    },
    {
      id: 'shutterblur', name: 'Shutter Blur', cat: 'Blur',
      desc: 'Double-pass soft cinema shutter blur',
      params: [
        { k: 'radius', label: 'Shutter', min: 0, max: 40, step: 0.5, def: 12 }
      ]
    },
    {
      id: 'echo', name: 'Motion Echo', cat: 'Blur',
      desc: 'Ghostly trailing echo copies',
      params: [
        { k: 'count', label: 'Echoes', min: 2, max: 10, step: 1, def: 5 },
        { k: 'spread', label: 'Spread', min: 2, max: 60, step: 1, def: 18 },
        { k: 'decay', label: 'Fade (%)', min: 20, max: 95, step: 1, def: 65 }
      ]
    },
    {
      id: 'lensblur', name: 'Tilt-Shift Focus', cat: 'Blur',
      desc: 'Crisp focal band with optical edge blur',
      params: [
        { k: 'band', label: 'Focus Band (%)', min: 15, max: 85, step: 1, def: 45 },
        { k: 'radius', label: 'Edge Blur', min: 0, max: 36, step: 1, def: 14 }
      ]
    },
    {
      id: 'motiontrail', name: 'Speed Smear', cat: 'Blur',
      desc: 'Directional streak trail fading behind subject',
      params: [
        { k: 'length', label: 'Trail Length', min: 5, max: 90, step: 1, def: 34 },
        { k: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 5, def: 180 }
      ]
    },

    // COLOR & LIGHT
    {
      id: 'glow', name: 'Light Glow', cat: 'Color',
      desc: 'Luminous neon bloom around edges',
      params: [
        { k: 'radius', label: 'Size', min: 0, max: 90, step: 1, def: 24 },
        { k: 'alpha', label: 'Intensity (%)', min: 0, max: 100, step: 1, def: 75 },
        { k: 'color', label: 'Glow Color', type: 'color', def: '#B4FF39' }
      ]
    },
    {
      id: 'glowscan', name: 'Glow Scan', cat: 'Color',
      desc: 'Sweeping light scan highlight bar',
      params: [
        { k: 'speed', label: 'Speed', min: 0.1, max: 5, step: 0.1, def: 1.2 },
        { k: 'width', label: 'Beam Width (%)', min: 5, max: 60, step: 1, def: 22 },
        { k: 'color', label: 'Beam Color', type: 'color', def: '#B4FF39' }
      ]
    },
    {
      id: 'energybeam', name: 'Energy Beam', cat: 'Color',
      desc: 'High-contrast luminous streak overlay',
      params: [
        { k: 'intensity', label: 'Intensity (%)', min: 0, max: 100, step: 1, def: 55 },
        { k: 'color', label: 'Tint', type: 'color', def: '#39D0FF' }
      ]
    },
    {
      id: 'brightness', name: 'Brightness / Contrast', cat: 'Color',
      desc: 'Adjust brightness, contrast & saturation',
      params: [
        { k: 'bright', label: 'Brightness (%)', min: 0, max: 250, step: 1, def: 115 },
        { k: 'cont', label: 'Contrast (%)', min: 0, max: 250, step: 1, def: 120 },
        { k: 'sat', label: 'Saturation (%)', min: 0, max: 250, step: 1, def: 100 }
      ]
    },
    {
      id: 'exposure', name: 'Exposure / Gamma', cat: 'Color',
      desc: 'Stops exposure boost & gamma curve',
      params: [
        { k: 'stops', label: 'Exposure', min: -2, max: 2, step: 0.05, def: 0.4 },
        { k: 'gamma', label: 'Gamma', min: 0.4, max: 2.2, step: 0.05, def: 1 }
      ]
    },
    {
      id: 'hueshift', name: 'Hue Shift', cat: 'Color',
      desc: 'Rotate colors around the hue wheel',
      params: [
        { k: 'deg', label: 'Hue (°)', min: -180, max: 180, step: 1, def: 90 },
        { k: 'speed', label: 'Auto Spin (°/s)', min: 0, max: 360, step: 5, def: 0 }
      ]
    },
    {
      id: 'colorize', name: 'Colorize / Tint', cat: 'Color',
      desc: 'Tint the component with a chosen hue',
      params: [
        { k: 'strength', label: 'Strength (%)', min: 0, max: 100, step: 1, def: 65 },
        { k: 'color', label: 'Tint Color', type: 'color', def: '#B4FF39' }
      ]
    },
    {
      id: 'posterize', name: 'Posterize', cat: 'Color',
      desc: 'Reduce color levels for graphic look',
      params: [
        { k: 'levels', label: 'Levels', min: 2, max: 24, step: 1, def: 5 }
      ]
    },
    {
      id: 'threshold', name: 'Threshold', cat: 'Color',
      desc: 'High-contrast two-tone silhouette',
      params: [
        { k: 'level', label: 'Threshold', min: 0, max: 255, step: 1, def: 128 }
      ]
    },
    {
      id: 'differencematte', name: 'Solarize / Diff', cat: 'Color',
      desc: 'Inverted tone curve solarization effect',
      params: [
        { k: 'thresh', label: 'Pivot', min: 20, max: 235, step: 1, def: 128 },
        { k: 'mix', label: 'Strength (%)', min: 0, max: 100, step: 1, def: 85 }
      ]
    },
    {
      id: 'vignette', name: 'Vignette', cat: 'Color',
      desc: 'Soft darkened optical frame edges',
      params: [
        { k: 'strength', label: 'Strength (%)', min: 0, max: 100, step: 1, def: 60 },
        { k: 'size', label: 'Feather (%)', min: 10, max: 100, step: 1, def: 55 }
      ]
    },
    {
      id: 'invert', name: 'Invert', cat: 'Color',
      desc: 'Invert component colors',
      params: [
        { k: 'amount', label: 'Amount (%)', min: 0, max: 100, step: 1, def: 100 }
      ]
    },
    {
      id: 'hslshift', name: 'HSL Grade', cat: 'Color',
      desc: 'Precision hue, saturation & lightness control',
      params: [
        { k: 'hue', label: 'Hue (°)', min: -180, max: 180, step: 1, def: 0 },
        { k: 'sat', label: 'Sat (%)', min: 0, max: 250, step: 1, def: 130 },
        { k: 'light', label: 'Light (%)', min: 40, max: 180, step: 1, def: 105 }
      ]
    },
    {
      id: 'gradientmap', name: 'Gradient Map', cat: 'Color',
      desc: 'Remap shadows and highlights to 2 colors',
      params: [
        { k: 'dark', label: 'Shadows', type: 'color', def: '#12082E' },
        { k: 'light', label: 'Highlights', type: 'color', def: '#B4FF39' },
        { k: 'mix', label: 'Mix (%)', min: 0, max: 100, step: 1, def: 85 }
      ]
    },
    {
      id: 'filmlut', name: 'Cinema Film LUT', cat: 'Color',
      desc: 'Teal & Orange, Emerald Matrix, or Noir LUT',
      params: [
        { k: 'preset', label: 'Look (0-2)', min: 0, max: 2, step: 1, def: 0 },
        { k: 'mix', label: 'Strength (%)', min: 0, max: 100, step: 1, def: 80 }
      ]
    },

    // DISTORT
    {
      id: 'tiles', name: 'Motion Tile', cat: 'Distort',
      desc: 'Seamless mirrored tile wrap for shakes & transitions',
      params: [
        { k: 'scale', label: 'Crop / Scale (%)', min: 25, max: 250, step: 1, def: 75 },
        { k: 'offX', label: 'Offset X (%)', min: -200, max: 200, step: 1, def: 20 },
        { k: 'offY', label: 'Offset Y (%)', min: -200, max: 200, step: 1, def: 0 },
        { k: 'mirror', label: 'Mirror (0/1)', min: 0, max: 1, step: 1, def: 1 }
      ]
    },
    {
      id: 'wavewarp', name: 'Wave Warp', cat: 'Distort',
      desc: 'Animated sine-wave distortion',
      params: [
        { k: 'mag', label: 'Magnitude', min: 0, max: 60, step: 1, def: 14 },
        { k: 'spacing', label: 'Spacing', min: 4, max: 120, step: 1, def: 32 },
        { k: 'speed', label: 'Phase Speed', min: 0, max: 12, step: 0.2, def: 3 }
      ]
    },
    {
      id: 'ripple', name: 'Circular Ripple', cat: 'Distort',
      desc: 'Concentric water ripple waves',
      params: [
        { k: 'amp', label: 'Amplitude', min: 0, max: 50, step: 1, def: 14 },
        { k: 'freq', label: 'Frequency', min: 1, max: 20, step: 0.5, def: 6 },
        { k: 'speed', label: 'Speed', min: 0, max: 12, step: 0.2, def: 4 }
      ]
    },
    {
      id: 'spherize', name: 'Pinch / Bulge', cat: 'Distort',
      desc: '3D fisheye sphere pinch or bulge',
      params: [
        { k: 'strength', label: 'Strength (%)', min: -100, max: 100, step: 1, def: 55 }
      ]
    },
    {
      id: 'swirl', name: 'Swirl', cat: 'Distort',
      desc: 'Spiral vortex twist distortion',
      params: [
        { k: 'strength', label: 'Angle (°)', min: -360, max: 360, step: 5, def: 120 },
        { k: 'radius', label: 'Radius (%)', min: 10, max: 100, step: 1, def: 85 }
      ]
    },
    {
      id: 'turbulent', name: 'Turbulent Displace', cat: 'Distort',
      desc: 'Organic turbulent fluid warp',
      params: [
        { k: 'mag', label: 'Strength', min: 0, max: 50, step: 1, def: 16 },
        { k: 'scale', label: 'Scale', min: 8, max: 120, step: 2, def: 36 },
        { k: 'speed', label: 'Evolution', min: 0, max: 10, step: 0.2, def: 2.4 }
      ]
    },
    {
      id: 'scatterfield', name: 'Scatter Field', cat: 'Distort',
      desc: 'Shatter & scatter floating tile pieces',
      params: [
        { k: 'amount', label: 'Scatter', min: 0, max: 100, step: 1, def: 36 },
        { k: 'size', label: 'Tile Size', min: 10, max: 80, step: 2, def: 28 },
        { k: 'rot', label: 'Tilt (°)', min: 0, max: 90, step: 1, def: 22 }
      ]
    },
    {
      id: 'bend', name: 'Bend', cat: 'Distort',
      desc: 'Curved arc distortion across layer',
      params: [
        { k: 'amount', label: 'Curvature', min: -100, max: 100, step: 1, def: 35 }
      ]
    },
    {
      id: 'pagecurl', name: 'Page Curl', cat: 'Distort',
      desc: 'Peeling corner fold highlight',
      params: [
        { k: 'progress', label: 'Curl (%)', min: 0, max: 80, step: 1, def: 28 }
      ]
    },
    {
      id: 'mirror', name: 'Mirror', cat: 'Distort',
      desc: 'Symmetrical half-frame mirror',
      params: [
        { k: 'axis', label: 'Axis (0:H 1:V)', min: 0, max: 1, step: 1, def: 0 }
      ]
    },
    {
      id: 'repeat', name: 'Grid Tiles', cat: 'Distort',
      desc: 'Repeat component in an N×N tile grid',
      params: [
        { k: 'count', label: 'Grid Size', min: 1, max: 6, step: 1, def: 2 }
      ]
    },
    {
      id: 'radialrepeat', name: 'Radial Repeat', cat: 'Distort',
      desc: 'Circular kaleidoscope radial copies',
      params: [
        { k: 'count', label: 'Copies', min: 2, max: 10, step: 1, def: 4 },
        { k: 'radius', label: 'Spread (%)', min: 0, max: 60, step: 1, def: 22 }
      ]
    },
    {
      id: 'flip', name: 'Flip Layer', cat: 'Distort',
      desc: 'Mirror horizontally or vertically',
      params: [
        { k: 'x', label: 'Flip H (0/1)', min: 0, max: 1, step: 1, def: 1 },
        { k: 'y', label: 'Flip V (0/1)', min: 0, max: 1, step: 1, def: 0 }
      ]
    },
    {
      id: 'perspective', name: 'Keystone Tilt', cat: 'Distort',
      desc: 'Faux-3D horizontal & vertical card tilt',
      params: [
        { k: 'tiltX', label: 'Tilt H (%)', min: -50, max: 50, step: 1, def: 24 },
        { k: 'tiltY', label: 'Tilt V (%)', min: -50, max: 50, step: 1, def: 0 }
      ]
    },
    {
      id: 'fisheye', name: 'Fisheye Lens', cat: 'Distort',
      desc: 'Ultra-wide action camera barrel optics',
      params: [
        { k: 'amount', label: 'Curve (%)', min: 0, max: 100, step: 1, def: 65 }
      ]
    },
    {
      id: 'squeeze', name: 'Anamorphic Squeeze', cat: 'Distort',
      desc: 'Curved lens pinch across center axis',
      params: [
        { k: 'amount', label: 'Squeeze (%)', min: -60, max: 60, step: 1, def: 32 }
      ]
    },
    {
      id: 'mirrorsplit', name: 'Kaleido 4-Way', cat: 'Distort',
      desc: 'Symmetrical 4-quadrant mirror kaleidoscope',
      params: [
        { k: 'mode', label: 'Pattern (0/1)', min: 0, max: 1, step: 1, def: 1 }
      ]
    },

    // STYLIZE & PROCEDURAL
    {
      id: 'rgbsplit', name: 'RGB Split', cat: 'Stylize',
      desc: 'Chromatic aberration RGB separation',
      params: [
        { k: 'dist', label: 'Distance', min: 0, max: 45, step: 1, def: 12 },
        { k: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 1, def: 0 }
      ]
    },
    {
      id: 'glitch', name: 'Glitch', cat: 'Stylize',
      desc: 'Digital scan slice & RGB glitch',
      params: [
        { k: 'intensity', label: 'Intensity', min: 0, max: 100, step: 1, def: 45 },
        { k: 'speed', label: 'Speed', min: 1, max: 30, step: 1, def: 14 }
      ]
    },
    {
      id: 'datamosh', name: 'Datamosh Drift', cat: 'Stylize',
      desc: 'Blocky smeared compression blocks',
      params: [
        { k: 'amount', label: 'Smear (%)', min: 0, max: 100, step: 1, def: 50 },
        { k: 'block', label: 'Block Size', min: 6, max: 40, step: 1, def: 16 }
      ]
    },
    {
      id: 'vhs', name: 'VHS Tape', cat: 'Stylize',
      desc: 'Retro tape scanlines, bleed & drift',
      params: [
        { k: 'amount', label: 'Wear (%)', min: 0, max: 100, step: 1, def: 60 }
      ]
    },
    {
      id: 'scanlines', name: 'Scanlines', cat: 'Stylize',
      desc: 'CRT horizontal monitor scanlines',
      params: [
        { k: 'count', label: 'Spacing', min: 2, max: 16, step: 1, def: 4 },
        { k: 'alpha', label: 'Opacity (%)', min: 0, max: 100, step: 1, def: 45 }
      ]
    },
    {
      id: 'filmgrain', name: 'Film Grain', cat: 'Stylize',
      desc: 'Organic cinema grain texture',
      params: [
        { k: 'amount', label: 'Strength', min: 0, max: 100, step: 1, def: 35 }
      ]
    },
    {
      id: 'staticnoise', name: 'Static / TV Noise', cat: 'Stylize',
      desc: 'Animated monochrome snow static',
      params: [
        { k: 'amount', label: 'Opacity (%)', min: 0, max: 100, step: 1, def: 40 }
      ]
    },
    {
      id: 'blocknoise', name: 'Pixelate / Mosaic', cat: 'Stylize',
      desc: 'Pixel mosaic quantization blocks',
      params: [
        { k: 'size', label: 'Block Size', min: 2, max: 60, step: 1, def: 12 }
      ]
    },
    {
      id: 'electricedges', name: 'Electric Edges', cat: 'Stylize',
      desc: 'Glowing neon edge contour outline',
      params: [
        { k: 'thresh', label: 'Sensitivity', min: 10, max: 140, step: 2, def: 42 },
        { k: 'color', label: 'Edge Color', type: 'color', def: '#B4FF39' }
      ]
    },
    {
      id: 'halftone', name: 'Halftone Dots', cat: 'Stylize',
      desc: 'Graphic comic book dot-matrix shading',
      params: [
        { k: 'size', label: 'Dot Pitch', min: 4, max: 28, step: 1, def: 10 },
        { k: 'mix', label: 'Mix (%)', min: 0, max: 100, step: 1, def: 85 }
      ]
    },
    {
      id: 'prism', name: 'Prismatic Rays', cat: 'Stylize',
      desc: 'Spectral RGB light dispersion halo',
      params: [
        { k: 'amount', label: 'Spread', min: 0, max: 60, step: 1, def: 22 },
        { k: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 5, def: 35 }
      ]
    },
    {
      id: 'particles_snow', name: 'Particles: Snow', cat: 'Stylize',
      desc: 'Falling soft snow particles overlay',
      params: [
        { k: 'count', label: 'Density', min: 5, max: 120, step: 1, def: 42 },
        { k: 'speed', label: 'Fall Speed', min: 0.2, max: 5, step: 0.1, def: 1.4 }
      ]
    },
    {
      id: 'particles_sparks', name: 'Particles: Sparks', cat: 'Stylize',
      desc: 'Rising glowing ember sparks',
      params: [
        { k: 'count', label: 'Count', min: 5, max: 100, step: 1, def: 36 },
        { k: 'color', label: 'Spark Color', type: 'color', def: '#B4FF39' }
      ]
    },
    {
      id: 'particles_confetti', name: 'Particles: Confetti', cat: 'Stylize',
      desc: 'Colorful tumbling celebration confetti',
      params: [
        { k: 'count', label: 'Density', min: 5, max: 100, step: 1, def: 38 },
        { k: 'speed', label: 'Fall Speed', min: 0.2, max: 5, step: 0.1, def: 1.6 }
      ]
    },
    {
      id: 'particles_hearts', name: 'Particles: Hearts', cat: 'Stylize',
      desc: 'Floating drifting heart particles',
      params: [
        { k: 'count', label: 'Count', min: 4, max: 60, step: 1, def: 20 },
        { k: 'color', label: 'Heart Color', type: 'color', def: '#FF4578' }
      ]
    },
    {
      id: 'particles_twinkle', name: 'Particles: Twinkle', cat: 'Stylize',
      desc: 'Sparkling 4-point star glints',
      params: [
        { k: 'count', label: 'Count', min: 4, max: 70, step: 1, def: 26 },
        { k: 'color', label: 'Star Color', type: 'color', def: '#FFFFFF' }
      ]
    },
    {
      id: 'flicker', name: 'Flicker', cat: 'Stylize',
      desc: 'Rapid exposure strobe flicker',
      params: [
        { k: 'freq', label: 'Speed', min: 1, max: 40, step: 1, def: 16 },
        { k: 'strength', label: 'Depth (%)', min: 0, max: 100, step: 1, def: 65 }
      ]
    },
    {
      id: 'blink', name: 'Blink', cat: 'Stylize',
      desc: 'On/off visibility blink interval',
      params: [
        { k: 'freq', label: 'Blinks / sec', min: 0.5, max: 15, step: 0.5, def: 3 }
      ]
    },

    // MATTE / MASK
    {
      id: 'drawingprogress', name: 'Drawing Progress', cat: 'Matte',
      desc: 'Progressive stroke & reveal sweep (Start to End)',
      params: [
        { k: 'end', label: 'End (%)', min: 0, max: 100, step: 1, def: 65 },
        { k: 'start', label: 'Start (%)', min: 0, max: 100, step: 1, def: 0 }
      ]
    },
    {
      id: 'chromakey', name: 'Chroma Key', cat: 'Matte',
      desc: 'Remove green/blue/custom background',
      params: [
        { k: 'color', label: 'Key Color', type: 'color', def: '#00FF00' },
        { k: 'thresh', label: 'Threshold', min: 5, max: 160, step: 1, def: 58 },
        { k: 'feather', label: 'Feather', min: 0, max: 60, step: 1, def: 16 }
      ]
    },
    {
      id: 'lumakey', name: 'Luma Key', cat: 'Matte',
      desc: 'Key out dark shadows cleanly',
      params: [
        { k: 'low', label: 'Low Cutoff', min: 0, max: 255, step: 1, def: 32 },
        { k: 'feather', label: 'Feather', min: 0, max: 80, step: 1, def: 18 }
      ]
    },
    {
      id: 'blockdissolve', name: 'Block Dissolve', cat: 'Matte',
      desc: 'Digital block-by-block dissolve fade',
      params: [
        { k: 'amount', label: 'Dissolve (%)', min: 0, max: 100, step: 1, def: 38 },
        { k: 'size', label: 'Block Size', min: 4, max: 48, step: 1, def: 14 }
      ]
    },
    {
      id: 'fadefx', name: 'Fade In / Out', cat: 'Matte',
      desc: 'Smooth fade at start & end of clip',
      params: [
        { k: 'inDur', label: 'In Time (s)', min: 0, max: 3, step: 0.1, def: 0.5 },
        { k: 'outDur', label: 'Out Time (s)', min: 0, max: 3, step: 0.1, def: 0.5 }
      ]
    },
    {
      id: 'wipe', name: 'Linear Wipe', cat: 'Matte',
      desc: 'Crop wipe edge across layer',
      params: [
        { k: 'progress', label: 'Amount (%)', min: 0, max: 100, step: 1, def: 30 },
        { k: 'angle', label: 'Side (0-3)', min: 0, max: 3, step: 1, def: 0 }
      ]
    },
    {
      id: 'radialwipe', name: 'Radial Wipe', cat: 'Matte',
      desc: 'Clock-sweep pie wipe reveal',
      params: [
        { k: 'angle', label: 'Sweep (°)', min: 0, max: 360, step: 2, def: 240 },
        { k: 'offset', label: 'Start (°)', min: 0, max: 360, step: 2, def: 0 }
      ]
    },
    {
      id: 'iriswipe', name: 'Iris Reveal', cat: 'Matte',
      desc: 'Circular aperture iris cutout transition',
      params: [
        { k: 'radius', label: 'Open (%)', min: 0, max: 120, step: 1, def: 58 },
        { k: 'feather', label: 'Softness (%)', min: 0, max: 40, step: 1, def: 10 }
      ]
    },
    {
      id: 'splitwipe', name: 'Barn Door Split', cat: 'Matte',
      desc: 'Center-outward vertical/horizontal gate wipe',
      params: [
        { k: 'amount', label: 'Gap (%)', min: 0, max: 100, step: 1, def: 32 },
        { k: 'vert', label: 'Vertical (0/1)', min: 0, max: 1, step: 1, def: 0 }
      ]
    },
    {
      id: 'vignettecut', name: 'Soft Matte Feather', cat: 'Matte',
      desc: 'Smooth oval alpha feathered edge cutout',
      params: [
        { k: 'radius', label: 'Radius (%)', min: 10, max: 100, step: 1, def: 72 },
        { k: 'feather', label: 'Feather (%)', min: 2, max: 80, step: 1, def: 28 }
      ]
    }
  ];

  function defParams(fxDef) {
    const p = {};
    (fxDef.params || []).forEach(d => { p[d.k] = d.def; });
    return p;
  }

  /* ================= MOVE-EFFECT TRANSFORM MODIFIERS ================= */
  function applyMoveEffects(L, f, t) {
    const fx = L.fx;
    if (!fx || !fx.length) return f;
    let lt = Math.max(0, t - L.start);
    for (const item of fx) {
      if (item && item.on !== false && item.type === 'timequant') {
        const qfps = Math.max(1, evalFxParam(item, 'fps', L, t, 8));
        lt = Math.floor(lt * qfps) / qfps;
      }
    }
    const out = { ...f, sxMult: 1, syMult: 1 };
    for (const item of fx) {
      if (!item || item.on === false) continue;
      switch (item.type) {
        case 'autoshake': {
          const spd = evalFxParam(item, 'speed', L, t, 3.5);
          const mag = evalFxParam(item, 'mag', L, t, 24);
          const ang = evalFxParam(item, 'rot', L, t, 4);
          const tt = lt * spd;
          out.x += (Math.sin(tt * 2.1) * 0.6 + Math.cos(tt * 3.7) * 0.4) * mag;
          out.y += (Math.cos(tt * 2.5) * 0.6 + Math.sin(tt * 4.1) * 0.4) * mag;
          out.r += Math.sin(tt * 3.1) * ang;
          break;
        }
        case 'oscillate': {
          const rad = (evalFxParam(item, 'angle', L, t, 90) * Math.PI) / 180;
          const s = Math.sin(lt * evalFxParam(item, 'freq', L, t, 1.5) * Math.PI * 2) * evalFxParam(item, 'mag', L, t, 32);
          out.x += Math.cos(rad) * s;
          out.y += Math.sin(rad) * s;
          break;
        }
        case 'swing': {
          const u = (Math.sin(lt * evalFxParam(item, 'freq', L, t, 1.2) * Math.PI * 2) + 1) * 0.5;
          const a1 = evalFxParam(item, 'a1', L, t, -14);
          const a2 = evalFxParam(item, 'a2', L, t, 14);
          out.r += a1 + (a2 - a1) * u;
          break;
        }
        case 'spin': {
          out.r += lt * evalFxParam(item, 'speed', L, t, 90);
          break;
        }
        case 'pulsesize': {
          const u = (Math.sin(lt * evalFxParam(item, 'freq', L, t, 2) * Math.PI * 2) + 1) * 0.5;
          out.s *= 1 + (u * 2 - 1) * (evalFxParam(item, 'amount', L, t, 18) / 100);
          break;
        }
        case 'pulseopacity': {
          const u = (Math.sin(lt * evalFxParam(item, 'freq', L, t, 2) * Math.PI * 2) + 1) * 0.5;
          const mn = clamp(evalFxParam(item, 'min', L, t, 25) / 100, 0, 1);
          out.o *= mn + (1 - mn) * u;
          break;
        }
        case 'randomjitter': {
          const step = Math.floor(lt * evalFxParam(item, 'rate', L, t, 12));
          const mag = evalFxParam(item, 'mag', L, t, 18);
          out.x += (hash(step * 17 + 1) - 0.5) * 2 * mag;
          out.y += (hash(step * 31 + 2) - 0.5) * 2 * mag;
          break;
        }
        case 'randomdisplace': {
          const mag = evalFxParam(item, 'mag', L, t, 45);
          const spd = evalFxParam(item, 'speed', L, t, 1.5);
          out.x += Math.sin(lt * spd * 1.7 + 0.5) * Math.cos(lt * spd * 0.9) * mag;
          out.y += Math.cos(lt * spd * 1.4 + 1.2) * Math.sin(lt * spd * 1.1) * mag;
          break;
        }
        case 'beatzoom': {
          const bpm = Math.max(20, evalFxParam(item, 'bpm', L, t, 128));
          const beatPos = (lt * bpm / 60) % 1;
          const env = Math.pow(1 - beatPos, 3);
          out.s *= 1 + (evalFxParam(item, 'punch', L, t, 22) / 100) * env;
          break;
        }
        case 'beatrotate': {
          const bpm = Math.max(20, evalFxParam(item, 'bpm', L, t, 128));
          const beatIdx = Math.floor(lt * bpm / 60);
          const beatPos = (lt * bpm / 60) % 1;
          const sign = beatIdx % 2 === 0 ? 1 : -1;
          out.r += sign * evalFxParam(item, 'angle', L, t, 10) * Math.pow(1 - beatPos, 2.5);
          break;
        }
        case 'beatshake': {
          const bpm = Math.max(20, evalFxParam(item, 'bpm', L, t, 128));
          const beatIdx = Math.floor(lt * bpm / 60);
          const beatPos = (lt * bpm / 60) % 1;
          const env = Math.pow(1 - beatPos, 3) * evalFxParam(item, 'mag', L, t, 30);
          out.x += (hash(beatIdx * 13 + 3) - 0.5) * 2 * env;
          out.y += (hash(beatIdx * 29 + 7) - 0.5) * 2 * env;
          break;
        }
        case 'stretchaxis': {
          out.sxMult *= evalFxParam(item, 'stretchX', L, t, 135) / 100;
          out.syMult *= evalFxParam(item, 'stretchY', L, t, 85) / 100;
          break;
        }
        case 'offset': {
          out.x += evalFxParam(item, 'x', L, t, 0);
          out.y += evalFxParam(item, 'y', L, t, 0);
          break;
        }
        case 'flip': {
          if (evalFxParam(item, 'x', L, t, 1) >= 0.5) out.flipX = !out.flipX;
          if (evalFxParam(item, 'y', L, t, 0) >= 0.5) out.flipY = !out.flipY;
          break;
        }
        case 'flicker': {
          const step = Math.floor(lt * evalFxParam(item, 'freq', L, t, 16));
          const dp = clamp(evalFxParam(item, 'strength', L, t, 65) / 100, 0, 1);
          out.o *= 1 - hash(step * 19 + 5) * dp;
          break;
        }
        case 'blink': {
          const phase = (lt * evalFxParam(item, 'freq', L, t, 3)) % 1;
          if (phase > 0.5) out.o = 0;
          break;
        }
        case 'fadefx': {
          const inD = Math.max(0, evalFxParam(item, 'inDur', L, t, 0.5));
          const outD = Math.max(0, evalFxParam(item, 'outDur', L, t, 0.5));
          const rem = Math.max(0, L.dur - lt);
          let mul = 1;
          if (inD > 0 && lt < inD) mul = Math.min(mul, clamp(lt / inD, 0, 1));
          if (outD > 0 && rem < outD) mul = Math.min(mul, clamp(rem / outD, 0, 1));
          out.o *= mul;
          break;
        }
        case 'motionwave': {
          const spd = evalFxParam(item, 'speed', L, t, 1.4);
          out.x += Math.sin(lt * spd * 2.2) * evalFxParam(item, 'ampX', L, t, 28);
          out.y += Math.cos(lt * spd * 1.5) * evalFxParam(item, 'ampY', L, t, 22);
          out.r += Math.sin(lt * spd * 1.8) * 5;
          break;
        }
        case 'orbitalspin': {
          const a = lt * evalFxParam(item, 'speed', L, t, 0.8) * Math.PI * 2;
          const rad = evalFxParam(item, 'radius', L, t, 48);
          out.x += Math.cos(a) * rad;
          out.y += Math.sin(a) * rad;
          break;
        }
        case 'microtwitch': {
          const mag = clamp(evalFxParam(item, 'mag', L, t, 45) / 100, 0, 1);
          const step = Math.floor(lt * evalFxParam(item, 'rate', L, t, 10));
          const spike = hash(step * 41 + 7) > 0.55 ? 1 : 0.15;
          out.x += (hash(step * 13 + 1) - 0.5) * 44 * mag * spike;
          out.y += (hash(step * 29 + 3) - 0.5) * 44 * mag * spike;
          out.s *= 1 + (hash(step * 53 + 9) - 0.3) * 0.18 * mag * spike;
          out.r += (hash(step * 61 + 11) - 0.5) * 14 * mag * spike;
          break;
        }
      }
    }
    return out;
  }

  /* ================= PIXEL / VISUAL EFFECT PIPELINE ================= */
  const EXTRA_RENDERERS = {};
  const EXTRA_MOVE_FX = {};
  let _tmpCv = null, _tmpCx = null;
  function ensureTmp(w, h) {
    if (!_tmpCv) { _tmpCv = document.createElement('canvas'); _tmpCx = _tmpCv.getContext('2d', { willReadFrequently: true }); }
    if (_tmpCv.width !== w || _tmpCv.height !== h) { _tmpCv.width = w; _tmpCv.height = h; }
    return { cv: _tmpCv, cx: _tmpCx };
  }

  const MOVE_ONLY = new Set(['autoshake', 'oscillate', 'swing', 'spin', 'pulsesize', 'pulseopacity', 'randomjitter', 'randomdisplace', 'beatzoom', 'beatrotate', 'beatshake', 'stretchaxis', 'offset', 'timequant', 'flip', 'flicker', 'blink', 'fadefx', 'motionwave', 'orbitalspin', 'microtwitch']);

  // Effects that move, glow outward, pulse, tile, fade, wipe, or dissolve -> render on solid #000000 black background in previews
  const BLACK_BG_FX = new Set([
    ...MOVE_ONLY,
    'glow', 'echo', 'radialrepeat', 'scatterfield', 'bend', 'pagecurl', 'perspective',
    'motiontrail', 'prism', 'wipe', 'radialwipe', 'iriswipe', 'splitwipe', 'vignettecut',
    'blockdissolve', 'drawingprogress', 'chromakey', 'lumakey'
  ]);

  function hasVisualEffects(L) {
    if (!L.fx || !L.fx.length) return false;
    return L.fx.some(item => item && item.on !== false && !MOVE_ONLY.has(item.type));
  }

  function getDrawingProgress(L, t) {
    if (!L.fx || !L.fx.length) return null;
    for (const item of L.fx) {
      if (item && item.on !== false && item.type === 'drawingprogress') {
        const s = clamp(evalFxParam(item, 'start', L, t, 0) / 100, 0, 1);
        const e = clamp(evalFxParam(item, 'end', L, t, 65) / 100, 0, 1);
        return { start: Math.min(s, e), end: Math.max(s, e) };
      }
    }
    return null;
  }

  function requiredPadding(L, t) {
    if (!hasVisualEffects(L)) return 0;
    let pad = 40;
    for (const item of L.fx) {
      if (!item || item.on === false) continue;
      if (item.type === 'blur' || item.type === 'boxblur' || item.type === 'shutterblur') {
        pad = Math.max(pad, Math.ceil(evalFxParam(item, 'radius', L, t, 12) * 2.4));
      } else if (item.type === 'glow') {
        pad = Math.max(pad, Math.ceil(evalFxParam(item, 'radius', L, t, 24) * 2.4));
      } else if (item.type === 'dirblur') {
        pad = Math.max(pad, Math.ceil(evalFxParam(item, 'strength', L, t, 20) * 1.4));
      } else if (item.type === 'echo') {
        pad = Math.max(pad, Math.ceil(evalFxParam(item, 'spread', L, t, 18) * 3));
      }
    }
    return Math.min(320, pad);
  }

  function applyVisualEffectsToCanvas(srcCv, L, t, scaleFactor = 1) {
    if (!hasVisualEffects(L)) return srcCv;
    const w = srcCv.width, h = srcCv.height;
    if (!w || !h) return srcCv;
    const lt = Math.max(0, t - L.start);

    const work = document.createElement('canvas');
    work.width = w; work.height = h;
    const gx = work.getContext('2d', { willReadFrequently: true });
    gx.drawImage(srcCv, 0, 0);

    for (const item of L.fx) {
      if (!item || item.on === false || MOVE_ONLY.has(item.type)) continue;
      const gp = (k, def) => evalFxParam(item, k, L, t, def);
      const gc = (k, def) => evalFxColor(item, k, L, t, def);
      switch (item.type) {
        case 'blur':
        case 'boxblur':
        case 'shutterblur': {
          const r = Math.max(0, gp('radius', 8) * scaleFactor * (item.type === 'boxblur' ? 0.85 : 1));
          if (r > 0.2) {
            const { cv, cx } = ensureTmp(w, h);
            cx.clearRect(0, 0, w, h);
            cx.filter = `blur(${r.toFixed(1)}px)`;
            cx.drawImage(work, 0, 0);
            cx.filter = 'none';
            gx.clearRect(0, 0, w, h);
            gx.drawImage(cv, 0, 0);
          }
          break;
        }
        case 'dirblur': {
          const len = Math.max(0, gp('strength', 20) * scaleFactor);
          const ang = (gp('angle', 0) * Math.PI) / 180;
          if (len > 0.5) {
            const { cv, cx } = ensureTmp(w, h);
            cx.clearRect(0, 0, w, h);
            const steps = 7;
            cx.globalAlpha = 1 / steps;
            for (let i = 0; i < steps; i++) {
              const d = (i / (steps - 1) - 0.5) * len;
              cx.drawImage(work, Math.cos(ang) * d, Math.sin(ang) * d);
            }
            cx.globalAlpha = 1;
            gx.clearRect(0, 0, w, h);
            gx.drawImage(cv, 0, 0);
          }
          break;
        }
        case 'zoomblur': {
          const st = clamp(gp('strength', 35) / 100, 0, 1);
          if (st > 0.01) {
            const { cv, cx } = ensureTmp(w, h);
            cx.clearRect(0, 0, w, h);
            const steps = 7;
            cx.globalAlpha = 1 / steps;
            for (let i = 0; i < steps; i++) {
              const sc = 1 + (i / (steps - 1)) * st * 0.35;
              cx.save();
              cx.translate(w / 2, h / 2);
              cx.scale(sc, sc);
              cx.drawImage(work, -w / 2, -h / 2);
              cx.restore();
            }
            cx.globalAlpha = 1;
            gx.clearRect(0, 0, w, h);
            gx.drawImage(cv, 0, 0);
          }
          break;
        }
        case 'spinblur': {
          const ang = (gp('angle', 14) * Math.PI) / 180;
          if (ang > 0.005) {
            const { cv, cx } = ensureTmp(w, h);
            cx.clearRect(0, 0, w, h);
            const steps = 7;
            cx.globalAlpha = 1 / steps;
            for (let i = 0; i < steps; i++) {
              const a = ((i / (steps - 1)) - 0.5) * ang;
              cx.save();
              cx.translate(w / 2, h / 2);
              cx.rotate(a);
              cx.drawImage(work, -w / 2, -h / 2);
              cx.restore();
            }
            cx.globalAlpha = 1;
            gx.clearRect(0, 0, w, h);
            gx.drawImage(cv, 0, 0);
          }
          break;
        }
        case 'echo': {
          const n = clamp(Math.round(gp('count', 5)), 2, 10);
          const sp = gp('spread', 18) * scaleFactor;
          const decay = clamp(gp('decay', 65) / 100, 0.1, 0.98);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          for (let i = n - 1; i >= 1; i--) {
            const frac = i / n;
            cx.save();
            cx.globalAlpha = Math.pow(decay, i) * 0.72;
            cx.translate(w / 2 - i * sp * 0.38, h / 2 + i * sp * 0.14);
            cx.scale(1 - frac * 0.08, 1 - frac * 0.08);
            cx.drawImage(work, -w / 2, -h / 2);
            cx.restore();
          }
          cx.globalAlpha = 1;
          cx.drawImage(work, 0, 0);
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'glow': {
          const r = Math.max(1, gp('radius', 24) * scaleFactor);
          const al = clamp(gp('alpha', 75) / 100, 0, 1);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.shadowColor = gc('color', '#B4FF39');
          cx.shadowBlur = r;
          cx.globalAlpha = al;
          cx.drawImage(work, 0, 0);
          cx.shadowBlur = 0;
          cx.globalAlpha = 1;
          gx.globalCompositeOperation = 'screen';
          gx.drawImage(cv, 0, 0);
          gx.globalCompositeOperation = 'source-over';
          break;
        }
        case 'glowscan': {
          const spd = gp('speed', 1.2);
          const bw = clamp(gp('width', 22) / 100, 0.05, 0.8) * w;
          const pos = (((lt * spd) % 1.4) - 0.2) * w;
          const grad = gx.createLinearGradient(pos - bw, 0, pos + bw, 0);
          const col = gc('color', '#B4FF39');
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, col);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          gx.save();
          gx.globalCompositeOperation = 'source-atop';
          gx.globalAlpha = 0.65;
          gx.fillStyle = grad;
          gx.fillRect(0, 0, w, h);
          gx.restore();
          break;
        }
        case 'energybeam': {
          const inten = clamp(gp('intensity', 55) / 100, 0, 1);
          const col = gc('color', '#39D0FF');
          const grad = gx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.45, col);
          grad.addColorStop(0.55, '#ffffff');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          gx.save();
          gx.globalCompositeOperation = 'screen';
          gx.globalAlpha = inten * 0.7;
          gx.fillStyle = grad;
          gx.fillRect(0, 0, w, h);
          gx.restore();
          break;
        }
        case 'brightness': {
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.filter = `brightness(${gp('bright', 115)}%) contrast(${gp('cont', 120)}%) saturate(${gp('sat', 100)}%)`;
          cx.drawImage(work, 0, 0);
          cx.filter = 'none';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'exposure': {
          const br = Math.pow(2, gp('stops', 0.4)) * 100;
          const gm = gp('gamma', 1);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.filter = `brightness(${clamp(br * gm, 5, 400).toFixed(0)}%)`;
          cx.drawImage(work, 0, 0);
          cx.filter = 'none';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'hueshift': {
          const deg = gp('deg', 90) + lt * gp('speed', 0);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.filter = `hue-rotate(${deg.toFixed(1)}deg)`;
          cx.drawImage(work, 0, 0);
          cx.filter = 'none';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'colorize': {
          const st = clamp(gp('strength', 65) / 100, 0, 1);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.drawImage(work, 0, 0);
          cx.globalCompositeOperation = 'source-atop';
          cx.globalAlpha = st;
          cx.fillStyle = gc('color', '#B4FF39');
          cx.fillRect(0, 0, w, h);
          cx.globalAlpha = 1;
          cx.globalCompositeOperation = 'source-over';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'vignette': {
          const st = clamp(gp('strength', 60) / 100, 0, 1);
          const sz = clamp(gp('size', 55) / 100, 0.1, 1);
          const r = Math.hypot(w, h) * 0.55;
          const grad = gx.createRadialGradient(w / 2, h / 2, r * sz * 0.4, w / 2, h / 2, r);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, `rgba(0,0,0,${st})`);
          gx.save();
          gx.globalCompositeOperation = 'source-atop';
          gx.fillStyle = grad;
          gx.fillRect(0, 0, w, h);
          gx.restore();
          break;
        }
        case 'invert': {
          const amt = clamp(gp('amount', 100), 0, 100);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.filter = `invert(${amt}%)`;
          cx.drawImage(work, 0, 0);
          cx.filter = 'none';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'blocknoise': {
          const bs = Math.max(2, Math.round(gp('size', 12) * scaleFactor));
          const sw = Math.max(1, Math.round(w / bs)), sh = Math.max(1, Math.round(h / bs));
          const { cv, cx } = ensureTmp(sw, sh);
          cx.clearRect(0, 0, sw, sh);
          cx.drawImage(work, 0, 0, sw, sh);
          gx.clearRect(0, 0, w, h);
          gx.imageSmoothingEnabled = false;
          gx.drawImage(cv, 0, 0, sw, sh, 0, 0, w, h);
          gx.imageSmoothingEnabled = true;
          break;
        }
        case 'tiles': {
          const sc = clamp(gp('scale', 75) / 100, 0.2, 3);
          const ox = (gp('offX', 20) / 100) * w;
          const oy = (gp('offY', 0) / 100) * h;
          const mirror = gp('mirror', 1) >= 0.5;
          const tw = Math.max(4, w * sc), th = Math.max(4, h * sc);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const xMin = Math.floor((-ox) / tw) - 1;
          const xMax = Math.ceil((w - ox) / tw) + 1;
          const yMin = Math.floor((-oy) / th) - 1;
          const yMax = Math.ceil((h - oy) / th) + 1;
          for (let iy = yMin; iy <= yMax; iy++) {
            for (let ix = xMin; ix <= xMax; ix++) {
              const dx = ox + ix * tw;
              const dy = oy + iy * th;
              const flipX = mirror && (Math.abs(ix) % 2 === 1);
              const flipY = mirror && (Math.abs(iy) % 2 === 1);
              cx.save();
              cx.translate(dx + (flipX ? tw : 0), dy + (flipY ? th : 0));
              cx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
              cx.drawImage(work, 0, 0, tw, th);
              cx.restore();
            }
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'repeat': {
          const n = clamp(Math.round(gp('count', 2)), 1, 6);
          if (n > 1) {
            const { cv, cx } = ensureTmp(w, h);
            cx.clearRect(0, 0, w, h);
            const tw = w / n, th = h / n;
            for (let iy = 0; iy < n; iy++) for (let ix = 0; ix < n; ix++) cx.drawImage(work, ix * tw, iy * th, tw, th);
            gx.clearRect(0, 0, w, h);
            gx.drawImage(cv, 0, 0);
          }
          break;
        }
        case 'radialrepeat': {
          const n = clamp(Math.round(gp('count', 4)), 2, 10);
          const rad = (gp('radius', 22) / 100) * Math.min(w, h);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            cx.save();
            cx.translate(w / 2 + Math.cos(a) * rad, h / 2 + Math.sin(a) * rad);
            cx.rotate(a);
            cx.drawImage(work, -w / 2, -h / 2);
            cx.restore();
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'scatterfield': {
          const amt = clamp(gp('amount', 36) / 100, 0, 1);
          const ts = Math.max(8, Math.round(gp('size', 28) * scaleFactor));
          const rotMax = (gp('rot', 22) * Math.PI) / 180;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          let idx = 0;
          for (let y = 0; y < h; y += ts) {
            for (let x = 0; x < w; x += ts) {
              idx++;
              const dx = (hash(idx * 17 + 3) - 0.5) * amt * ts * 2.4;
              const dy = (hash(idx * 31 + 7) - 0.5) * amt * ts * 2.4;
              const ra = (hash(idx * 43 + 11) - 0.5) * 2 * rotMax * amt;
              cx.save();
              cx.translate(x + ts / 2 + dx, y + ts / 2 + dy);
              cx.rotate(ra);
              cx.drawImage(work, x, y, ts, ts, -ts / 2, -ts / 2, ts, ts);
              cx.restore();
            }
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'blockdissolve': {
          const amt = clamp(gp('amount', 38) / 100, 0, 1);
          const bs = Math.max(4, Math.round(gp('size', 14) * scaleFactor));
          gx.save();
          let idx = 0;
          for (let y = 0; y < h; y += bs) {
            for (let x = 0; x < w; x += bs) {
              idx++;
              if (hash(idx * 23 + 9) < amt) gx.clearRect(x, y, bs, bs);
            }
          }
          gx.restore();
          break;
        }
        case 'drawingprogress': {
          // For shapes with stroke, getDrawingProgress trims the vector path natively.
          // Here, handle raster sweep progress cleanly for images/text/groups (unless skipped for shape strokes).
          if (L.type === 'shape' && L.shapeOpts && L.shapeOpts.stroke && L.shapeOpts.stroke.on) break;
          const s = clamp(gp('start', 0) / 100, 0, 1);
          const e = clamp(gp('end', 65) / 100, 0, 1);
          const a = Math.min(s, e), b = Math.max(s, e);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.save();
          cx.beginPath();
          cx.rect(w * a, 0, Math.max(0, w * (b - a)), h);
          cx.clip();
          cx.drawImage(work, 0, 0);
          cx.restore();
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'mirror': {
          const axis = Math.round(gp('axis', 0)) % 2;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.drawImage(work, 0, 0);
          cx.save();
          if (axis === 0) {
            cx.translate(w, 0); cx.scale(-1, 1);
            cx.drawImage(work, 0, 0, w / 2, h, 0, 0, w / 2, h);
          } else {
            cx.translate(0, h); cx.scale(1, -1);
            cx.drawImage(work, 0, 0, w, h / 2, 0, 0, w, h / 2);
          }
          cx.restore();
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'pagecurl': {
          const pr = clamp(gp('progress', 28) / 100, 0, 0.85);
          const fold = Math.min(w, h) * pr;
          if (fold > 2) {
            gx.save();
            gx.beginPath();
            gx.moveTo(w - fold, h);
            gx.lineTo(w, h - fold);
            gx.lineTo(w, h);
            gx.closePath();
            gx.clip();
            gx.clearRect(w - fold, h - fold, fold, fold);
            gx.restore();
            gx.save();
            gx.beginPath();
            gx.moveTo(w - fold, h);
            gx.lineTo(w, h - fold);
            gx.lineTo(w - fold, h - fold);
            gx.closePath();
            const g = gx.createLinearGradient(w - fold, h - fold, w, h);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(1, '#555555');
            gx.fillStyle = g;
            gx.fill();
            gx.restore();
          }
          break;
        }
        case 'wavewarp': {
          const mag = gp('mag', 14) * scaleFactor;
          const sp = Math.max(4, gp('spacing', 32) * scaleFactor);
          const spd = gp('speed', 3);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const strip = Math.max(2, Math.round(h / 72));
          for (let y = 0; y < h; y += strip) {
            const dx = Math.sin((y / sp) * Math.PI * 2 + lt * spd) * mag;
            cx.drawImage(work, 0, y, w, strip, dx, y, w, strip);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'turbulent': {
          const mag = gp('mag', 16) * scaleFactor;
          const sc = Math.max(8, gp('scale', 36) * scaleFactor);
          const spd = gp('speed', 2.4);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const strip = Math.max(2, Math.round(h / 64));
          for (let y = 0; y < h; y += strip) {
            const dx = (Math.sin(y / sc + lt * spd) + Math.cos(y / (sc * 0.6) - lt * spd * 1.3)) * mag * 0.6;
            cx.drawImage(work, 0, y, w, strip, dx, y, w, strip);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'bend': {
          const amt = (gp('amount', 35) / 100) * h * 0.25;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const strip = Math.max(2, Math.round(w / 64));
          for (let x = 0; x < w; x += strip) {
            const nx = (x / w) * 2 - 1;
            const dy = nx * nx * amt;
            cx.drawImage(work, x, 0, strip, h, x, dy, strip, h);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'glitch': {
          const inten = clamp(gp('intensity', 45) / 100, 0, 1);
          const step = Math.floor(lt * gp('speed', 14));
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.drawImage(work, 0, 0);
          for (let i = 0; i < 10; i++) {
            if (hash(step * 13 + i * 7) < 0.45) continue;
            const sy = Math.floor(hash(step * 23 + i * 11) * h);
            const sh = Math.max(4, Math.floor((0.03 + hash(step * 31 + i) * 0.09) * h));
            const dx = (hash(step * 43 + i * 5) - 0.5) * 60 * inten * scaleFactor;
            cx.clearRect(0, sy, w, sh);
            cx.drawImage(work, 0, sy, w, sh, dx, sy, w, sh);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          gx.globalCompositeOperation = 'lighter';
          gx.globalAlpha = 0.25 * inten;
          gx.drawImage(cv, 5 * inten * scaleFactor, 0);
          gx.globalAlpha = 1;
          gx.globalCompositeOperation = 'source-over';
          break;
        }
        case 'datamosh': {
          const amt = clamp(gp('amount', 50) / 100, 0, 1);
          const bs = Math.max(6, Math.round(gp('block', 16) * scaleFactor));
          const step = Math.floor(lt * 10);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.drawImage(work, 0, 0);
          const count = Math.round(24 * amt);
          for (let i = 0; i < count; i++) {
            const bx = Math.floor(hash(step * 11 + i * 3) * (w / bs)) * bs;
            const by = Math.floor(hash(step * 17 + i * 7) * (h / bs)) * bs;
            const dx = (hash(step * 29 + i * 5) - 0.5) * bs * 3;
            const dy = (hash(step * 37 + i * 9) - 0.3) * bs * 2;
            cx.drawImage(work, bx, by, bs, bs, bx + dx, by + dy, bs, bs);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'vhs': {
          const amt = clamp(gp('amount', 60) / 100, 0, 1);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const jit = (hash(Math.floor(lt * 24)) - 0.5) * 8 * amt * scaleFactor;
          cx.drawImage(work, jit, 0);
          cx.fillStyle = `rgba(0,0,0,${0.28 * amt})`;
          for (let y = 0; y < h; y += 4) cx.fillRect(0, y, w, 1.5);
          const barY = ((lt * 0.45) % 1) * h;
          cx.fillStyle = `rgba(255,255,255,${0.12 * amt})`;
          cx.fillRect(0, barY, w, Math.max(4, h * 0.03));
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'scanlines': {
          const step = Math.max(2, Math.round(gp('count', 4) * scaleFactor));
          const al = clamp(gp('alpha', 45) / 100, 0, 1);
          gx.save();
          gx.globalCompositeOperation = 'source-atop';
          gx.fillStyle = `rgba(0,0,0,${al})`;
          for (let y = 0; y < h; y += step) gx.fillRect(0, y, w, Math.max(1, step * 0.45));
          gx.restore();
          break;
        }
        case 'particles_snow':
        case 'particles_sparks':
        case 'particles_confetti':
        case 'particles_hearts':
        case 'particles_twinkle': {
          const n = clamp(Math.round(gp('count', 32)), 4, 120);
          const spd = gp('speed', 1.4);
          gx.save();
          gx.globalCompositeOperation = 'source-over';
          const palette = ['#B4FF39', '#FF4578', '#39D0FF', '#FFD60A', '#FFFFFF'];
          for (let i = 0; i < n; i++) {
            const x0 = hash(i * 19 + 3) * w;
            const yBase = hash(i * 37 + 11);
            const sz = (3 + hash(i * 53 + 7) * 6) * Math.max(0.5, scaleFactor);
            if (item.type === 'particles_snow') {
              const py = ((yBase + lt * spd * 0.25) % 1.1) * h;
              const px = x0 + Math.sin(lt * 2 + i) * 16 * scaleFactor;
              gx.fillStyle = `rgba(255,255,255,${0.4 + hash(i) * 0.5})`;
              gx.beginPath(); gx.arc(px, py, sz * 0.6, 0, Math.PI * 2); gx.fill();
            } else if (item.type === 'particles_sparks') {
              const py = ((1.05 - ((yBase + lt * 0.45) % 1.1))) * h;
              const px = x0 + Math.cos(lt * 4 + i * 2) * 14 * scaleFactor;
              gx.fillStyle = gc('color', '#B4FF39');
              gx.beginPath(); gx.arc(px, py, sz * 0.5, 0, Math.PI * 2); gx.fill();
            } else if (item.type === 'particles_confetti') {
              const py = ((yBase + lt * spd * 0.3) % 1.1) * h;
              const px = x0 + Math.sin(lt * 3 + i) * 18 * scaleFactor;
              gx.save(); gx.translate(px, py); gx.rotate(lt * 3 + i);
              gx.fillStyle = palette[i % palette.length];
              gx.fillRect(-sz, -sz * 0.5, sz * 2, sz);
              gx.restore();
            } else if (item.type === 'particles_hearts') {
              const py = ((1.05 - ((yBase + lt * 0.25) % 1.1))) * h;
              const px = x0 + Math.sin(lt * 2 + i) * 15 * scaleFactor;
              gx.fillStyle = gc('color', '#FF4578');
              gx.font = `${Math.round(sz * 3)}px sans-serif`;
              gx.fillText('♥', px, py);
            } else {
              const py = yBase * h;
              const tw = Math.max(0, Math.sin(lt * 5 + i * 2.1));
              gx.save(); gx.translate(x0, py); gx.globalAlpha = tw;
              gx.fillStyle = gc('color', '#FFFFFF');
              gx.fillRect(-sz * 1.4, -1.5, sz * 2.8, 3);
              gx.fillRect(-1.5, -sz * 1.4, 3, sz * 2.8);
              gx.restore();
            }
          }
          gx.restore();
          break;
        }
        case 'wipe': {
          const prog = clamp(gp('progress', 30) / 100, 0, 1);
          const dir = Math.round(gp('angle', 0)) % 4;
          if (dir === 0) gx.clearRect(0, 0, w * prog, h);
          else if (dir === 1) gx.clearRect(w * (1 - prog), 0, w * prog, h);
          else if (dir === 2) gx.clearRect(0, 0, w, h * prog);
          else gx.clearRect(0, h * (1 - prog), w, h * prog);
          break;
        }
        case 'radialwipe': {
          const sweep = (clamp(gp('angle', 240), 0, 360) * Math.PI) / 180;
          const off = (gp('offset', 0) * Math.PI) / 180 - Math.PI / 2;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.save();
          cx.beginPath();
          cx.moveTo(w / 2, h / 2);
          cx.arc(w / 2, h / 2, Math.hypot(w, h), off, off + sweep);
          cx.closePath();
          cx.clip();
          cx.drawImage(work, 0, 0);
          cx.restore();
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'lensblur': {
          const band = clamp(gp('band', 45) / 100, 0.15, 0.9);
          const rad = Math.max(1, gp('radius', 14) * scaleFactor);
          const blurCv = document.createElement('canvas'); blurCv.width = w; blurCv.height = h;
          const bx = blurCv.getContext('2d');
          bx.filter = `blur(${rad.toFixed(1)}px)`;
          bx.drawImage(work, 0, 0);
          bx.filter = 'none';
          const sharpCv = document.createElement('canvas'); sharpCv.width = w; sharpCv.height = h;
          const sx = sharpCv.getContext('2d');
          sx.drawImage(work, 0, 0);
          const maskG = sx.createLinearGradient(0, 0, 0, h);
          const half = band * 0.5;
          maskG.addColorStop(0, 'rgba(255,255,255,0)');
          maskG.addColorStop(Math.max(0.02, 0.5 - half), 'rgba(255,255,255,1)');
          maskG.addColorStop(Math.min(0.98, 0.5 + half), 'rgba(255,255,255,1)');
          maskG.addColorStop(1, 'rgba(255,255,255,0)');
          sx.globalCompositeOperation = 'destination-in';
          sx.fillStyle = maskG;
          sx.fillRect(0, 0, w, h);
          gx.clearRect(0, 0, w, h);
          gx.drawImage(blurCv, 0, 0);
          gx.drawImage(sharpCv, 0, 0);
          break;
        }
        case 'motiontrail': {
          const len = gp('length', 34) * scaleFactor;
          const ang = (gp('angle', 180) * Math.PI) / 180;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const steps = 8;
          for (let i = steps; i >= 1; i--) {
            const frac = i / steps;
            cx.save();
            cx.globalAlpha = (1 - frac) * 0.42;
            cx.drawImage(work, Math.cos(ang) * len * frac, Math.sin(ang) * len * frac);
            cx.restore();
          }
          cx.globalAlpha = 1;
          cx.drawImage(work, 0, 0);
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'hslshift': {
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.filter = `hue-rotate(${gp('hue', 0).toFixed(1)}deg) saturate(${gp('sat', 130)}%) brightness(${gp('light', 105)}%)`;
          cx.drawImage(work, 0, 0);
          cx.filter = 'none';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'perspective': {
          const tx = clamp(gp('tiltX', 24) / 100, -0.6, 0.6);
          const ty = clamp(gp('tiltY', 0) / 100, -0.6, 0.6);
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const strip = Math.max(2, Math.round(h / 48));
          for (let y = 0; y < h; y += strip) {
            const ny = (y / h) - 0.5;
            const scX = Math.max(0.2, 1 + ny * tx * 1.4);
            const dw = w * scX;
            const dx = (w - dw) * 0.5 + ny * ty * w * 0.35;
            cx.drawImage(work, 0, y, w, strip, dx, y, dw, strip);
          }
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'mirrorsplit': {
          const mode = Math.round(gp('mode', 1)) % 2;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          const hw = w / 2, hh = h / 2;
          cx.save();
          if (mode === 0) {
            cx.drawImage(work, 0, 0, hw, h, 0, 0, hw, h);
            cx.translate(w, 0); cx.scale(-1, 1);
            cx.drawImage(work, 0, 0, hw, h, 0, 0, hw, h);
          } else {
            cx.drawImage(work, 0, 0, hw, hh, 0, 0, hw, hh);
            cx.save(); cx.translate(w, 0); cx.scale(-1, 1); cx.drawImage(work, 0, 0, hw, hh, 0, 0, hw, hh); cx.restore();
            cx.save(); cx.translate(0, h); cx.scale(1, -1); cx.drawImage(work, 0, 0, hw, hh, 0, 0, hw, hh); cx.restore();
            cx.save(); cx.translate(w, h); cx.scale(-1, -1); cx.drawImage(work, 0, 0, hw, hh, 0, 0, hw, hh); cx.restore();
          }
          cx.restore();
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'prism': {
          const amt = gp('amount', 22) * scaleFactor;
          const ang = (gp('angle', 35) * Math.PI) / 180;
          const dx = Math.cos(ang) * amt * 0.65, dy = Math.sin(ang) * amt * 0.65;
          const { cv, cx } = ensureTmp(w, h);
          cx.clearRect(0, 0, w, h);
          cx.drawImage(work, 0, 0);
          cx.globalCompositeOperation = 'screen';
          cx.globalAlpha = 0.45;
          cx.drawImage(work, dx, dy);
          cx.drawImage(work, -dx, -dy);
          cx.globalAlpha = 0.25;
          cx.drawImage(work, -dy * 0.8, dx * 0.8);
          cx.globalAlpha = 1;
          cx.globalCompositeOperation = 'source-over';
          gx.clearRect(0, 0, w, h);
          gx.drawImage(cv, 0, 0);
          break;
        }
        case 'iriswipe': {
          const rad = clamp(gp('radius', 58) / 100, 0, 1.3) * Math.hypot(w, h) * 0.52;
          const fe = clamp(gp('feather', 10) / 100, 0, 0.45) * Math.min(w, h);
          const mc = document.createElement('canvas'); mc.width = w; mc.height = h;
          const mg = mc.getContext('2d');
          const r0 = Math.max(0, rad - fe);
          const gd = mg.createRadialGradient(w / 2, h / 2, r0, w / 2, h / 2, Math.max(r0 + 1, rad));
          gd.addColorStop(0, 'rgba(255,255,255,1)');
          gd.addColorStop(1, 'rgba(255,255,255,0)');
          mg.fillStyle = gd;
          mg.fillRect(0, 0, w, h);
          gx.save();
          gx.globalCompositeOperation = 'destination-in';
          gx.drawImage(mc, 0, 0);
          gx.restore();
          break;
        }
        case 'splitwipe': {
          const amt = clamp(gp('amount', 32) / 100, 0, 1);
          const vert = Math.round(gp('vert', 0)) % 2;
          if (vert === 0) {
            const gap = w * amt;
            gx.clearRect((w - gap) * 0.5, 0, gap, h);
          } else {
            const gap = h * amt;
            gx.clearRect(0, (h - gap) * 0.5, w, gap);
          }
          break;
        }
        case 'vignettecut': {
          const rad = clamp(gp('radius', 72) / 100, 0.05, 1.2) * Math.min(w, h) * 0.55;
          const fe = Math.max(2, clamp(gp('feather', 28) / 100, 0.01, 0.9) * Math.min(w, h) * 0.5);
          const mc = document.createElement('canvas'); mc.width = w; mc.height = h;
          const mg = mc.getContext('2d');
          const r0 = Math.max(0, rad - fe);
          const gd = mg.createRadialGradient(w / 2, h / 2, r0, w / 2, h / 2, Math.max(r0 + 1, rad));
          gd.addColorStop(0, 'rgba(255,255,255,1)');
          gd.addColorStop(1, 'rgba(255,255,255,0)');
          mg.fillStyle = gd;
          mg.fillRect(0, 0, w, h);
          gx.save();
          gx.globalCompositeOperation = 'destination-in';
          gx.drawImage(mc, 0, 0);
          gx.restore();
          break;
        }
        case 'rgbsplit':
        case 'ripple':
        case 'spherize':
        case 'swirl':
        case 'fisheye':
        case 'squeeze':
        case 'halftone':
        case 'gradientmap':
        case 'filmlut':
        case 'filmgrain':
        case 'staticnoise':
        case 'posterize':
        case 'threshold':
        case 'differencematte':
        case 'electricedges':
        case 'chromakey':
        case 'lumakey': {
          try {
            const img = gx.getImageData(0, 0, w, h);
            const src = new Uint8ClampedArray(img.data);
            const dst = img.data;
            if (item.type === 'rgbsplit') {
              const dist = Math.round(gp('dist', 12) * scaleFactor);
              const ang = (gp('angle', 0) * Math.PI) / 180;
              const dx = Math.round(Math.cos(ang) * dist);
              const dy = Math.round(Math.sin(ang) * dist);
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4;
                const rx = clamp(x + dx, 0, w - 1), ry = clamp(y + dy, 0, h - 1);
                const bx = clamp(x - dx, 0, w - 1), by = clamp(y - dy, 0, h - 1);
                const ri = (ry * w + rx) * 4, bi = (by * w + bx) * 4;
                dst[i] = src[ri]; dst[i + 2] = src[bi + 2];
                dst[i + 3] = Math.max(src[i + 3], Math.round((src[ri + 3] + src[bi + 3]) * 0.5));
              }
            } else if (item.type === 'ripple') {
              const amp = gp('amp', 14) * scaleFactor, freq = gp('freq', 6), spd = gp('speed', 4);
              const cx0 = w * 0.5, cy0 = h * 0.5, maxR = Math.max(1, Math.hypot(cx0, cy0));
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const dx = x - cx0, dy = y - cy0, r = Math.hypot(dx, dy);
                if (r > 0.5) {
                  const off = Math.sin((r / maxR) * freq * Math.PI * 2 - lt * spd) * amp;
                  const sx = clamp(Math.round(x + (dx / r) * off), 0, w - 1);
                  const sy = clamp(Math.round(y + (dy / r) * off), 0, h - 1);
                  const si = (sy * w + sx) * 4, di = (y * w + x) * 4;
                  dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = src[si + 3];
                }
              }
            } else if (item.type === 'spherize' || item.type === 'fisheye') {
              const st = item.type === 'fisheye' ? clamp(gp('amount', 65) / 100, 0, 1) * 0.85 : clamp(gp('strength', 55) / 100, -1, 1);
              const cx0 = w * 0.5, cy0 = h * 0.5, maxR = Math.max(1, item.type === 'fisheye' ? Math.hypot(cx0, cy0) * 0.72 : Math.min(cx0, cy0));
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const dx = x - cx0, dy = y - cy0, r = Math.hypot(dx, dy), nr = r / maxR;
                if (nr < 1) {
                  const fac = st >= 0 ? Math.pow(nr, 1 + st * 1.4) : Math.pow(nr, 1 / (1 - st * 1.4));
                  const sc = r > 0.001 ? (fac * maxR) / r : 1;
                  const sx = clamp(Math.round(cx0 + dx * sc), 0, w - 1), sy = clamp(Math.round(cy0 + dy * sc), 0, h - 1);
                  const si = (sy * w + sx) * 4, di = (y * w + x) * 4;
                  dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = src[si + 3];
                }
              }
            } else if (item.type === 'squeeze') {
              const amt = clamp(gp('amount', 32) / 100, -0.7, 0.7);
              const cx0 = w * 0.5;
              for (let y = 0; y < h; y++) {
                const ny = (y / h - 0.5) * 2;
                const factor = 1 + amt * (1 - ny * ny);
                for (let x = 0; x < w; x++) {
                  const sx = clamp(Math.round(cx0 + (x - cx0) * factor), 0, w - 1);
                  const si = (y * w + sx) * 4, di = (y * w + x) * 4;
                  dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = src[si + 3];
                }
              }
            } else if (item.type === 'swirl') {
              const angMax = (gp('strength', 120) * Math.PI) / 180;
              const maxR = Math.max(1, (gp('radius', 85) / 100) * Math.min(w, h) * 0.5);
              const cx0 = w * 0.5, cy0 = h * 0.5;
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const dx = x - cx0, dy = y - cy0, r = Math.hypot(dx, dy);
                if (r < maxR) {
                  const a = (1 - r / maxR) * angMax;
                  const c = Math.cos(a), s = Math.sin(a);
                  const sx = clamp(Math.round(cx0 + dx * c - dy * s), 0, w - 1);
                  const sy = clamp(Math.round(cy0 + dx * s + dy * c), 0, h - 1);
                  const si = (sy * w + sx) * 4, di = (y * w + x) * 4;
                  dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = src[si + 3];
                }
              }
            } else if (item.type === 'halftone') {
              const pitch = Math.max(4, Math.round(gp('size', 10) * scaleFactor));
              const mx = clamp(gp('mix', 85) / 100, 0, 1);
              for (let y = 0; y < h; y++) {
                const cy = Math.floor(y / pitch) * pitch + pitch * 0.5;
                for (let x = 0; x < w; x++) {
                  const cx = Math.floor(x / pitch) * pitch + pitch * 0.5;
                  const ci = (clamp(Math.round(cy), 0, h - 1) * w + clamp(Math.round(cx), 0, w - 1)) * 4;
                  const lum = (0.299 * src[ci] + 0.587 * src[ci + 1] + 0.114 * src[ci + 2]) / 255;
                  const dotR = pitch * 0.58 * Math.sqrt(lum);
                  const on = Math.hypot(x - cx, y - cy) <= dotR;
                  const di = (y * w + x) * 4;
                  const tr = on ? Math.min(255, src[ci] * 1.15) : 14;
                  const tg = on ? Math.min(255, src[ci + 1] * 1.15) : 14;
                  const tb = on ? Math.min(255, src[ci + 2] * 1.15) : 14;
                  dst[di] = Math.round(src[di] + (tr - src[di]) * mx);
                  dst[di + 1] = Math.round(src[di + 1] + (tg - src[di + 1]) * mx);
                  dst[di + 2] = Math.round(src[di + 2] + (tb - src[di + 2]) * mx);
                }
              }
            } else if (item.type === 'gradientmap') {
              const [dr, dg, db] = parseHexRgb(gc('dark', '#12082E'));
              const [lr, lg, lb] = parseHexRgb(gc('light', '#B4FF39'));
              const mx = clamp(gp('mix', 85) / 100, 0, 1);
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                const u = (0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]) / 255;
                dst[i] = Math.round(src[i] + ((dr + (lr - dr) * u) - src[i]) * mx);
                dst[i + 1] = Math.round(src[i + 1] + ((dg + (lg - dg) * u) - src[i + 1]) * mx);
                dst[i + 2] = Math.round(src[i + 2] + ((db + (lb - db) * u) - src[i + 2]) * mx);
              }
            } else if (item.type === 'filmlut') {
              const pre = Math.round(gp('preset', 0)) % 3;
              const mx = clamp(gp('mix', 80) / 100, 0, 1);
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                const r = src[i], g = src[i + 1], b = src[i + 2];
                const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                let nr = r, ng = g, nb = b;
                if (pre === 0) {
                  // Teal & Orange cinema split
                  nr = clamp(r * (0.92 + lum * 0.25) + 12 * lum, 0, 255);
                  ng = clamp(g * 0.98 + (1 - lum) * 14, 0, 255);
                  nb = clamp(b * (1.12 - lum * 0.25) + (1 - lum) * 26, 0, 255);
                } else if (pre === 1) {
                  // Emerald Cyber Matrix
                  nr = clamp(r * 0.78, 0, 255);
                  ng = clamp(g * 1.14 + lum * 18, 0, 255);
                  nb = clamp(b * 0.88 + (1 - lum) * 16, 0, 255);
                } else {
                  // High Contrast Noir Silver
                  const c = clamp(((lum - 0.5) * 1.45 + 0.5) * 255, 0, 255);
                  nr = c; ng = c * 0.99; nb = c * 1.03;
                }
                dst[i] = Math.round(r + (nr - r) * mx);
                dst[i + 1] = Math.round(g + (ng - g) * mx);
                dst[i + 2] = Math.round(b + (nb - b) * mx);
              }
            } else if (item.type === 'filmgrain' || item.type === 'staticnoise') {
              const amt = gp('amount', 35) * (item.type === 'staticnoise' ? 2.4 : 1.4);
              const seed = Math.floor(lt * 30);
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                const n = (hash(i * 0.13 + seed * 97.3) - 0.5) * amt;
                dst[i] = clamp(dst[i] + n, 0, 255); dst[i + 1] = clamp(dst[i + 1] + n, 0, 255); dst[i + 2] = clamp(dst[i + 2] + n, 0, 255);
              }
            } else if (item.type === 'posterize') {
              const lv = Math.max(2, Math.round(gp('levels', 5))) - 1;
              for (let i = 0; i < dst.length; i += 4) {
                dst[i] = Math.round((dst[i] / 255) * lv) * (255 / lv);
                dst[i + 1] = Math.round((dst[i + 1] / 255) * lv) * (255 / lv);
                dst[i + 2] = Math.round((dst[i + 2] / 255) * lv) * (255 / lv);
              }
            } else if (item.type === 'threshold') {
              const lv = gp('level', 128);
              for (let i = 0; i < dst.length; i += 4) {
                const lum = 0.299 * dst[i] + 0.587 * dst[i + 1] + 0.114 * dst[i + 2];
                const v = lum >= lv ? 255 : 0;
                dst[i] = dst[i + 1] = dst[i + 2] = v;
              }
            } else if (item.type === 'differencematte') {
              const th = gp('thresh', 128);
              const mx = clamp(gp('mix', 85) / 100, 0, 1);
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                for (let c = 0; c < 3; c++) {
                  const v = src[i + c];
                  const sol = v > th ? 255 - v : v;
                  dst[i + c] = Math.round(v + (sol - v) * mx);
                }
              }
            } else if (item.type === 'electricedges') {
              const th = gp('thresh', 42);
              const [er, eg, eb] = parseHexRgb(gc('color', '#B4FF39'));
              for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
                const i = (y * w + x) * 4, r = i + 4, d = i + w * 4;
                const diff =
                  Math.abs(src[i] - src[r]) + Math.abs(src[i + 1] - src[r + 1]) + Math.abs(src[i + 2] - src[r + 2]) +
                  Math.abs(src[i] - src[d]) + Math.abs(src[i + 1] - src[d + 1]) + Math.abs(src[i + 2] - src[d + 2]);
                if (diff > th * 3.2) {
                  dst[i] = er; dst[i + 1] = eg; dst[i + 2] = eb; dst[i + 3] = Math.max(src[i + 3], 235);
                } else {
                  dst[i] = Math.round(src[i] * 0.22); dst[i + 1] = Math.round(src[i + 1] * 0.22); dst[i + 2] = Math.round(src[i + 2] * 0.22);
                }
              }
            } else if (item.type === 'chromakey') {
              const [kr, kg, kb] = parseHexRgb(gc('color', '#00FF00'));
              const th = gp('thresh', 58), fe = Math.max(1, gp('feather', 16));
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                const d = Math.hypot(dst[i] - kr, dst[i + 1] - kg, dst[i + 2] - kb);
                if (d < th) dst[i + 3] = 0;
                else if (d < th + fe) dst[i + 3] = Math.round(dst[i + 3] * ((d - th) / fe));
              }
            } else if (item.type === 'lumakey') {
              const low = gp('low', 32), fe = Math.max(1, gp('feather', 18));
              for (let i = 0; i < dst.length; i += 4) {
                if (!dst[i + 3]) continue;
                const lum = 0.299 * dst[i] + 0.587 * dst[i + 1] + 0.114 * dst[i + 2];
                if (lum < low) dst[i + 3] = 0;
                else if (lum < low + fe) dst[i + 3] = Math.round(dst[i + 3] * ((lum - low) / fe));
              }
            }
            gx.putImageData(img, 0, 0);
          } catch {}
          break;
        }
        default: {
          if (EXTRA_RENDERERS[item.type]) {
            try {
              EXTRA_RENDERERS[item.type](work, gx, w, h, lt, scaleFactor, gp, gc, item, L, t);
            } catch {}
          }
          break;
        }
      }
    }
    return work;
  }

  /* ================= CUTOUT ENGINE (AUTO WHITE / AUTO BLACK / CHROMA / SHAPE / VIGNETTE) ================= */
  function cutShapePath(c, shape, w, h) {
    const hw = w * 0.5, hh = h * 0.5, cx = w * 0.5, cy = h * 0.5;
    c.beginPath();
    if (shape === 'circle') {
      c.ellipse(cx, cy, hw, hh, 0, 0, Math.PI * 2);
    } else if (shape === 'round' || shape === 'squircle') {
      const r = Math.min(hw, hh) * (shape === 'squircle' ? 0.55 : 0.28);
      if (c.roundRect) c.roundRect(cx - hw, cy - hh, w, h, r);
      else c.rect(cx - hw, cy - hh, w, h);
    } else if (shape === 'diamond') {
      c.moveTo(cx, cy - hh); c.lineTo(cx + hw, cy); c.lineTo(cx, cy + hh); c.lineTo(cx - hw, cy); c.closePath();
    } else if (shape === 'hex') {
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 3;
        const px = cx + Math.cos(a) * hw, py = cy + Math.sin(a) * hh;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath();
    } else if (shape === 'star') {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.44 : 1;
        const px = cx + Math.cos(a) * hw * r, py = cy + Math.sin(a) * hh * r;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath();
    } else if (shape === 'heart') {
      const s = Math.min(hw, hh) * 0.92;
      c.moveTo(cx, cy + s * 0.72);
      c.bezierCurveTo(cx - s * 1.1, cy + s * 0.05, cx - s * 0.75, cy - s * 0.88, cx, cy - s * 0.28);
      c.bezierCurveTo(cx + s * 0.75, cy - s * 0.88, cx + s * 1.1, cy + s * 0.05, cx, cy + s * 0.72);
      c.closePath();
    } else {
      c.rect(cx - hw, cy - hh, w, h);
    }
  }

  function applyCutoutToCanvas(srcCv, cutout, scaleFactor = 1, L = null, t = 0, fps = 30) {
    if (!cutout || !cutout.mode || cutout.mode === 'none') return srcCv;
    const w = srcCv.width, h = srcCv.height;
    if (!w || !h) return srcCv;
    const mode = cutout.mode;

    if (mode === 'roto') {
      const mc = window.LC_ROTO && window.LC_ROTO.getRotoMaskCanvas
        ? window.LC_ROTO.getRotoMaskCanvas(cutout, L, t, fps)
        : null;
      if (!mc) return srcCv;
      const out = document.createElement('canvas');
      out.width = w; out.height = h;
      const gx = out.getContext('2d');
      gx.imageSmoothingEnabled = true;
      gx.imageSmoothingQuality = 'high';
      gx.drawImage(srcCv, 0, 0);
      gx.save();
      gx.globalCompositeOperation = cutout.invert ? 'destination-out' : 'destination-in';
      gx.imageSmoothingEnabled = true;
      gx.imageSmoothingQuality = 'high';
      const fpx = Math.max(0.5, ((cutout.roto && cutout.roto.feather) || 0) * scaleFactor * 0.65);
      if (fpx > 0.4) gx.filter = `blur(${Math.min(12, fpx).toFixed(1)}px)`;
      gx.drawImage(mc, 0, 0, w, h);
      gx.filter = 'none';
      gx.restore();
      return out;
    }

    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const gx = out.getContext('2d', { willReadFrequently: true });
    gx.drawImage(srcCv, 0, 0);

    if (mode === 'white' || mode === 'black' || mode === 'chroma') {
      try {
        const img = gx.getImageData(0, 0, w, h);
        const d = img.data;
        const th = cutout.thresh != null ? cutout.thresh : (mode === 'chroma' ? 68 : 34);
        const fe = Math.max(1, cutout.feather != null ? cutout.feather : 16);
        const inv = !!cutout.invert;
        const [kr, kg, kb] = parseHexRgb(cutout.color || '#00FF00');
        for (let i = 0; i < d.length; i += 4) {
          if (!d[i + 3]) continue;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          let metric = 255;
          if (mode === 'white') {
            metric = Math.hypot(255 - r, 255 - g, 255 - b);
          } else if (mode === 'black') {
            metric = 0.299 * r + 0.587 * g + 0.114 * b;
          } else {
            metric = Math.hypot(r - kr, g - kg, b - kb);
          }
          let keep = 1;
          if (metric < th) keep = 0;
          else if (metric < th + fe) keep = (metric - th) / fe;
          if (inv) keep = 1 - keep;
          d[i + 3] = Math.round(d[i + 3] * clamp(keep, 0, 1));
        }
        gx.putImageData(img, 0, 0);
      } catch {}
      return out;
    }

    if (mode === 'shape' || mode === 'vignette') {
      const mc = document.createElement('canvas'); mc.width = w; mc.height = h;
      const mg = mc.getContext('2d');
      const sc = clamp((cutout.scale != null ? cutout.scale : 86) / 100, 0.15, 1.3);
      const fePx = Math.max(0, (cutout.feather != null ? cutout.feather : 6) * scaleFactor);
      const ox = ((cutout.ox || 0) / 100) * w * 0.5;
      const oy = ((cutout.oy || 0) / 100) * h * 0.5;
      if (mode === 'shape') {
        mg.save();
        if (fePx > 0.4) mg.filter = `blur(${fePx.toFixed(1)}px)`;
        mg.translate(w / 2 + ox, h / 2 + oy);
        mg.scale(sc, sc);
        mg.translate(-w / 2, -h / 2);
        mg.fillStyle = '#ffffff';
        cutShapePath(mg, cutout.shape || 'circle', w, h);
        mg.fill();
        mg.filter = 'none';
        mg.restore();
      } else {
        const rx = w * 0.5 * sc, ry = h * 0.5 * sc;
        const maxR = Math.max(rx, ry, 4);
        const feFrac = clamp((cutout.feather != null ? cutout.feather : 26) / 100, 0.02, 0.9);
        const gd = mg.createRadialGradient(w / 2 + ox, h / 2 + oy, maxR * (1 - feFrac), w / 2 + ox, h / 2 + oy, maxR);
        gd.addColorStop(0, 'rgba(255,255,255,1)');
        gd.addColorStop(1, 'rgba(255,255,255,0)');
        mg.save();
        mg.translate(w / 2 + ox, h / 2 + oy);
        mg.scale(rx / maxR, ry / maxR);
        mg.translate(-(w / 2 + ox), -(h / 2 + oy));
        mg.fillStyle = gd;
        mg.fillRect(0, 0, w * 2, h * 2);
        mg.restore();
      }
      gx.save();
      gx.globalCompositeOperation = cutout.invert ? 'destination-out' : 'destination-in';
      gx.drawImage(mc, 0, 0);
      gx.restore();
      if (mode === 'shape' && cutout.borderOn && (cutout.borderW || 0) > 0) {
        gx.save();
        gx.translate(w / 2 + ox, h / 2 + oy);
        gx.scale(sc, sc);
        gx.translate(-w / 2, -h / 2);
        gx.strokeStyle = cutout.borderColor || '#B4FF39';
        gx.lineWidth = Math.max(1, (cutout.borderW || 6) * scaleFactor);
        cutShapePath(gx, cutout.shape || 'circle', w, h);
        gx.stroke();
        gx.restore();
      }
      return out;
    }

    return srcCv;
  }

  // Draw cover-fitted image centered slightly high (focal y=0.45) so boy + rocket + camera fill frame
  function drawCoverImg(ctx, img, w, h, inset = 0) {
    if (!img || !img.naturalWidth) return false;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const dw = Math.max(4, w - inset * 2);
    const dh = Math.max(4, h - inset * 2);
    const sc = Math.max(dw / iw, dh / ih);
    const sw = dw / sc, sh = dh / sc;
    const sx = (iw - sw) * 0.5;
    const sy = clamp((ih - sh) * 0.44, 0, Math.max(0, ih - sh));
    ctx.drawImage(img, sx, sy, sw, sh, inset, inset, dw, dh);
    return true;
  }

  /* ================= LIVE EFFECT PREVIEW GENERATOR ================= */
  const _previewCache = new Map();
  function renderFxPreviewCanvas(fxId, img, w = 200, h = 112, phase = 0.65) {
    const def = EFFECTS.find(d => d.id === fxId);
    if (!def) return null;
    const hasImg = !!(img && img.naturalWidth > 0);
    const cacheKey = `${fxId}:${w}x${h}:${phase.toFixed(3)}`;
    if (hasImg && _previewCache.has(cacheKey)) return _previewCache.get(cacheKey);

    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const ox = out.getContext('2d');
    const isBlackBg = BLACK_BG_FX.has(fxId);

    // Build synthetic layer & apply real LC_FX pipeline
    const item = { id: 'p', type: fxId, on: true, params: defParams(def), kf: {} };
    // Boost visual legibility on thumbnail scale for chroma/luma/stretch/offset/fade
    if (fxId === 'chromakey') { item.params.color = '#FFFFFF'; item.params.thresh = 48; item.params.feather = 18; }
    if (fxId === 'offset') { item.params.x = 22; item.params.y = -10; }
    if (fxId === 'fadefx') { item.params.inDur = 1.0; item.params.outDur = 0.5; }
    if (fxId === 'timequant') { item.params.fps = 4; }
    const L = { start: 0, dur: 2, type: 'image', fx: [item] };

    const src = document.createElement('canvas');
    src.width = w; src.height = h;
    const sx = src.getContext('2d');

    if (hasImg) {
      const inset = MOVE_ONLY.has(fxId) || fxId === 'glow' || fxId === 'echo' || fxId === 'radialrepeat' ? Math.round(Math.min(w, h) * 0.14) : 0;
      drawCoverImg(sx, img, w, h, inset);
    } else {
      sx.fillStyle = '#000000';
      sx.fillRect(0, 0, w, h);
    }

    let processed = src;
    if (!MOVE_ONLY.has(fxId)) {
      processed = applyVisualEffectsToCanvas(src, L, phase, Math.max(0.45, Math.min(w, h) / 220));
    }

    if (isBlackBg) {
      ox.fillStyle = '#000000';
      ox.fillRect(0, 0, w, h);
    } else {
      // Base cover image underneath so zero transparent corners ever appear even on warps/swirl/ripple
      if (hasImg) drawCoverImg(ox, img, w, h, 0);
      else { ox.fillStyle = '#000000'; ox.fillRect(0, 0, w, h); }
    }

    if (MOVE_ONLY.has(fxId)) {
      const baseF = { x: w / 2, y: h / 2, z: 0, s: 100, r: 0, rx: 0, ry: 0, o: 100, kx: 0, ky: 0, flipX: false, flipY: false };
      const mf = applyMoveEffects(L, baseF, phase);
      const dx = (mf.x - w / 2) * 0.38;
      const dy = (mf.y - h / 2) * 0.38;
      const scX = (mf.s / 100) * (mf.sxMult || 1) * (mf.flipX ? -1 : 1);
      const scY = (mf.s / 100) * (mf.syMult || 1) * (mf.flipY ? -1 : 1);
      ox.save();
      ox.globalAlpha = clamp(mf.o / 100, 0, 1);
      ox.translate(w / 2 + dx, h / 2 + dy);
      ox.rotate((mf.r * Math.PI) / 180);
      ox.scale(scX, scY);
      ox.drawImage(processed, -w / 2, -h / 2);
      ox.restore();
    } else {
      ox.drawImage(processed, 0, 0);
    }

    if (hasImg) _previewCache.set(cacheKey, out);
    return out;
  }

  window.LC_FX = {
    TEXT_ANIMS,
    EFFECTS,
    BLACK_BG_FX,
    EXTRA_RENDERERS,
    EXTRA_MOVE_FX,
    MOVE_ONLY,
    defParams,
    evalFxParam,
    evalFxColor,
    evalTextCharState,
    applyMoveEffects,
    hasVisualEffects,
    getDrawingProgress,
    requiredPadding,
    applyVisualEffectsToCanvas,
    drawCoverImg,
    renderFxPreviewCanvas,
    applyCutoutToCanvas
  };
})();
