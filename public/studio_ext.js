/* LayerCut Pro Studio Extensions: Appearance Settings, Custom Fonts, Plugin Manager & Complete Project Package I/O */
(() => {
  'use strict';

  const APP_VERSION = '2.4.0';
  const SETTINGS_KEY = 'layercut.settings.v1';
  const PLUGINS_KEY = 'layercut.plugins.v1';

  const SYSTEM_COLORS = [
    { name: 'Lime', hex: '#B4FF39' },
    { name: 'Purple', hex: '#A855F7' },
    { name: 'Blue', hex: '#38BDF8' },
    { name: 'Red', hex: '#FF453A' },
    { name: 'Orange', hex: '#FF9F0A' },
    { name: 'Pink', hex: '#FF375F' },
    { name: 'Cyan', hex: '#2DD4BF' }
  ];

  const FONT_STYLES = [
    { id: 'inter', name: 'Inter (Default)', desc: 'Balanced studio sans-serif', css: "'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", sample: 'The quick brown fox · 00:01:24' },
    { id: 'space', name: 'Space Grotesk', desc: 'Geometric editorial display', css: "'Space Grotesk','Inter',system-ui,sans-serif", sample: 'Keyframes & Motion · 60 FPS' },
    { id: 'mono', name: 'JetBrains Mono', desc: 'Technical timecode precision', css: "'JetBrains Mono',ui-monospace,Menlo,monospace", sample: 'CUBIC-BEZIER(0.42, 0.00, 0.58, 1.00)' },
    { id: 'system', name: 'System Default', desc: 'Native Android UI typeface', css: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", sample: 'Clean system legibility' }
  ];

  const FONT_SIZES = [
    { id: 'small', name: 'Small', desc: 'Compact density for wide timelines', scale: 0.90 },
    { id: 'default', name: 'Default', desc: 'Standard balanced studio sizing', scale: 1.0 },
    { id: 'large', name: 'Large', desc: 'Easier reading and larger labels', scale: 1.12 },
    { id: 'xlarge', name: 'Extra Large', desc: 'Maximum readability across panels', scale: 1.24 }
  ];

  const DISCOVER_PLUGINS = [
    {
      format: 'layercut-plugin',
      manifestVersion: 1,
      id: 'lc.film_halation_pack',
      name: 'Cinema Halation Presets',
      version: '1.2.0',
      minAppVersion: '2.0.0',
      author: 'LayerCut Labs',
      entryType: 'preset',
      permissions: ['preset.read'],
      desc: 'Adds warm 35mm highlight halation and contrast grade presets.',
      presets: [
        { name: '35mm Warm Halation', is3d: false, blend: 'screen', fx: [{ type: 'glow', params: { strength: 0.55, radius: 18 } }] }
      ]
    },
    {
      format: 'layercut-plugin',
      manifestVersion: 1,
      id: 'lc.kinetic_snap_pack',
      name: 'Kinetic Pop Curve Pack',
      version: '1.0.4',
      minAppVersion: '2.0.0',
      author: 'LayerCut Community',
      entryType: 'preset',
      permissions: ['preset.read'],
      desc: 'Adds snappy overshoot transform presets for edits and motion graphics.',
      presets: [
        { name: 'Snap Punch Pop', is3d: false, blend: 'source-over', fx: [], p: { s: 112 } }
      ]
    }
  ];

  const ALLOWED_PERMS = new Set(['preset.read', 'canvas.filter', 'project.read', 'export.hook']);

  function defaultSettings() {
    return {
      theme: 'dark',
      systemColor: '#B4FF39',
      fontSize: 'default',
      fontStyle: 'inter',
      defaultTextFont: '',
      notifications: {
        exports: true,
        downloads: true,
        plugins: true
      }
    };
  }

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      const d = defaultSettings();
      return {
        ...d,
        ...raw,
        notifications: { ...d.notifications, ...(raw.notifications || {}) }
      };
    } catch {
      return defaultSettings();
    }
  }

  function saveSettings(s) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {}
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#B4FF39').replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [180, 255, 57];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function darkenHex(hex, factor = 0.68) {
    const [r, g, b] = hexToRgb(hex).map((c) => Math.max(0, Math.min(255, Math.round(c * factor))));
    return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
  }

  function contrastInk(hex) {
    const [r, g, b] = hexToRgb(hex);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.56 ? '#0d1400' : '#ffffff';
  }

  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  function applySettings(s = loadSettings()) {
    const root = document.documentElement;
    const effTheme = resolveTheme(s.theme);
    root.dataset.theme = effTheme;

    const acc = /^#[0-9a-f]{6}$/i.test(s.systemColor) ? s.systemColor.toUpperCase() : '#B4FF39';
    root.style.setProperty('--acc', acc);
    root.style.setProperty('--acc-d', darkenHex(acc, 0.7));
    root.style.setProperty('--acc-ink', contrastInk(acc));

    const fStyle = FONT_STYLES.find((f) => f.id === s.fontStyle) || FONT_STYLES[0];
    root.style.setProperty('--f-ui', fStyle.css);

    const fSize = FONT_SIZES.find((z) => z.id === s.fontSize) || FONT_SIZES[1];
    root.style.setProperty('--ui-scale', String(fSize.scale));
    document.body.style.fontSize = Math.round(14 * fSize.scale * 10) / 10 + 'px';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', effTheme === 'light' ? '#F5F5F7' : '#000000');

    if (typeof window.__lcOnSettingsApplied === 'function') {
      try { window.__lcOnSettingsApplied(s, effTheme); } catch {}
    }
  }

  try {
    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', () => {
        const cur = loadSettings();
        if (cur.theme === 'system') applySettings(cur);
      });
    }
  } catch {}

  /* ============ Plugin Manager ============ */
  function semverCmp(a, b) {
    const pa = String(a || '0.0.0').split('.').map((x) => parseInt(x, 10) || 0);
    const pb = String(b || '0.0.0').split('.').map((x) => parseInt(x, 10) || 0);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return 1;
      if ((pa[i] || 0) < (pb[i] || 0)) return -1;
    }
    return 0;
  }

  function loadPlugins() {
    try {
      const a = JSON.parse(localStorage.getItem(PLUGINS_KEY) || '[]');
      return Array.isArray(a) ? a.filter((p) => p && p.id && p.name) : [];
    } catch {
      return [];
    }
  }

  function savePlugins(list) {
    try {
      localStorage.setItem(PLUGINS_KEY, JSON.stringify(list));
    } catch {}
    syncPluginEffects();
  }

  function makePluginEffectRenderer(p, preset) {
    const subFx = Array.isArray(preset && preset.fx) ? preset.fx : (Array.isArray(p.fx) ? p.fx : []);
    const pScale = preset && preset.p && typeof preset.p.s === 'number' ? preset.p.s : (typeof p.scale === 'number' ? p.scale : 100);
    const pFilter = typeof p.filter === 'string' ? p.filter : '';
    const pTint = typeof (preset && preset.tint) === 'string' ? preset.tint : (typeof p.tint === 'string' ? p.tint : '');
    const pBlend = (preset && preset.blend && preset.blend !== 'source-over') ? preset.blend : '';
    return function (w0, gx, w, h, lt, sc, gp) {
      const k = Math.max(0, Math.min(2, (gp('intensity', 100)) / 100));
      if (k <= 0.001) return;
      const fxApi = window.LC_FX;
      if (subFx.length && fxApi && fxApi.applyVisualEffectsToCanvas && fxApi.EFFECTS) {
        const fakeItems = subFx.map((sf, idx) => {
          const def = fxApi.EFFECTS.find((d) => d.id === sf.type);
          const params = Object.assign({}, def ? fxApi.defParams(def) : {}, sf.params || {});
          for (const key in params) {
            if (typeof params[key] === 'number' && def && Array.isArray(def.params)) {
              const pd = def.params.find((x) => x.k === key);
              if (pd && typeof pd.def === 'number') {
                params[key] = pd.def + (params[key] - pd.def) * k;
              }
            }
          }
          return { id: 'plsub_' + idx, type: sf.type, on: true, params, kf: {} };
        });
        const src = document.createElement('canvas');
        src.width = w; src.height = h;
        const sg = src.getContext('2d');
        sg.drawImage(w0, 0, 0, w, h);
        const fakeLayer = { fx: fakeItems, start: 0, dur: 10 };
        const res = fxApi.applyVisualEffectsToCanvas(src, fakeLayer, lt, sc);
        if (res && res !== src) {
          gx.save();
          if (pBlend) gx.globalCompositeOperation = pBlend;
          gx.globalAlpha = Math.max(0, Math.min(1, k));
          gx.drawImage(res, 0, 0, w, h);
          gx.restore();
          return;
        }
      }
      const copy = document.createElement('canvas');
      copy.width = w; copy.height = h;
      copy.getContext('2d').drawImage(w0, 0, 0, w, h);
      gx.save();
      if (pFilter) {
        try { gx.filter = pFilter; } catch {}
      }
      if (pScale !== 100) {
        const z = 1 + ((pScale / 100) - 1) * k;
        gx.clearRect(0, 0, w, h);
        gx.translate(w / 2, h / 2);
        gx.scale(z, z);
        gx.drawImage(copy, -w / 2, -h / 2, w, h);
      } else if (pFilter) {
        gx.clearRect(0, 0, w, h);
        gx.drawImage(copy, 0, 0, w, h);
      }
      gx.restore();
      if (pTint) {
        gx.save();
        gx.globalCompositeOperation = pBlend || 'screen';
        gx.globalAlpha = 0.28 * k;
        gx.fillStyle = pTint;
        gx.fillRect(0, 0, w, h);
        gx.restore();
      } else if (!pFilter && pScale === 100) {
        gx.save();
        gx.globalCompositeOperation = 'screen';
        gx.globalAlpha = 0.18 * k;
        const g = gx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
        g.addColorStop(0, 'rgba(255,255,255,0.65)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        gx.fillStyle = g;
        gx.fillRect(0, 0, w, h);
        gx.restore();
      }
    };
  }

  function syncPluginEffects() {
    const fxApi = window.LC_FX;
    if (!fxApi || !Array.isArray(fxApi.EFFECTS) || !fxApi.EXTRA_RENDERERS) return;
    for (let i = fxApi.EFFECTS.length - 1; i >= 0; i--) {
      if (fxApi.EFFECTS[i] && fxApi.EFFECTS[i]._fromPlugin) {
        const oldId = fxApi.EFFECTS[i].id;
        delete fxApi.EXTRA_RENDERERS[oldId];
        fxApi.EFFECTS.splice(i, 1);
      }
    }
    const enabled = loadPlugins().filter((p) => p && p.enabled !== false);
    enabled.forEach((p) => {
      const presets = Array.isArray(p.presets) && p.presets.length ? p.presets : [{ name: p.name, fx: p.fx || [] }];
      presets.forEach((preset, idx) => {
        const baseId = String(p.id + (presets.length > 1 ? '_' + idx : '')).toLowerCase().replace(/[^a-z0-9_]+/g, '_');
        const effectId = 'plug_' + baseId;
        if (fxApi.EFFECTS.some((e) => e.id === effectId)) return;
        const safeParams = Array.isArray(p.params) && p.params.length
          ? p.params.filter((pr) => pr && pr.k && pr.label).map((pr) => ({
              k: String(pr.k),
              label: String(pr.label),
              type: pr.type === 'color' ? 'color' : 'range',
              min: typeof pr.min === 'number' ? pr.min : 0,
              max: typeof pr.max === 'number' ? pr.max : 100,
              step: typeof pr.step === 'number' ? pr.step : 1,
              def: pr.def != null ? pr.def : 50
            }))
          : [{ k: 'intensity', label: 'Intensity', type: 'range', min: 0, max: 100, step: 1, def: 100 }];
        const def = {
          id: effectId,
          name: (preset && preset.name) ? String(preset.name) : String(p.name),
          cat: 'Plugins',
          libCat: 'Plugins',
          desc: String(p.desc || ('Plugin by ' + (p.author || 'Creator'))),
          pluginId: p.id,
          _fromPlugin: true,
          params: safeParams
        };
        fxApi.EFFECTS.push(def);
        fxApi.EXTRA_RENDERERS[effectId] = makePluginEffectRenderer(p, preset);
      });
    });
  }

  function normalizePluginPackage(raw, fileName) {
    if (!raw || typeof raw !== 'object') return raw;
    if (raw.format === 'layercut-plugin') return raw;
    const isLayfx = fileName && /\.(layfx|json)$/i.test(fileName);
    if (isLayfx && raw.name) {
      const slug = String(raw.id || raw.name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      return {
        ...raw,
        format: 'layercut-plugin',
        manifestVersion: raw.manifestVersion || 1,
        id: raw.id || ('layfx.' + (slug || 'custom')),
        version: raw.version || '1.0.0',
        entryType: raw.entryType || 'effect',
        permissions: Array.isArray(raw.permissions) ? raw.permissions : ['preset.read']
      };
    }
    return raw;
  }

  function validatePluginPackage(pkg) {
    if (!pkg || typeof pkg !== 'object') return { ok: false, error: 'Plugin file must be a valid JSON manifest.' };
    if (pkg.format !== 'layercut-plugin') return { ok: false, error: 'Unsupported package format (expected .layfx / layercut-plugin JSON).' };
    if (pkg.manifestVersion !== 1) return { ok: false, error: `Unsupported manifest version (${pkg.manifestVersion ?? 'missing'}).` };
    if (!pkg.id || !pkg.name || !pkg.version) return { ok: false, error: 'Plugin manifest is missing required id, name, or version.' };
    if (pkg.minAppVersion && semverCmp(APP_VERSION, pkg.minAppVersion) < 0) {
      return { ok: false, error: `Requires LayerCut ${pkg.minAppVersion} or newer (installed: ${APP_VERSION}).` };
    }
    const perms = Array.isArray(pkg.permissions) ? pkg.permissions : [];
    const unknown = perms.filter((p) => !ALLOWED_PERMS.has(p));
    if (unknown.length) {
      return { ok: false, error: `Untrusted permission requested: ${unknown.join(', ')}.` };
    }
    if (pkg.script || pkg.code || pkg.eval) {
      return { ok: false, error: 'Blocked: arbitrary executable script strings are not permitted in LayerCut plugin packages.' };
    }
    return { ok: true, perms };
  }

  function pluginDependenciesInProjects(pluginId, projects) {
    const hits = [];
    (projects || []).forEach((P) => {
      const used = (P.plugins || []).includes(pluginId) ||
        (P.layers || []).some((L) => (L.pluginIds || []).includes(pluginId) || (L.fx || []).some((fx) => fx.pluginId === pluginId));
      if (used) hits.push(P.name || 'Untitled');
    });
    return hits;
  }

  /* ============ Font Binary Signature Check ============ */
  async function validateFontFile(file) {
    if (!file || !file.name) return { ok: false, error: 'No font file selected.' };
    if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) {
      return { ok: false, error: 'Please select a .TTF or .OTF font file.' };
    }
    try {
      const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      const sig = String.fromCharCode(head[0] || 0, head[1] || 0, head[2] || 0, head[3] || 0);
      const isTtf = head[0] === 0 && head[1] === 1 && head[2] === 0 && head[3] === 0;
      const isOtf = sig === 'OTTO';
      const isTrue = sig === 'true';
      const isWoff = sig === 'wOFF' || sig === 'wOF2';
      if (!isTtf && !isOtf && !isTrue && !isWoff) {
        return { ok: false, error: 'Invalid font header — file may be corrupted.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not read font file.' };
    }
  }

  /* ============ Complete Project Package Export & Import ============ */
  function blobToDataUrl(blob) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result || ''));
      fr.onerror = () => rej(new Error('read failed'));
      fr.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl || '').split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/data:([^;]+);base64/i);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const bin = atob(parts[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  async function buildPortableProjectPackage(P, helpers) {
    const copy = JSON.parse(JSON.stringify(P));
    const mediaMap = {};
    const mediaIds = [...new Set((copy.layers || []).map((l) => l.mediaId).filter(Boolean))];
    for (const id of mediaIds) {
      try {
        const rec = await helpers.idbGet(id);
        if (rec && rec.blob && rec.blob.size <= 12 * 1024 * 1024) {
          mediaMap[id] = {
            meta: rec.meta || { kind: 'image', name: 'Media' },
            dataUrl: await blobToDataUrl(rec.blob)
          };
        }
      } catch {}
    }
    const fontNames = new Set((copy.layers || []).filter((l) => l.type === 'text' && l.text && l.text.font).map((l) => l.text.font));
    const bundledFonts = (helpers.loadCustomFontsMeta() || []).filter((f) => fontNames.has(f.name));
    return {
      format: 'layercut-package',
      v: 2,
      appVersion: APP_VERSION,
      exportedAt: Date.now(),
      proj: copy,
      media: mediaMap,
      fonts: bundledFonts,
      plugins: (copy.plugins || [])
    };
  }

  function analyzeImportedProject(rawObj, helpers) {
    const warnings = [];
    if (!rawObj || typeof rawObj !== 'object') throw new Error('Invalid file structure.');
    if (rawObj.format !== 'layercut' && rawObj.format !== 'layercut-package') {
      throw new Error('This is not a LayerCut project file or package.');
    }
    if (!rawObj.proj || !Array.isArray(rawObj.proj.layers)) {
      throw new Error('Project data is missing timeline layers.');
    }
    const supportedTypes = new Set(['text', 'image', 'video', 'shape', 'solid', 'adjust', 'adj', 'group', 'null', 'audio']);
    const fxSet = new Set(((window.LC_FX && window.LC_FX.EFFECTS) || []).map((f) => f.id));
    const animSet = new Set(((window.LC_FX && window.LC_FX.TEXT_ANIMS) || []).map((a) => a.id));
    const shapeSet = new Set(Object.keys(window.SHAPES || {}));
    const installedFonts = new Set([
      ...(helpers.builtinFonts || []),
      ...(helpers.loadCustomFontsMeta() || []).map((f) => f.name),
      ...((rawObj.fonts || []).map((f) => f.name))
    ]);
    const installedPlugins = new Map(loadPlugins().map((p) => [p.id, p]));
    const embeddedMedia = rawObj.media || {};

    const missingMedia = [];
    const unsupportedEffects = [];
    const unsupportedAnims = [];
    const missingFonts = [];
    const missingPlugins = [];

    rawObj.proj.layers.forEach((L) => {
      if (!supportedTypes.has(L.type)) {
        warnings.push(`Unsupported layer type "${L.type}" on "${L.name || L.id}" (kept intact in project data).`);
      }
      if (L.mediaId && !embeddedMedia[L.mediaId] && !L.assetId && !L.resId) {
        missingMedia.push(L.name || L.mediaId);
      }
      if (L.type === 'shape' && L.shape && L.shape.kind && shapeSet.size && !shapeSet.has(L.shape.kind)) {
        warnings.push(`Shape "${L.shape.kind}" is not built-in (fallback rectangle preview).`);
      }
      if (L.type === 'text' && L.text && L.text.font && !installedFonts.has(L.text.font)) {
        if (!missingFonts.includes(L.text.font)) missingFonts.push(L.text.font);
      }
      (L.fx || []).forEach((fx) => {
        if (fx.type && fxSet.size && !fxSet.has(fx.type)) {
          if (!unsupportedEffects.includes(fx.type)) unsupportedEffects.push(fx.type);
        }
        if (fx.pluginId) {
          const pl = installedPlugins.get(fx.pluginId);
          if (!pl || pl.enabled === false) {
            if (!missingPlugins.includes(fx.pluginId)) missingPlugins.push(fx.pluginId);
          }
        }
      });
      (L.anims || []).forEach((an) => {
        if (an && an.type && animSet.size && !animSet.has(an.type)) {
          if (!unsupportedAnims.includes(an.type)) unsupportedAnims.push(an.type);
        }
      });
    });

    if (missingMedia.length) warnings.push(`Missing referenced media (${missingMedia.length}): ${missingMedia.slice(0, 4).join(', ')}${missingMedia.length > 4 ? '…' : ''}`);
    if (unsupportedEffects.length) warnings.push(`Unsupported effects kept safely: ${unsupportedEffects.join(', ')}`);
    if (unsupportedAnims.length) warnings.push(`Unsupported animations kept safely: ${unsupportedAnims.join(', ')}`);
    if (missingFonts.length) warnings.push(`Missing fonts: ${missingFonts.join(', ')}`);
    if (missingPlugins.length) warnings.push(`Required plugins disabled or missing: ${missingPlugins.join(', ')}`);

    return {
      proj: rawObj.proj,
      media: embeddedMedia,
      fonts: Array.isArray(rawObj.fonts) ? rawObj.fonts : [],
      missingMedia,
      missingFonts,
      warnings
    };
  }

  /* ============ Unified Settings & Plugin Manager UI ============ */
  function openSettingsScreen(opts = {}) {
    const host = document.getElementById('appSettings');
    if (!host) return;
    host.hidden = false;

    const ic = opts.ic || (() => '');
    const esc = opts.esc || ((v) => String(v));
    const h = opts.h || ((t, c, html) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (html != null) e.innerHTML = html;
      return e;
    });
    const toast = opts.toast || (() => {});

    let page = opts.startPage || 'main'; // main | theme | color | fontsize | fontstyle | customfonts | plugins | notifications | about
    let pluginTab = 'installed'; // installed | discover
    let fontPreviewSample = 'LayerCut Motion · 1234';

    const backFromSub = () => {
      if (page === 'main' || (opts.lockToPage && page === opts.lockToPage)) {
        host.hidden = true;
        if (opts.onClose) opts.onClose();
      } else {
        page = 'main';
        render();
      }
    };

    host.__back = backFromSub;

    function render() {
      const st = loadSettings();
      const plugins = loadPlugins();
      const customFonts = opts.loadCustomFontsMeta ? opts.loadCustomFontsMeta() : [];
      const titles = {
        main: 'Settings',
        theme: 'Theme',
        color: 'System Color',
        fontsize: 'Font Size',
        fontstyle: 'Font Style',
        customfonts: 'Custom Fonts',
        plugins: 'Plugin Manager',
        notifications: 'Notifications',
        about: 'About LayerCut'
      };

      host.innerHTML = `<div class="page">
        <div class="ph" style="height:64px;flex-direction:row;justify-content:flex-start;padding-left:56px;gap:10px">
          <button class="ib" id="stBack" aria-label="Back">${ic('back')}</button>
          <div style="display:flex;flex-direction:column;min-width:0;flex:1">
            <b style="color:var(--fg);font-size:18px">${esc(titles[page] || 'Settings')}</b>
            <small style="margin-top:0">${page === 'main' ? `LayerCut Pro v${APP_VERSION}` : 'Settings'}</small>
          </div>
        </div>
        <div class="pb st-pb" id="stBody"></div>
      </div>`;

      host.querySelector('#stBack').onclick = backFromSub;
      const body = host.querySelector('#stBody');

      if (page === 'main') {
        const themeLabel = st.theme === 'system' ? 'System default' : (st.theme === 'light' ? 'Light' : 'Dark');
        const colPreset = SYSTEM_COLORS.find((c) => c.hex.toUpperCase() === String(st.systemColor).toUpperCase());
        const sizeObj = FONT_SIZES.find((z) => z.id === st.fontSize) || FONT_SIZES[1];
        const styleObj = FONT_STYLES.find((f) => f.id === st.fontStyle) || FONT_STYLES[0];

        const mkSec = (title) => {
          body.append(h('div', 'st-sec-title', esc(title)));
          const grp = h('div', 'st-card');
          body.append(grp);
          return grp;
        };
        const mkItem = (grp, iconName, label, valueText, fn, badgeColor) => {
          const row = h('button', 'st-item');
          row.type = 'button';
          row.innerHTML = `<span class="st-ico">${ic(iconName)}</span>
            <div class="st-meta"><b>${esc(label)}</b>${valueText ? `<small>${badgeColor ? `<i class="st-cdot" style="background:${esc(badgeColor)}"></i>` : ''}${esc(valueText)}</small>` : ''}</div>
            <span class="st-chev">${ic('chev')}</span>`;
          row.onclick = fn;
          grp.append(row);
        };

        const gApp = mkSec('APPEARANCE');
        mkItem(gApp, 'opacity', 'Theme', themeLabel, () => { page = 'theme'; render(); });
        mkItem(gApp, 'solid', 'System Color', colPreset ? colPreset.name : String(st.systemColor).toUpperCase(), () => { page = 'color'; render(); }, st.systemColor);
        mkItem(gApp, 'scale', 'Font Size', sizeObj.name, () => { page = 'fontsize'; render(); });
        mkItem(gApp, 'text', 'Font Style', styleObj.name, () => { page = 'fontstyle'; render(); });
        mkItem(gApp, 'edit', 'Custom Fonts', `${customFonts.length} installed`, () => { page = 'customfonts'; render(); });

        const gPlug = mkSec('PLUGINS & EXTENSIONS');
        mkItem(gPlug, 'fx', 'Plugin Manager', `${plugins.length} installed`, () => { page = 'plugins'; render(); });

        const gInfo = mkSec('APPLICATION');
        mkItem(gInfo, 'bookmark', 'Notifications', st.notifications.exports ? 'On' : 'Muted', () => { page = 'notifications'; render(); });
        mkItem(gInfo, 'help', 'About LayerCut', `Version ${APP_VERSION}`, () => { page = 'about'; render(); });
        return;
      }

      if (page === 'theme') {
        const optsList = [
          ['dark', 'Dark', 'High-contrast low-glare editing studio'],
          ['light', 'Light', 'Crisp daylight workspace palette'],
          ['system', 'System default', 'Matches your device appearance setting']
        ];
        const card = h('div', 'st-card');
        optsList.forEach(([id, title, sub]) => {
          const b = h('button', 'st-opt' + (st.theme === id ? ' on' : ''));
          b.type = 'button';
          b.innerHTML = `<div class="st-meta"><b>${esc(title)}</b><small>${esc(sub)}</small></div><span class="st-radio">${st.theme === id ? ic('checkall') : ''}</span>`;
          b.onclick = () => {
            const next = { ...loadSettings(), theme: id };
            saveSettings(next);
            applySettings(next);
            render();
          };
          card.append(b);
        });
        body.append(card);
        return;
      }

      if (page === 'color') {
        body.append(h('div', 'mini-note', 'System Color updates navigation highlights, active controls, sliders, selection outlines, and playback indicators without altering your project artwork.'));
        const grid = h('div', 'st-col-grid');
        SYSTEM_COLORS.forEach((c) => {
          const on = String(st.systemColor).toUpperCase() === c.hex.toUpperCase();
          const btn = h('button', 'st-col-card' + (on ? ' on' : ''));
          btn.type = 'button';
          btn.innerHTML = `<span class="st-col-dot" style="background:${c.hex}"></span><b>${esc(c.name)}</b><small>${c.hex}</small>`;
          btn.onclick = () => {
            const next = { ...loadSettings(), systemColor: c.hex };
            saveSettings(next);
            applySettings(next);
            render();
          };
          grid.append(btn);
        });
        const isCustom = !SYSTEM_COLORS.some((c) => c.hex.toUpperCase() === String(st.systemColor).toUpperCase());
        const cBtn = h('button', 'st-col-card' + (isCustom ? ' on' : ''));
        cBtn.type = 'button';
        cBtn.innerHTML = `<span class="st-col-dot custom">${ic('plus')}</span><b>Custom</b><small>${isCustom ? esc(String(st.systemColor).toUpperCase()) : 'Pick color'}</small>`;
        cBtn.onclick = () => {
          if (opts.openColorPicker) {
            opts.openColorPicker(
              () => loadSettings().systemColor,
              (hex) => {
                const next = { ...loadSettings(), systemColor: hex };
                saveSettings(next);
                applySettings(next);
              },
              {
                onDone: () => render(),
                onCancel: () => render()
              }
            );
          }
        };
        grid.append(cBtn);
        body.append(grid);
        return;
      }

      if (page === 'fontsize') {
        const card = h('div', 'st-card');
        FONT_SIZES.forEach((z) => {
          const on = st.fontSize === z.id;
          const b = h('button', 'st-opt' + (on ? ' on' : ''));
          b.type = 'button';
          b.innerHTML = `<div class="st-meta"><b style="font-size:${Math.round(14 * z.scale)}px">${esc(z.name)}</b><small>${esc(z.desc)}</small></div><span class="st-radio">${on ? ic('checkall') : ''}</span>`;
          b.onclick = () => {
            const next = { ...loadSettings(), fontSize: z.id };
            saveSettings(next);
            applySettings(next);
            render();
          };
          card.append(b);
        });
        body.append(card);
        body.append(h('div', 'mini-note', 'Interface text scale never alters existing text layers inside your video projects.'));
        return;
      }

      if (page === 'fontstyle') {
        const card = h('div', 'st-card');
        FONT_STYLES.forEach((f) => {
          const on = st.fontStyle === f.id;
          const b = h('button', 'st-opt' + (on ? ' on' : ''));
          b.type = 'button';
          b.innerHTML = `<div class="st-meta" style="font-family:${esc(f.css)}"><b>${esc(f.name)}</b><small>${esc(f.sample)}</small></div><span class="st-radio">${on ? ic('checkall') : ''}</span>`;
          b.onclick = () => {
            const next = { ...loadSettings(), fontStyle: f.id };
            saveSettings(next);
            applySettings(next);
            render();
          };
          card.append(b);
        });
        body.append(card);
        return;
      }

      if (page === 'customfonts') {
        const prevCard = h('div', 'st-font-prev');
        prevCard.innerHTML = `<label style="font:600 11px var(--f-mono);color:var(--mut)">FONT PREVIEW</label>
          <input type="text" class="fx-search" id="cfSampleIn" value="${esc(fontPreviewSample)}" aria-label="Font preview sample" style="margin:6px 0 0">`;
        body.append(prevCard);
        prevCard.querySelector('#cfSampleIn').oninput = (e) => {
          fontPreviewSample = e.target.value;
          body.querySelectorAll('.cf-sample-out').forEach((n) => { n.textContent = fontPreviewSample || 'LayerCut Motion'; });
        };

        const impBtn = h('button', 'btn pri', `${ic('plus')} Import Font`);
        impBtn.type = 'button';
        impBtn.style.width = '100%';
        impBtn.style.marginTop = '10px';
        impBtn.onclick = () => {
          const fi = document.getElementById('fontIn');
          if (!fi) return;
          fi.onchange = async (e) => {
            const file = e.target.files[0];
            e.target.value = '';
            if (!file) return;
            const check = await validateFontFile(file);
            if (!check.ok) { toast(check.error); return; }
            if (opts.importFontFile) {
              const added = await opts.importFontFile(file);
              if (added) render();
            }
          };
          fi.click();
        };
        body.append(impBtn);

        body.append(h('div', 'st-sec-title', `INSTALLED FONTS (${customFonts.length})`));
        if (!customFonts.length) {
          body.append(h('div', 'msg', 'No custom fonts installed.'));
        } else {
          const list = h('div', 'st-card');
          customFonts.forEach((f) => {
            const isDef = st.defaultTextFont === f.name;
            const row = h('div', 'cf-row');
            row.innerHTML = `<div class="st-meta">
                <b>${esc(f.name)} ${isDef ? '<span class="cf-def">DEFAULT</span>' : ''}</b>
                <div class="cf-sample-out" style="font-family:'${esc(f.name)}',sans-serif">${esc(fontPreviewSample || f.name)}</div>
              </div>
              <div class="cf-acts">
                <button type="button" class="chip" data-def>${isDef ? 'Default' : 'Set Default'}</button>
                <button type="button" class="ib" data-rm aria-label="Remove font">${ic('trash')}</button>
              </div>`;
            row.querySelector('[data-def]').onclick = () => {
              const next = { ...loadSettings(), defaultTextFont: isDef ? '' : f.name };
              saveSettings(next);
              render();
            };
            row.querySelector('[data-rm]').onclick = () => {
              if (opts.removeCustomFont) opts.removeCustomFont(f.name);
              const next = loadSettings();
              if (next.defaultTextFont === f.name) {
                next.defaultTextFont = '';
                saveSettings(next);
              }
              render();
            };
            list.append(row);
          });
          body.append(list);
        }
        return;
      }

      if (page === 'plugins') {
        const tabs = h('div', 'cp-tabs', `
          <button type="button" class="${pluginTab === 'installed' ? 'on' : ''}" data-ptab="installed">Installed (${plugins.length})</button>
          <button type="button" class="${pluginTab === 'discover' ? 'on' : ''}" data-ptab="discover">Discover</button>`);
        tabs.querySelectorAll('button').forEach((b) => {
          b.onclick = () => { pluginTab = b.dataset.ptab; render(); };
        });
        body.append(tabs);

        const impBtn = h('button', 'btn', `${ic('folder')} Import Plugin Package (.layfx / .json)`);
        impBtn.type = 'button';
        impBtn.style.width = '100%';
        impBtn.style.marginBottom = '10px';
        impBtn.onclick = () => {
          const inp = document.createElement('input');
          inp.type = 'file';
          inp.accept = '.layfx,.lcplugin,.json,application/json';
          inp.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
              const rawPkg = JSON.parse(await file.text());
              const pkg = normalizePluginPackage(rawPkg, file.name);
              const v = validatePluginPackage(pkg);
              if (!v.ok) { toast(v.error); return; }
              confirmInstallPlugin(pkg, () => render());
            } catch {
              toast('Invalid plugin file — must be valid JSON.');
            }
          };
          inp.click();
        };
        body.append(impBtn);

        if (pluginTab === 'installed') {
          if (!plugins.length) {
            body.append(h('div', 'msg', 'No plugins installed.<br>Import a .layfx / .json plugin or install from Discover. Installed plugins appear in Effects under Plugins.'));
          } else {
            const list = h('div', 'st-card');
            plugins.forEach((p) => {
              const deps = pluginDependenciesInProjects(p.id, opts.getProjects ? opts.getProjects() : []);
              const row = h('div', 'cf-row');
              row.innerHTML = `<div class="st-meta">
                  <b>${esc(p.name)} <small style="font-weight:500;color:var(--mut)">v${esc(p.version)}</small></b>
                  <small>${esc(p.desc || p.entryType)} · Perms: ${esc((p.permissions || []).join(', ') || 'none')}${deps.length ? ` · Used in ${deps.length} project(s)` : ''}</small>
                </div>
                <div class="cf-acts">
                  <button type="button" class="chip ${p.enabled !== false ? 'on' : ''}" data-tog>${p.enabled !== false ? 'Enabled' : 'Disabled'}</button>
                  <button type="button" class="ib" data-del aria-label="Uninstall">${ic('trash')}</button>
                </div>`;
              row.querySelector('[data-tog]').onclick = () => {
                const all = loadPlugins();
                const cur = all.find((x) => x.id === p.id);
                if (cur) cur.enabled = cur.enabled === false;
                savePlugins(all);
                if (cur && cur.enabled === false && deps.length) {
                  toast(`Warning: ${deps[0]} references this plugin`);
                }
                render();
              };
              row.querySelector('[data-del]').onclick = () => {
                const msg = deps.length
                  ? `Project "${deps[0]}" depends on "${p.name}". Project data will be preserved cleanly. Uninstall anyway?`
                  : `Uninstall "${p.name}"?`;
                confirmActionDialog('Uninstall Plugin', msg, 'Uninstall', () => {
                  savePlugins(loadPlugins().filter((x) => x.id !== p.id));
                  render();
                });
              };
              list.append(row);
            });
            body.append(list);
          }
        } else {
          const list = h('div', 'st-card');
          DISCOVER_PLUGINS.forEach((p) => {
            const installed = plugins.find((x) => x.id === p.id);
            const hasUpdate = installed && semverCmp(p.version, installed.version) > 0;
            const row = h('div', 'cf-row');
            row.innerHTML = `<div class="st-meta">
                <b>${esc(p.name)} <small style="font-weight:500;color:var(--mut)">v${esc(p.version)}</small></b>
                <small>${esc(p.desc)} · By ${esc(p.author)}</small>
              </div>
              <div class="cf-acts">
                <button type="button" class="chip ${installed && !hasUpdate ? 'on' : ''}" data-inst>${hasUpdate ? 'Update' : (installed ? 'Installed' : 'Install')}</button>
              </div>`;
            row.querySelector('[data-inst]').onclick = () => {
              if (installed && !hasUpdate) return;
              confirmInstallPlugin(p, () => render());
            };
            list.append(row);
          });
          body.append(list);
        }
        return;
      }

      if (page === 'notifications') {
        const items = [
          ['exports', 'Export Alerts', 'Alert on failed saves or export errors'],
          ['downloads', 'Resource Downloads', 'Show status updates for offline packs'],
          ['plugins', 'Plugin Safeguards', 'Warn when projects depend on disabled plugins']
        ];
        const card = h('div', 'st-card');
        items.forEach(([k, lbl, sub]) => {
          const on = !!st.notifications[k];
          const b = h('button', 'st-opt' + (on ? ' on' : ''));
          b.type = 'button';
          b.innerHTML = `<div class="st-meta"><b>${esc(lbl)}</b><small>${esc(sub)}</small></div><span class="st-radio">${on ? ic('checkall') : ''}</span>`;
          b.onclick = () => {
            const next = loadSettings();
            next.notifications[k] = !next.notifications[k];
            saveSettings(next);
            render();
          };
          card.append(b);
        });
        body.append(card);
        return;
      }

      if (page === 'about') {
        const card = h('div', 'st-card');
        card.innerHTML = `<div class="st-item" style="cursor:default"><div class="st-meta"><b>LayerCut Pro</b><small>Mobile Motion Graphics & Video Compositor</small></div></div>
          <div class="st-item" style="cursor:default"><div class="st-meta"><b>Version</b><small>${APP_VERSION} (Build 2026.12)</small></div></div>
          <div class="st-item" style="cursor:default"><div class="st-meta"><b>Supported Packages</b><small>.lcproj · .lcpack · .lcplugin · .ttf · .otf</small></div></div>`;
        body.append(card);
      }
    }

    function confirmActionDialog(title, msg, actionLabel, onConfirm) {
      if (!opts.openDialog || !opts.closeDialog) { onConfirm(); return; }
      const d = h('div', 'dlg', `<h2>${esc(title)}</h2><p style="font-size:13px;color:var(--mut);line-height:1.45;margin:4px 0 16px">${esc(msg)}</p><div class="acts"><button type="button" class="btn" id="stDlgCancel">Cancel</button><button type="button" class="btn pri" id="stDlgOk">${esc(actionLabel)}</button></div>`);
      opts.openDialog(d);
      d.querySelector('#stDlgCancel').onclick = opts.closeDialog;
      d.querySelector('#stDlgOk').onclick = () => { opts.closeDialog(); onConfirm(); };
    }

    function confirmInstallPlugin(pkg, done) {
      const permsTxt = (pkg.permissions || []).length ? pkg.permissions.join(', ') : 'None (Preset metadata only)';
      confirmActionDialog(
        `Install ${pkg.name}`,
        `Version ${pkg.version} · Min App ${pkg.minAppVersion || '1.0.0'}\nPermissions: ${permsTxt}\nOnly install plugins you trust.`,
        'Install',
        () => {
          const all = loadPlugins().filter((x) => x.id !== pkg.id);
          all.unshift({ ...pkg, enabled: true, installedAt: Date.now() });
          savePlugins(all);
          done();
        }
      );
    }

    render();
  }

  applySettings(loadSettings());
  syncPluginEffects();

  window.LC_SETTINGS = {
    APP_VERSION,
    SYSTEM_COLORS,
    FONT_STYLES,
    FONT_SIZES,
    load: loadSettings,
    save: saveSettings,
    apply: applySettings,
    open: openSettingsScreen
  };

  window.LC_PLUGINS = {
    load: loadPlugins,
    save: savePlugins,
    validate: validatePluginPackage,
    syncEffects: syncPluginEffects,
    count: () => loadPlugins().length
  };

  window.LC_PROJ_IO = {
    buildPortableProjectPackage,
    analyzeImportedProject,
    dataUrlToBlob
  };
})();
