/* LayerCut Pro Roto Brush: AI Subject Isolation & Frame-by-Frame Tracking */
(() => {
  'use strict';

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const BINS = 6; // 6x6x6 = 216 quantized RGB bins
  const TOTAL_BINS = BINS * BINS * BINS;

  function rgbBin(r, g, b) {
    const ri = (r * BINS) >> 8;
    const gi = (g * BINS) >> 8;
    const bi = (b * BINS) >> 8;
    return ri * BINS * BINS + gi * BINS + bi;
  }

  function computeEdgeMap(d, w, h) {
    const edge = new Float32Array(w * h);
    const luma = new Float32Array(w * h);
    for (let i = 0, p = 0; i < w * h; i++, p += 4) {
      luma[i] = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
    }
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x;
        const gx = luma[idx + 1] - luma[idx - 1];
        const gy = luma[idx + w] - luma[idx - w];
        edge[idx] = Math.min(1, Math.hypot(gx, gy) / 90);
      }
    }
    return { edge, luma };
  }

  function maskToCanvas(alpha, w, h, featherPx = 2) {
    const raw = document.createElement('canvas');
    raw.width = w;
    raw.height = h;
    const rx = raw.getContext('2d');
    rx.imageSmoothingEnabled = true;
    rx.imageSmoothingQuality = 'high';
    const img = rx.createImageData(w, h);
    const pd = img.data;
    for (let i = 0, p = 0; i < w * h; i++, p += 4) {
      const a = alpha[i];
      pd[p] = 255;
      pd[p + 1] = 255;
      pd[p + 2] = 255;
      pd[p + 3] = a;
    }
    rx.putImageData(img, 0, 0);
    // Light anti-aliasing pass always eliminates stair-stepped mask pixels
    const effFeather = Math.max(0.75, featherPx);
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ox = out.getContext('2d');
    ox.imageSmoothingEnabled = true;
    ox.imageSmoothingQuality = 'high';
    ox.filter = `blur(${Math.min(10, effFeather).toFixed(2)}px)`;
    ox.drawImage(raw, 0, 0);
    ox.filter = 'none';
    return out;
  }

  function computeBBox(alpha, w, h, thresh = 128) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1, count = 0, sx = 0, sy = 0;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        if (alpha[row + x] >= thresh) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          sx += x;
          sy += y;
          count++;
        }
      }
    }
    if (!count) return { x0: 0, y0: 0, x1: w - 1, y1: h - 1, cx: w * 0.5, cy: h * 0.5, area: 0 };
    return { x0, y0, x1, y1, cx: sx / count, cy: sy / count, area: count };
  }

  function removeTinyIslands(prob, w, h, fgMask) {
    const n = w * h;
    const vis = new Uint8Array(n);
    const q = new Int32Array(n);
    const out = new Float32Array(prob);
    let anyFgSeed = false;
    if (fgMask) {
      for (let i = 0; i < n; i++) {
        if (fgMask[i]) { anyFgSeed = true; break; }
      }
    }
    const comps = [];
    for (let i = 0; i < n; i++) {
      if (vis[i] || prob[i] < 0.5) continue;
      let head = 0, tail = 0, hitsSeed = false;
      q[tail++] = i;
      vis[i] = 1;
      const members = [];
      while (head < tail) {
        const cur = q[head++];
        members.push(cur);
        if (fgMask && fgMask[cur]) hitsSeed = true;
        const cx = cur % w, cy = (cur / w) | 0;
        if (cx > 0 && !vis[cur - 1] && prob[cur - 1] >= 0.5) { vis[cur - 1] = 1; q[tail++] = cur - 1; }
        if (cx + 1 < w && !vis[cur + 1] && prob[cur + 1] >= 0.5) { vis[cur + 1] = 1; q[tail++] = cur + 1; }
        if (cy > 0 && !vis[cur - w] && prob[cur - w] >= 0.5) { vis[cur - w] = 1; q[tail++] = cur - w; }
        if (cy + 1 < h && !vis[cur + w] && prob[cur + w] >= 0.5) { vis[cur + w] = 1; q[tail++] = cur + w; }
      }
      comps.push({ members, hitsSeed, size: members.length });
    }
    if (!comps.length) return out;
    let bestSize = 0;
    comps.forEach((c) => { if (c.size > bestSize) bestSize = c.size; });
    const minKeep = Math.max(12, Math.floor(bestSize * 0.08));
    for (const c of comps) {
      const keep = anyFgSeed ? (c.hitsSeed || c.size >= bestSize * 0.45) : (c.size >= minKeep);
      if (!keep) {
        for (let k = 0; k < c.members.length; k++) out[c.members[k]] = 0;
      }
    }
    return out;
  }

  function solveRotoMask(imgData, w, h, fgMask, bgMask, featherPx = 2) {
    const n = w * h;
    const d = imgData.data;
    const { edge } = computeEdgeMap(d, w, h);

    const fgHist = new Float32Array(TOTAL_BINS);
    const bgHist = new Float32Array(TOTAL_BINS);
    let fgTotal = 0, bgTotal = 0;
    let fgCx = 0, fgCy = 0;

    // Seed histograms from explicit strokes; fallback border if bgMask empty
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x, p = i * 4;
        const bin = rgbBin(d[p], d[p + 1], d[p + 2]);
        if (fgMask && fgMask[i]) {
          fgHist[bin] += 1;
          fgTotal++;
          fgCx += x;
          fgCy += y;
        } else if (bgMask && bgMask[i]) {
          bgHist[bin] += 1;
          bgTotal++;
        }
      }
    }
    if (bgTotal < 12) {
      const margin = Math.max(2, Math.floor(Math.min(w, h) * 0.05));
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (x < margin || x >= w - margin || y < margin || y >= h - margin) {
            const i = y * w + x, p = i * 4;
            if (!fgMask || !fgMask[i]) {
              bgHist[rgbBin(d[p], d[p + 1], d[p + 2])] += 1;
              bgTotal++;
            }
          }
        }
      }
    }
    if (fgTotal > 0) { fgCx /= fgTotal; fgCy /= fgTotal; }
    else { fgCx = w * 0.5; fgCy = h * 0.5; }

    // Smooth histogram with 3x3x3 neighborhood spread to handle unseen shades gracefully
    const smoothHist = (src, total) => {
      const dst = new Float32Array(TOTAL_BINS);
      const norm = Math.max(1, total);
      for (let r = 0; r < BINS; r++) {
        for (let g = 0; g < BINS; g++) {
          for (let b = 0; b < BINS; b++) {
            const idx = r * BINS * BINS + g * BINS + b;
            let acc = src[idx] * 0.6;
            let nb = 0, wSum = 0.6;
            for (let dr = -1; dr <= 1; dr++) {
              const nr = r + dr; if (nr < 0 || nr >= BINS) continue;
              for (let dg = -1; dg <= 1; dg++) {
                const ng = g + dg; if (ng < 0 || ng >= BINS) continue;
                for (let db = -1; db <= 1; db++) {
                  const nbv = b + db; if (nbv < 0 || nbv >= BINS || (!dr && !dg && !db)) continue;
                  const nidx = nr * BINS * BINS + ng * BINS + nbv;
                  acc += src[nidx] * 0.08;
                  wSum += 0.08;
                  nb++;
                }
              }
            }
            dst[idx] = (acc / Math.max(1, wSum) + 0.04) / (norm + 2.0);
          }
        }
      }
      return dst;
    };

    let pFgHist = smoothHist(fgHist, fgTotal);
    let pBgHist = smoothHist(bgHist, bgTotal);
    let prob = new Float32Array(n);
    const maxDist = Math.hypot(w * 0.5, h * 0.5) || 1;

    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x, p = i * 4;
        if (fgMask && fgMask[i]) { prob[i] = 1; continue; }
        if (bgMask && bgMask[i]) { prob[i] = 0; continue; }
        const bin = rgbBin(d[p], d[p + 1], d[p + 2]);
        const lf = pFgHist[bin];
        const lb = pBgHist[bin];
        const colorProb = lf / (lf + lb);
        const distNorm = Math.hypot(x - fgCx, y - fgCy) / maxDist;
        const spatialBias = clamp(0.65 - distNorm * 0.45, 0.25, 0.72);
        prob[i] = clamp(colorProb * 0.8 + spatialBias * 0.2, 0.01, 0.99);
      }
    }

    // 4 edge-aware relaxation + GrabCut-like EM refinement iterations
    let nextProb = new Float32Array(n);
    for (let iter = 0; iter < 4; iter++) {
      if (iter === 2) {
        // Re-estimate color models from high-confidence foreground & background pixels
        fgHist.fill(0); bgHist.fill(0); fgTotal = 0; bgTotal = 0;
        for (let i = 0, p = 0; i < n; i++, p += 4) {
          const bin = rgbBin(d[p], d[p + 1], d[p + 2]);
          if (prob[i] > 0.68 || (fgMask && fgMask[i])) {
            fgHist[bin] += prob[i]; fgTotal += prob[i];
          } else if (prob[i] < 0.32 || (bgMask && bgMask[i])) {
            bgHist[bin] += (1 - prob[i]); bgTotal += (1 - prob[i]);
          }
        }
        pFgHist = smoothHist(fgHist, fgTotal);
        pBgHist = smoothHist(bgHist, bgTotal);
      }

      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const i = row + x;
          if (fgMask && fgMask[i]) { nextProb[i] = 1; continue; }
          if (bgMask && bgMask[i]) { nextProb[i] = 0; continue; }
          const p = i * 4;
          const bin = rgbBin(d[p], d[p + 1], d[p + 2]);
          const dataTerm = pFgHist[bin] / (pFgHist[bin] + pBgHist[bin]);

          // Edge-weighted 4-neighbor affinity
          let sumW = 0, sumP = 0;
          const nbs = [];
          if (x > 0) nbs.push(i - 1);
          if (x + 1 < w) nbs.push(i + 1);
          if (y > 0) nbs.push(i - w);
          if (y + 1 < h) nbs.push(i + w);
          const r0 = d[p], g0 = d[p + 1], b0 = d[p + 2];
          for (let k = 0; k < nbs.length; k++) {
            const ni = nbs[k], np = ni * 4;
            const cdiff = Math.abs(r0 - d[np]) + Math.abs(g0 - d[np + 1]) + Math.abs(b0 - d[np + 2]);
            const aff = Math.exp(-cdiff / 42) * (1 - 0.5 * edge[i]);
            sumW += aff;
            sumP += aff * prob[ni];
          }
          const smoothTerm = sumW > 0.01 ? sumP / sumW : prob[i];
          const blended = smoothTerm * 0.68 + dataTerm * 0.32;
          // Sharpen slightly around 0.5 midpoint
          nextProb[i] = clamp((blended - 0.5) * 1.25 + 0.5, 0, 1);
        }
      }
      const tmp = prob; prob = nextProb; nextProb = tmp;
    }

    const cleaned = removeTinyIslands(prob, w, h, fgMask);
    const alpha = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      if (fgMask && fgMask[i]) { alpha[i] = 255; continue; }
      if (bgMask && bgMask[i]) { alpha[i] = 0; continue; }
      // Smooth anti-aliased S-curve alpha matte for organic character edges
      const v = clamp((cleaned[i] - 0.36) / 0.28, 0, 1);
      alpha[i] = Math.round(v * v * (3 - 2 * v) * 255);
    }

    const maskCanvas = maskToCanvas(alpha, w, h, featherPx);
    const bbox = computeBBox(alpha, w, h, 128);
    let dataUrl = '';
    try { dataUrl = maskCanvas.toDataURL('image/png'); } catch {}
    return { maskCanvas, alpha, bbox, dataUrl };
  }

  function autoSelectSubject(imgData, w, h, userFg, userBg, featherPx = 2) {
    const n = w * h;
    const d = imgData.data;
    const { edge } = computeEdgeMap(d, w, h);
    const fgMask = userFg ? new Uint8Array(userFg) : new Uint8Array(n);
    const bgMask = userBg ? new Uint8Array(userBg) : new Uint8Array(n);

    // Estimate border RGB histogram & mean color
    const borderHist = new Float32Array(TOTAL_BINS);
    let bCnt = 0;
    const mx = Math.max(3, Math.floor(w * 0.08));
    const my = Math.max(3, Math.floor(h * 0.08));
    const myBot = Math.max(2, Math.floor(h * 0.04));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const isBorder = x < mx || x >= w - mx || y < my || y >= h - myBot;
        if (isBorder) {
          const p = i * 4;
          borderHist[rgbBin(d[p], d[p + 1], d[p + 2])] += 1;
          bCnt++;
          if (!fgMask[i]) bgMask[i] = 1;
        }
      }
    }

    // Score saliency in center ellipse against border histogram + edge energy
    const cx = w * 0.5, cy = h * 0.48;
    const rx = w * 0.34, ry = h * 0.38;
    let maxScore = 0;
    const scores = new Float32Array(n);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (bgMask[i]) continue;
        const p = i * 4;
        const bin = rgbBin(d[p], d[p + 1], d[p + 2]);
        const bgDensity = borderHist[bin] / Math.max(1, bCnt);
        const colorDiff = clamp(1 - bgDensity * 18, 0, 1);
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const centerGauss = Math.exp(-0.5 * (dx * dx + dy * dy));
        const s = colorDiff * centerGauss * (0.65 + 0.35 * edge[i]);
        scores[i] = s;
        if (s > maxScore) maxScore = s;
      }
    }

    const fgThresh = Math.max(0.28, maxScore * 0.58);
    let seededFg = 0;
    for (let i = 0; i < n; i++) {
      if (fgMask[i]) { seededFg++; continue; }
      if (!bgMask[i] && scores[i] >= fgThresh) {
        fgMask[i] = 1;
        seededFg++;
      }
    }
    if (seededFg < 16) {
      // Fallback central oval seed
      for (let y = Math.floor(h * 0.35); y < Math.floor(h * 0.65); y++) {
        for (let x = Math.floor(w * 0.38); x < Math.floor(w * 0.62); x++) {
          const i = y * w + x;
          if (!bgMask[i]) fgMask[i] = 1;
        }
      }
    }

    const res = solveRotoMask(imgData, w, h, fgMask, bgMask, featherPx);
    res.fgMask = fgMask;
    res.bgMask = bgMask;
    return res;
  }

  function trackNextFrame(prevImgData, prevAlpha, nextImgData, w, h, featherPx = 2) {
    if (!prevImgData || !prevAlpha) {
      return autoSelectSubject(nextImgData, w, h, null, null, featherPx);
    }
    const bbox = computeBBox(prevAlpha, w, h, 128);
    if (!bbox.area) {
      return autoSelectSubject(nextImgData, w, h, null, null, featherPx);
    }

    const pd = prevImgData.data, nd = nextImgData.data;
    // Collect sampled subject points from previous mask
    const samples = [];
    const stride = bbox.area > 3600 ? 3 : 2;
    for (let y = bbox.y0; y <= bbox.y1; y += stride) {
      const row = y * w;
      for (let x = bbox.x0; x <= bbox.x1; x += stride) {
        if (prevAlpha[row + x] >= 160) samples.push(x, y);
      }
    }

    let bestDx = 0, bestDy = 0, bestErr = Infinity;
    const evalShift = (dx, dy) => {
      let err = 0, cnt = 0;
      for (let i = 0; i < samples.length; i += 2) {
        const sx = samples[i], sy = samples[i + 1];
        const tx = sx + dx, ty = sy + dy;
        if (tx < 0 || tx >= w || ty < 0 || ty >= h) continue;
        const p0 = (sy * w + sx) * 4;
        const p1 = (ty * w + tx) * 4;
        err += Math.abs(pd[p0] - nd[p1]) + Math.abs(pd[p0 + 1] - nd[p1 + 1]) + Math.abs(pd[p0 + 2] - nd[p1 + 2]);
        cnt++;
      }
      return cnt ? err / cnt : 9999;
    };

    if (samples.length >= 6) {
      // Coarse search step 3 in [-18..18]
      for (let dy = -18; dy <= 18; dy += 3) {
        for (let dx = -18; dx <= 18; dx += 3) {
          const e = evalShift(dx, dy);
          if (e < bestErr) { bestErr = e; bestDx = dx; bestDy = dy; }
        }
      }
      // Fine search around best in [-2..2]
      const cx0 = bestDx, cy0 = bestDy;
      for (let dy = cy0 - 2; dy <= cy0 + 2; dy++) {
        for (let dx = cx0 - 2; dx <= cx0 + 2; dx++) {
          const e = evalShift(dx, dy);
          if (e < bestErr) { bestErr = e; bestDx = dx; bestDy = dy; }
        }
      }
    }

    // Shift previous alpha mask into current frame
    const n = w * h;
    const shifted = new Uint8Array(n);
    for (let y = 0; y < h; y++) {
      const sy = y - bestDy;
      if (sy < 0 || sy >= h) continue;
      for (let x = 0; x < w; x++) {
        const sx = x - bestDx;
        if (sx < 0 || sx >= w) continue;
        shifted[y * w + x] = prevAlpha[sy * w + sx];
      }
    }

    // Erode confident core as fgMask, dilate exterior as bgMask
    const fgMask = new Uint8Array(n);
    const bgMask = new Uint8Array(n);
    const rFg = Math.max(2, Math.round(Math.min(w, h) * 0.018));
    const rBg = Math.max(4, Math.round(Math.min(w, h) * 0.04));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (shifted[i] >= 200) {
          let allFg = true;
          for (let oy = -rFg; oy <= rFg && allFg; oy += rFg) {
            for (let ox = -rFg; ox <= rFg; ox += rFg) {
              const nx = x + ox, ny = y + oy;
              if (nx < 0 || nx >= w || ny < 0 || ny >= h || shifted[ny * w + nx] < 180) {
                allFg = false; break;
              }
            }
          }
          if (allFg) fgMask[i] = 1;
        } else if (shifted[i] <= 25) {
          let nearFg = false;
          for (let oy = -rBg; oy <= rBg && !nearFg; oy += 2) {
            const ny = clamp(y + oy, 0, h - 1);
            for (let ox = -rBg; ox <= rBg; ox += 2) {
              const nx = clamp(x + ox, 0, w - 1);
              if (shifted[ny * w + nx] > 40) { nearFg = true; break; }
            }
          }
          if (!nearFg) bgMask[i] = 1;
        }
      }
    }

    const res = solveRotoMask(nextImgData, w, h, fgMask, bgMask, featherPx);
    res.dx = bestDx;
    res.dy = bestDy;
    res.fgMask = fgMask;
    res.bgMask = bgMask;
    return res;
  }

  // Synchronous DataURL -> Canvas cache for timeline rendering & export
  const maskCache = new Map();

  function dataUrlToMaskCanvas(url, onReady) {
    if (!url) return null;
    const hit = maskCache.get(url);
    if (hit) return hit.canvas || null;
    const rec = { loading: true, canvas: null };
    maskCache.set(url, rec);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width || 320;
      c.height = img.naturalHeight || img.height || 180;
      const cx = c.getContext('2d');
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0);
      rec.canvas = c;
      rec.loading = false;
      if (typeof onReady === 'function') onReady();
      else if (typeof window.__lcRedrawSoon === 'function') window.__lcRedrawSoon();
    };
    img.onerror = () => { rec.loading = false; };
    img.src = url;
    return null;
  }

  function getRotoMaskCanvas(cutout, L, t, fps = 30, onReady = null) {
    const roto = cutout && cutout.roto;
    if (!roto) return null;
    const frames = roto.frames || {};
    let targetUrl = roto.baseDataUrl || '';
    const keys = Object.keys(frames);
    if (keys.length && L != null && t != null) {
      const fIdx = Math.max(0, Math.round((t - (L.start || 0)) * (fps || 30)));
      if (frames[fIdx]) {
        targetUrl = frames[fIdx];
      } else {
        // Nearest tracked frame <= fIdx (or closest overall)
        let bestK = null, bestDiff = Infinity;
        for (const k of keys) {
          const kn = +k;
          const diff = Math.abs(kn - fIdx) + (kn > fIdx ? 0.5 : 0);
          if (diff < bestDiff) { bestDiff = diff; bestK = k; }
        }
        if (bestK != null) targetUrl = frames[bestK];
      }
    }
    return dataUrlToMaskCanvas(targetUrl, onReady);
  }

  window.LC_ROTO = {
    solveRotoMask,
    autoSelectSubject,
    trackNextFrame,
    maskToCanvas,
    computeBBox,
    getRotoMaskCanvas
  };
})();
