(() => {
  'use strict';

  const deg2rad = (d) => (d * Math.PI) / 180;

  function mat4Identity() {
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  function mat4Mul(a, b) {
    const out = new Array(16).fill(0);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        out[r * 4 + c] =
          a[r * 4 + 0] * b[0 * 4 + c] +
          a[r * 4 + 1] * b[1 * 4 + c] +
          a[r * 4 + 2] * b[2 * 4 + c] +
          a[r * 4 + 3] * b[3 * 4 + c];
      }
    }
    return out;
  }

  function mat4Translate(x, y, z) {
    return [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];
  }

  function mat4Scale(sx, sy, sz = 1) {
    return [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
  }

  function mat4RotX(deg) {
    const rad = deg2rad(deg), c = Math.cos(rad), s = Math.sin(rad);
    return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1];
  }

  function mat4RotY(deg) {
    const rad = deg2rad(deg), c = Math.cos(rad), s = Math.sin(rad);
    return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1];
  }

  function mat4RotZ(deg) {
    const rad = deg2rad(deg), c = Math.cos(rad), s = Math.sin(rad);
    return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  function mat4Skew(kxDeg, kyDeg) {
    const sx = Math.tan(deg2rad(kxDeg || 0));
    const sy = Math.tan(deg2rad(kyDeg || 0));
    return [1, sx, 0, 0, sy, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  function transformVec3(m, x, y, z = 0) {
    return [
      m[0] * x + m[1] * y + m[2] * z + m[3],
      m[4] * x + m[5] * y + m[6] * z + m[7],
      m[8] * x + m[9] * y + m[10] * z + m[11]
    ];
  }

  function buildLocalMatrix(f, cx, cy, isRoot = true) {
    const ax = f.ax || 0;
    const ay = f.ay || 0;
    const az = f.az || 0;
    const tx = (isRoot ? f.x : f.x - cx) + ax;
    const ty = (isRoot ? f.y : f.y - cy) + ay;
    const tz = (f.z || 0) + az;
    const sx = (f.s / 100) * ((f.sx != null ? f.sx : 100) / 100) * (f.sxMult || 1) * (f.flipX ? -1 : 1);
    const sy = (f.s / 100) * ((f.sy != null ? f.sy : 100) / 100) * (f.syMult || 1) * (f.flipY ? -1 : 1);
    let m = mat4Translate(tx, ty, tz);
    m = mat4Mul(m, mat4RotZ(f.r || 0));
    if (f.ry) m = mat4Mul(m, mat4RotY(f.ry));
    if (f.rx) m = mat4Mul(m, mat4RotX(f.rx));
    if (f.kx || f.ky) m = mat4Mul(m, mat4Skew(f.kx, f.ky));
    m = mat4Mul(m, mat4Scale(sx, sy, Math.abs(f.s / 100)));
    if (ax || ay || az) {
      m = mat4Mul(m, mat4Translate(-ax, -ay, -az));
    }
    return m;
  }

  // Filter a parent world matrix according to child's inheritance flags (pos, rot, scale)
  function filterParentMatrix(pm, inherit, cx, cy) {
    if (!inherit || (inherit.pos !== false && inherit.rot !== false && inherit.scale !== false)) {
      return pm;
    }
    // Extract origin in world space
    const [wx, wy, wz] = transformVec3(pm, 0, 0, 0);
    // Extract basis column vectors
    const c0 = [pm[0], pm[4], pm[8]];
    const c1 = [pm[1], pm[5], pm[9]];
    const c2 = [pm[2], pm[6], pm[10]];
    const len0 = Math.hypot(c0[0], c0[1], c0[2]) || 1;
    const len1 = Math.hypot(c1[0], c1[1], c1[2]) || 1;
    const len2 = Math.hypot(c2[0], c2[1], c2[2]) || 1;

    const usePos = inherit.pos !== false;
    const useRot = inherit.rot !== false;
    const useScale = inherit.scale !== false;

    const ox = usePos ? wx : cx;
    const oy = usePos ? wy : cy;
    const oz = usePos ? wz : 0;

    if (!useRot) {
      const sx = useScale ? len0 : 1;
      const sy = useScale ? len1 : 1;
      const sz = useScale ? len2 : 1;
      return [sx, 0, 0, ox, 0, sy, 0, oy, 0, 0, sz, oz, 0, 0, 0, 1];
    }

    const s0 = useScale ? 1 : 1 / len0;
    const s1 = useScale ? 1 : 1 / len1;
    const s2 = useScale ? 1 : 1 / len2;

    return [
      c0[0] * s0, c1[0] * s1, c2[0] * s2, ox,
      c0[1] * s0, c1[1] * s1, c2[1] * s2, oy,
      c0[2] * s0, c1[2] * s1, c2[2] * s2, oz,
      0, 0, 0, 1
    ];
  }

  function wouldCreateCycle(layers, childId, candidateParentId) {
    if (!candidateParentId || childId === candidateParentId) return true;
    const byId = new Map(layers.map(l => [l.id, l]));
    let cur = byId.get(candidateParentId);
    const seen = new Set([childId]);
    while (cur) {
      if (seen.has(cur.id)) return true;
      seen.add(cur.id);
      cur = cur.parentId ? byId.get(cur.parentId) : null;
    }
    return false;
  }

  // Optional parentLookupList allows kids inside a Group to still resolve parents outside the Group
  function resolveWorld(layers, P, L, t, getLocalTransform, parentLookupList = null, ancestorGroup = null) {
    const sourceList = parentLookupList || layers;
    const byId = new Map(sourceList.map(l => [l.id, l]));
    const chain = [];
    const seen = new Set();
    let cur = L;
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.unshift(cur);
      cur = cur.parentId ? byId.get(cur.parentId) : null;
    }
    const cx = P.w / 2, cy = P.h / 2;
    let m = mat4Identity();
    let alpha = 1;
    let any3d = false;
    let lastLocal = null;

    if (ancestorGroup && ancestorGroup.id !== L.id) {
      const gw = resolveWorld(sourceList, P, ancestorGroup, t, getLocalTransform, sourceList, null);
      m = gw.matrix;
      alpha *= gw.alpha;
      if (gw.is3d) any3d = true;
    }

    chain.forEach((node, idx) => {
      const f = getLocalTransform(node, t);
      lastLocal = f;
      if (node.is3d || f.rx || f.ry || f.z) any3d = true;
      alpha *= Math.min(1, Math.max(0, f.o / 100));
      const useRoot = idx === 0 && !ancestorGroup;
      if (idx > 0 && node.inherit) {
        m = filterParentMatrix(m, node.inherit, cx, cy);
      }
      const lm = buildLocalMatrix(f, cx, cy, useRoot);
      m = mat4Mul(m, lm);
    });
    return { matrix: m, alpha, is3d: any3d, local: lastLocal, chain };
  }

  function projectPoint(m, x, y, P, focal, z = 0) {
    const [wx, wy, wz] = transformVec3(m, x, y, z);
    const cx = P.w / 2, cy = P.h / 2;
    const denom = Math.max(30, focal + wz);
    const persp = focal / denom;
    return [cx + (wx - cx) * persp, cy + (wy - cy) * persp, wz];
  }

  // Expand triangle clip slightly outward (~0.65px) from centroid to eliminate diagonal seams
  function drawTexturedTriangle(ctx, img, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2, isBack = false) {
    const du1 = u1 - u0, dv1 = v1 - v0;
    const du2 = u2 - u0, dv2 = v2 - v0;
    const det = du1 * dv2 - dv1 * du2;
    if (Math.abs(det) < 1e-4) return;
    const idet = 1 / det;
    const dx1 = x1 - x0, dy1 = y1 - y0;
    const dx2 = x2 - x0, dy2 = y2 - y0;

    const a = (dx1 * dv2 - dx2 * dv1) * idet;
    const b = (dy1 * dv2 - dy2 * dv1) * idet;
    const c = (du1 * dx2 - du2 * dx1) * idet;
    const d = (du1 * dy2 - du2 * dy1) * idet;
    const e = x0 - a * u0 - c * v0;
    const f = y0 - b * u0 - d * v0;

    const mx = (x0 + x1 + x2) / 3;
    const my = (y0 + y1 + y2) / 3;
    const ex = (x, y) => {
      const vx = x - mx, vy = y - my;
      const l = Math.hypot(vx, vy) || 1;
      return [x + (vx / l) * 0.7, y + (vy / l) * 0.7];
    };
    const [cx0, cy0] = ex(x0, y0);
    const [cx1, cy1] = ex(x1, y1);
    const [cx2, cy2] = ex(x2, y2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx1, cy1);
    ctx.lineTo(cx2, cy2);
    ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, d, e, f);
    if (isBack) ctx.globalAlpha *= 0.9;
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  function draw3DQuad(ctx, k, img, wComp, hComp, m, P, fast = false) {
    const focal = Math.max(P.w, P.h) * 1.15;
    const grid = fast ? 5 : 8;
    const sw = img.width, sh = img.height;
    const hw = wComp / 2, hh = hComp / 2;

    const pts = [];
    for (let gy = 0; gy <= grid; gy++) {
      const row = [];
      const vy = -hh + (gy / grid) * hComp;
      const tv = (gy / grid) * sh;
      for (let gx = 0; gx <= grid; gx++) {
        const vx = -hw + (gx / grid) * wComp;
        const tu = (gx / grid) * sw;
        const [px, py] = projectPoint(m, vx, vy, P, focal, 0);
        row.push([px * k, py * k, tu, tv]);
      }
      pts.push(row);
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const p00 = pts[gy][gx];
        const p10 = pts[gy][gx + 1];
        const p01 = pts[gy + 1][gx];
        const p11 = pts[gy + 1][gx + 1];
        const cross = (p10[0] - p00[0]) * (p01[1] - p00[1]) - (p10[1] - p00[1]) * (p01[0] - p00[0]);
        const isBack = cross < 0;
        drawTexturedTriangle(ctx, img,
          p00[0], p00[1], p10[0], p10[1], p11[0], p11[1],
          p00[2], p00[3], p10[2], p10[3], p11[2], p11[3], isBack);
        drawTexturedTriangle(ctx, img,
          p00[0], p00[1], p11[0], p11[1], p01[0], p01[1],
          p00[2], p00[3], p11[2], p11[3], p01[2], p01[3], isBack);
      }
    }
    ctx.restore();
  }

  function mat4Invert(m) {
    const out = new Array(16);
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
    const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
    const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10;
    const b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
    const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31;
    const b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (Math.abs(det) < 1e-8) return mat4Identity();
    det = 1 / det;
    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return out;
  }

  function getParentMatrix(layers, P, L, t, getLocalTransform) {
    if (!L || !L.parentId) return null;
    const byId = new Map(layers.map(l => [l.id, l]));
    const parent = byId.get(L.parentId);
    if (!parent) return null;
    return resolveWorld(layers, P, parent, t, getLocalTransform);
  }

  function worldToLocalPoint(layers, P, parentId, wx, wy, wz, t, getLocalTransform, inherit = null, ancestorGroup = null) {
    const cx = P.w / 2, cy = P.h / 2;
    let pw = null;
    if (parentId) {
      const byId = new Map(layers.map(l => [l.id, l]));
      const parent = byId.get(parentId);
      if (parent) {
        pw = resolveWorld(layers, P, parent, t, getLocalTransform, layers, ancestorGroup);
        const filtered = inherit ? filterParentMatrix(pw.matrix, inherit, cx, cy) : pw.matrix;
        const inv = mat4Invert(filtered);
        const [lx, ly, lz] = transformVec3(inv, wx, wy, wz);
        return [cx + lx, cy + ly, lz];
      }
    }
    if (ancestorGroup) {
      const gw = resolveWorld(layers, P, ancestorGroup, t, getLocalTransform, layers, null);
      const inv = mat4Invert(gw.matrix);
      const [lx, ly, lz] = transformVec3(inv, wx, wy, wz);
      return [cx + lx, cy + ly, lz];
    }
    return [wx, wy, wz];
  }

  window.LC_3D = {
    mat4Identity,
    mat4Mul,
    mat4Invert,
    buildLocalMatrix,
    filterParentMatrix,
    wouldCreateCycle,
    resolveWorld,
    projectPoint,
    draw3DQuad,
    transformVec3,
    getParentMatrix,
    worldToLocalPoint
  };
})();
