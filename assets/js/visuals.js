/*
 * Code-drawn canvas scenes: the hero backdrop and stand-in visuals for
 * projects without real media. Each scene is draw(ctx, w, h, t) with t in seconds.
 * Usage: const stop = Visuals.mount(canvas, 'forecast');
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var COL = { c: '#ffffff', l: '#6fe3ff', r: '#ff9ecb' };

  var EDGES = [
    ['head', 'neck', 'c'], ['neck', 'hip', 'c'],
    ['neck', 'lsh', 'l'], ['lsh', 'lel', 'l'], ['lel', 'lwr', 'l'],
    ['neck', 'rsh', 'r'], ['rsh', 'rel', 'r'], ['rel', 'rwr', 'r'],
    ['hip', 'lhp', 'l'], ['lhp', 'lkn', 'l'], ['lkn', 'lan', 'l'],
    ['hip', 'rhp', 'r'], ['rhp', 'rkn', 'r'], ['rkn', 'ran', 'r']
  ];

  // Two-segment limb from origin o; angles measured from straight down, +x forward.
  function limb(o, a1, l1, a2, l2) {
    var m = { x: o.x + Math.sin(a1) * l1, y: o.y - Math.cos(a1) * l1 };
    return [m, { x: m.x + Math.sin(a2) * l2, y: m.y - Math.cos(a2) * l2 }];
  }

  // Side-view walk cycle. y is up, feet near 0, head near 1.
  function walkPose(p) {
    var bob = 0.012 * Math.cos(2 * p);
    var hip = { x: 0, y: 0.5 + bob };
    var neck = { x: 0.03, y: 0.84 + bob };
    var pose = { hip: hip, neck: neck, head: { x: 0.05, y: 0.95 + bob } };
    [['l', p, 0.015], ['r', p + Math.PI, -0.015]].forEach(function (s) {
      var ph = s[1];
      var a = 0.5 * Math.sin(ph);
      var hp = { x: hip.x + s[2], y: hip.y };
      var leg = limb(hp, a, 0.25, a - 0.08 - 0.75 * Math.max(0, Math.cos(ph)), 0.25);
      var b = -0.45 * Math.sin(ph);
      var sh = { x: neck.x + s[2], y: neck.y - 0.02 };
      var arm = limb(sh, b, 0.16, b + 0.4, 0.15);
      pose[s[0] + 'hp'] = hp; pose[s[0] + 'kn'] = leg[0]; pose[s[0] + 'an'] = leg[1];
      pose[s[0] + 'sh'] = sh; pose[s[0] + 'el'] = arm[0]; pose[s[0] + 'wr'] = arm[1];
    });
    return pose;
  }

  // o: { ox, oy, s, flipY, dir, alpha, lw, dash, mono }
  function drawSkeleton(ctx, pose, o) {
    var dir = o.dir || 1;
    function px(pt) { return o.ox + dir * pt.x * o.s; }
    function py(pt) { return o.oy + (o.flipY ? -1 : 1) * pt.y * o.s; }
    ctx.save();
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.lineWidth = o.lw || Math.min(5, Math.max(1.5, o.s * 0.022));
    ctx.lineCap = 'round';
    ctx.setLineDash(o.dash || []);
    EDGES.forEach(function (e) {
      ctx.strokeStyle = o.mono || COL[e[2]];
      ctx.beginPath();
      ctx.moveTo(px(pose[e[0]]), py(pose[e[0]]));
      ctx.lineTo(px(pose[e[1]]), py(pose[e[1]]));
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.fillStyle = o.mono || '#ffffff';
    Object.keys(pose).forEach(function (k) {
      ctx.beginPath();
      ctx.arc(px(pose[k]), py(pose[k]), k === 'head' ? o.s * 0.05 : Math.min(5, Math.max(1.6, o.s * 0.017)), 0, TAU);
      if (k === 'head') { ctx.strokeStyle = o.mono || COL.c; ctx.stroke(); } else { ctx.fill(); }
    });
    ctx.restore();
  }

  function backdrop(ctx, w, h) {
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b1030');
    g.addColorStop(0.6, '#16206a');
    g.addColorStop(1, '#0d5f80');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    var step = Math.max(24, Math.round(h / 9));
    ctx.beginPath();
    for (var x = step; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
    for (var y = step; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
    ctx.stroke();
  }

  function label(ctx, text, x, y, size, alpha, align) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.75 : alpha;
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 ' + size + 'px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = align || 'center';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ---------- MRSI viewer (synthetic data) ---------- */
  var MRSI = {
    slices: 25, grid: 10, box: 0.2,     // voxel grid covers the central 60% of the slice
    sliceCache: {},                      // rendered slice images by slice index
    cls: {
      tumour: { name: 'tumour', col: '#ff5a5a', fill: true },
      vicinity: { name: 'vicinity', col: '#ffb347', fill: true },
      grey: { name: 'grey matter', col: '#7f9bff' },
      white: { name: 'white matter', col: '#58d68d' },
      outside: { name: 'outside brain', col: '#8591a8' }
    },
    // [name, level in white matter, grey matter, tumour, axis scale that separates the classes].
    // The order is chosen so that the classes overlap while every axis has length 1.
    mets: [['NAA', 1.0, 0.75, 0.25, 1.4], ['Lac', 0.03, 0.03, 0.55, 0.2], ['Glu', 0.3, 0.75, 0.2, 1.4],
      ['mI', 0.3, 0.35, 0.4, 1.4], ['Cho', 0.5, 0.4, 1.0, 1.4], ['GABA', 0.15, 0.35, 0.1, 0.2],
      ['Cr', 0.45, 0.7, 0.35, 0.2], ['Gln', 0.2, 0.3, 0.35, 1.4], ['Lip', 0.05, 0.05, 0.6, 0.2]]
  };

  function rnd(a, b, c) {
    var x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Shape of the head and lesion at slice z, in units of the slice image size.
  function mrsiGeo(z) {
    var u = z / (MRSI.slices - 1);
    var k = 0.74 + 0.26 * Math.sin(Math.PI * (0.12 + 0.7 * u));
    var q = 1 - Math.pow((u - 0.5) / 0.34, 2);
    return { u: u, rx: 0.37 * k, ry: 0.44 * k, tr: q > 0 ? 0.125 * Math.sqrt(q) : 0, tx: 0.635, ty: 0.665 };
  }

  // Tissue class of voxel (i, j) on slice z; tau is 1 inside the lesion and falls to 0 outside it.
  function mrsiVoxel(i, j, z) {
    var g = mrsiGeo(z), c = (1 - 2 * MRSI.box) / MRSI.grid;
    var x = MRSI.box + (i + 0.5) * c, y = MRSI.box + (j + 0.5) * c;
    var e = Math.pow((x - 0.5) / g.rx, 2) + Math.pow((y - 0.5) / g.ry, 2);
    if (e > 1) return { cls: MRSI.cls.outside, tau: 0, out: true };
    var d = Math.hypot(x - g.tx, y - g.ty);
    var tau = g.tr ? Math.max(0, Math.min(1, (1.7 * g.tr - d) / (0.9 * g.tr))) : 0;
    var cls = tau >= 0.75 ? 'tumour' : tau > 0 ? 'vicinity' : e > 0.62 ? 'grey' : 'white';
    return { cls: MRSI.cls[cls], tau: tau, grey: Math.max(0, Math.min(1, (e - 0.45) / 0.35)) };
  }

  // Metabolite vectors of the voxels on every third slice: the points of the star-coordinates view.
  function mrsiCloud() {
    if (MRSI.cloud) return MRSI.cloud;
    MRSI.cloud = [];
    for (var z = 0; z < MRSI.slices; z += 3) {
      for (var i = 0; i < MRSI.grid; i++) {
        for (var j = 0; j < MRSI.grid; j++) {
          var v = mrsiVoxel(i, j, z);
          if (v.out) continue;
          MRSI.cloud.push({ z: z, col: v.cls.col, x: MRSI.mets.map(function (m, k) {
            var healthy = m[1] + (m[2] - m[1]) * v.grey;     // partial volume between white and grey matter
            return (healthy + (m[3] - healthy) * v.tau) * (0.82 + 0.36 * rnd(i + k, j, z));
          }) });
        }
      }
    }
    return MRSI.cloud;
  }

  function hash3(x, y, z) {
    var n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  // Smooth value noise in 3D, 0..1.
  function noise3(x, y, z) {
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    function L(a, b, t) { return a + (b - a) * t; }
    return L(
      L(L(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), L(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      L(L(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), L(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
      w);
  }

  function sstep(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  // Renders an MRI-like (T1) axial slice into a small canvas: scalp, skull, folded cortex, white matter,
  // ventricles, deep grey matter and the lesion, computed per pixel from smooth noise.
  function mrsiSlice(z) {
    if (MRSI.sliceCache[z]) return MRSI.sliceCache[z];
    var P = 256, g = mrsiGeo(z), zz = z * 0.22;
    var cv = document.createElement('canvas');
    cv.width = cv.height = P;
    var c = cv.getContext('2d'), img = c.createImageData(P, P), px = img.data;
    var vent = Math.max(0, 1 - Math.pow((g.u - 0.42) / 0.3, 2));
    var deep = sstep(0.25, 0.6, vent), top = sstep(0.62, 0.8, g.u);
    function mix(a, b, t) { return a + (b - a) * t; }
    // 1 inside an ellipse given in mirrored coordinates (ax = distance from the midline), soft edge
    function blob(ax, dy, cx, cy, rx, ry, rot) {
      var co = Math.cos(rot), si = Math.sin(rot), u = (ax - cx) * co + (dy - cy) * si, v = -(ax - cx) * si + (dy - cy) * co;
      return 1 - sstep(0.75, 1.15, Math.sqrt((u * u) / (rx * rx) + (v * v) / (ry * ry)));
    }
    for (var j = 0; j < P; j++) {
      for (var i = 0; i < P; i++) {
        var x = (i + 0.5) / P, y = (j + 0.5) / P, dx = x - 0.5, dy = y - 0.5, ax = Math.abs(dx);
        var wide = 1 + 0.09 * (dy / g.ry);                       // slightly wider at the back
        var rho = Math.sqrt(Math.pow(dx / (g.rx * wide), 2) + Math.pow(dy / g.ry, 2));
        var I = 0;
        if (rho > 1) {
          var scalp = sstep(1.07, 1.09, rho) * (1 - sstep(1.115, 1.135, rho));
          I = mix(0.12 * (1 - sstep(1.005, 1.03, rho)), 0.6 + 0.32 * noise3(x * 40, y * 40, zz), scalp);
        } else {
          var d = 1 - rho;
          var wx = x + 0.03 * (noise3(x * 8, y * 8, zz + 7) - 0.5), wy = y + 0.03 * (noise3(x * 8 + 5, y * 8 + 5, zz + 3) - 0.5);
          var a = Math.abs(noise3(wx * 26, wy * 26, zz) - 0.5);    // 0 on the sulcal lines
          var rough = 0.03 * (noise3(x * 60, y * 60, zz + 5) - 0.5);
          var shallow = 1 - sstep(0.14, 0.44, d);
          var gm = Math.max(1 - sstep(0.035, 0.06, d + rough), (1 - sstep(0.085, 0.14, a + rough)) * shallow);
          var sulcus = (1 - sstep(0.012, 0.03, a)) * (1 - sstep(0.08, 0.36, d));
          // interhemispheric fissure: full length near the top of the head, front and back only lower down
          var fis = mix(sstep(0.35, 0.6, Math.abs(dy) / g.ry), 1, top);
          gm = Math.max(gm, (1 - sstep(0.012, 0.03, ax)) * fis);
          sulcus = Math.max(sulcus, (1 - sstep(0.003, 0.009, ax)) * fis);
          I = mix(0.74 + 0.05 * (noise3(x * 50, y * 50, zz + 9) - 0.5), 0.47, gm);
          if (deep > 0) {
            var nuclei = Math.max(blob(ax, dy, 0.05, 0.04, 0.034, 0.05, -0.2), blob(ax, dy, 0.105, -0.01, 0.026, 0.07, 0.3),
              blob(ax, dy, 0.058, -0.07, 0.016, 0.03, 0.35));
            I = mix(I, 0.58, nuclei * deep * 0.8);
            // Sylvian fissure and insula on each side
            var syl = blob(ax, dy, g.rx * 0.6, -0.025, 0.011, 0.075, 0.25) * deep;
            I = mix(I, 0.47, Math.min(1, blob(ax, dy, g.rx * 0.6, -0.025, 0.03, 0.09, 0.25) * deep));
            sulcus = Math.max(sulcus, syl);
          }
          I = mix(I, 0.12, sulcus);
          if (vent > 0) {
            var vs = 0.55 + 0.45 * vent;
            var ven = Math.max(blob(ax, dy, 0.034, -0.07, 0.019 * vs, 0.06 * vs, 0.38), blob(ax, dy, 0.02, -0.005, 0.013 * vs, 0.05 * vs, 0),
              blob(ax, dy, 0.058, 0.075, 0.02 * vs, 0.062 * vs, -0.5), blob(ax, dy, 0, 0.045, 0.006, 0.03, 0) * deep);
            I = mix(I, 0.1, ven * sstep(0, 0.25, vent));
          }
          if (g.tr > 0) {
            var tx = x - g.tx, ty = y - g.ty, tl = Math.hypot(tx, ty) || 1e-6;
            var lump = noise3(3 + (tx / tl) * 1.4, 3 + (ty / tl) * 1.4, zz);
            var rr = tl / (g.tr * (0.8 + 0.45 * lump)), tex = noise3(x * 34, y * 34, zz + 11);
            I = mix(I, 0.4 + 0.1 * tex, (1 - sstep(1.1, 1.9, rr)) * 0.85);                      // oedema
            I = mix(I, 0.95, (sstep(0.62, 0.9, rr) - sstep(0.98, 1.2, rr)) * (0.55 + 0.45 * tex)); // enhancing rim
            I = mix(I, 0.2 + 0.14 * tex, 1 - sstep(0.55, 0.85, rr));                            // necrotic core
          }
          I *= 0.9 + 0.16 * noise3(x * 2.3, y * 2.3, zz * 0.5 + 3);
        }
        I += (hash3(i, j, z) - 0.5) * 0.05;
        var o = (j * P + i) * 4, val = Math.max(0, Math.min(255, Math.round(I * 255)));
        px[o] = px[o + 1] = px[o + 2] = val; px[o + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    MRSI.sliceCache[z] = cv;
    return cv;
  }

  /* ---------- hero: people being detected from drones ---------- */

  // Front-view standing figure. action: 'waving' (one arm) or 'stop' (both arms raised). y is up.
  function standPose(t, action) {
    var sway = 0.008 * Math.sin(t * 1.3);
    var pose = { head: { x: sway, y: 0.95 }, neck: { x: sway, y: 0.84 }, hip: { x: 0, y: 0.5 } };
    [['l', -1], ['r', 1]].forEach(function (sd) {
      var k = sd[0], d = sd[1], sh = { x: d * 0.09 + sway, y: 0.82 }, el, wr;
      if (action === 'stop') {
        el = { x: sh.x + d * 0.13, y: sh.y + 0.03 };
        wr = { x: el.x + d * (0.02 + 0.03 * Math.sin(t * 1.7 + d)), y: el.y + 0.15 };
      } else if (d > 0) {
        var wave = 0.55 * Math.sin(t * 5);
        el = { x: sh.x + 0.12, y: sh.y + 0.05 };
        wr = { x: el.x + Math.sin(wave) * 0.15, y: el.y + Math.cos(wave) * 0.15 };
      } else {
        el = { x: sh.x - 0.03, y: sh.y - 0.16 };
        wr = { x: el.x - 0.01, y: el.y - 0.15 };
      }
      pose[k + 'sh'] = sh; pose[k + 'el'] = el; pose[k + 'wr'] = wr;
      pose[k + 'hp'] = { x: d * 0.05, y: 0.5 }; pose[k + 'kn'] = { x: d * 0.055, y: 0.25 }; pose[k + 'an'] = { x: d * 0.06, y: 0 };
    });
    return pose;
  }

  // Side-view bicycle, in units of the rider's height.
  var BIKE = { wheel: 0.2, base: 0.31, bb: { x: 0, y: 0.2 }, crank: 0.085, saddle: { x: -0.13, y: 0.56 },
    stem: { x: 0.2, y: 0.56 }, bar: { x: 0.27, y: 0.64 } };

  // Rider on the bicycle; p is the crank angle.
  function cyclePose(p) {
    var hip = { x: BIKE.saddle.x, y: BIKE.saddle.y + 0.03 }, neck = { x: 0.1, y: 0.9 }, L = 0.25;
    var pose = { hip: hip, neck: neck, head: { x: 0.17, y: 1.0 } };
    [['l', p], ['r', p + Math.PI]].forEach(function (sd) {
      var k = sd[0], foot = { x: BIKE.bb.x + Math.cos(sd[1]) * BIKE.crank, y: BIKE.bb.y + Math.sin(sd[1]) * BIKE.crank };
      var dx = foot.x - hip.x, dy = foot.y - hip.y, dist = Math.min(Math.hypot(dx, dy), 2 * L - 0.001);
      var ang = Math.atan2(dy, dx) + Math.acos(dist / (2 * L));          // knee bends forward
      pose[k + 'hp'] = hip; pose[k + 'kn'] = { x: hip.x + Math.cos(ang) * L, y: hip.y + Math.sin(ang) * L }; pose[k + 'an'] = foot;
      pose[k + 'sh'] = neck; pose[k + 'wr'] = BIKE.bar;
      pose[k + 'el'] = { x: (neck.x + BIKE.bar.x) / 2, y: (neck.y + BIKE.bar.y) / 2 - 0.03 };
    });
    return pose;
  }

  function drawBike(ctx, ox, oy, s, dir, spin) {
    function X(v) { return ox + dir * v * s; }
    function Y(v) { return oy - v * s; }
    var rear = { x: -BIKE.base, y: BIKE.wheel }, front = { x: BIKE.base, y: BIKE.wheel };
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = Math.max(1, s * 0.012);
    ctx.lineCap = 'round';
    [rear, front].forEach(function (c) {
      ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), BIKE.wheel * s, 0, TAU); ctx.stroke();
      ctx.beginPath();
      for (var q = 0; q < 3; q++) {
        var a = spin * dir + (q * Math.PI) / 3, r = BIKE.wheel * s;
        ctx.moveTo(X(c.x) - Math.cos(a) * r, Y(c.y) - Math.sin(a) * r);
        ctx.lineTo(X(c.x) + Math.cos(a) * r, Y(c.y) + Math.sin(a) * r);
      }
      ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
    });
    ctx.beginPath();
    [[rear, BIKE.bb], [BIKE.bb, BIKE.saddle], [rear, BIKE.saddle], [BIKE.saddle, BIKE.stem], [BIKE.bb, BIKE.stem],
      [BIKE.stem, front], [BIKE.stem, BIKE.bar]].forEach(function (e) {
      ctx.moveTo(X(e[0].x), Y(e[0].y)); ctx.lineTo(X(e[1].x), Y(e[1].y));
    });
    ctx.stroke();
    ctx.restore();
  }

  // Quadrotor seen slightly from the front; u is roughly half its width in pixels.
  function drawDrone(ctx, x, y, u, t, tilt) {
    ctx.save();
    ctx.translate(x, y);
    // camera view towards the ground
    var cone = ctx.createLinearGradient(0, 0, 0, u * 7);
    cone.addColorStop(0, 'rgba(111,227,255,0.16)'); cone.addColorStop(1, 'rgba(111,227,255,0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(0, u * 0.25); ctx.lineTo(-u * 3.2, u * 7); ctx.lineTo(u * 3.2, u * 7); ctx.fill();
    ctx.rotate(tilt);
    ctx.strokeStyle = ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.lineCap = 'round';
    var rotors = [[0.6, -0.32, 0.3], [0.95, -0.14, 0.42]];        // far pair, near pair: x, y, radius
    ctx.beginPath();
    [-1, 1].forEach(function (d) {
      ctx.moveTo(d * 0.2 * u, -0.05 * u); ctx.lineTo(d * 0.6 * u, -0.28 * u);
      ctx.moveTo(d * 0.25 * u, 0); ctx.lineTo(d * 0.95 * u, -0.1 * u);
      ctx.moveTo(d * 0.2 * u, 0.12 * u); ctx.lineTo(d * 0.3 * u, 0.42 * u);
      ctx.moveTo(d * 0.16 * u, 0.42 * u); ctx.lineTo(d * 0.44 * u, 0.42 * u);
    });
    ctx.stroke();
    ctx.fillRect(-0.3 * u, -0.13 * u, 0.6 * u, 0.27 * u);
    ctx.fillStyle = COL.l;
    ctx.beginPath(); ctx.arc(0, 0.22 * u, 0.1 * u, 0, TAU); ctx.fill();
    ctx.lineWidth = Math.max(1, u * 0.04);
    rotors.forEach(function (r, q) {
      [-1, 1].forEach(function (d) {
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 40 + q * 2 + d);
        ctx.beginPath(); ctx.ellipse(d * r[0] * u, r[1] * u, r[2] * u, r[2] * u * 0.17, 0, 0, TAU); ctx.stroke();
      });
    });
    ctx.restore();
  }

  // x0/v: start and speed across the width for moving actors; x: fixed position for standing ones.
  var ACTORS = [
    { act: 'walking', x0: 0.3, v: 0.012, size: 0.17, y: 0.44, dir: -1, conf: '0.88' },
    { act: 'stop', x: 0.075, size: 0.25, y: 0.7, conf: '0.94' },
    { act: 'waving', x: 0.88, size: 0.3, y: 0.82, conf: '0.96' },
    { act: 'walking', x0: 0.05, v: 0.022, size: 0.34, y: 0.95, dir: 1, conf: '0.97' },
    { act: 'cycling', x0: 0.7, v: 0.05, size: 0.33, y: 0.955, dir: -1, conf: '0.95' }
  ];
  // centre, range and speed of each drone's path, as fractions of the canvas
  var DRONES = [
    { cx: 0.76, cy: 0.2, ax: 0.14, ay: 0.07, f: 0.09, size: 0.05, ph: 0 },
    { cx: 0.16, cy: 0.24, ax: 0.09, ay: 0.05, f: 0.07, size: 0.03, ph: 2 }
  ];

  var SCENES = {
    // Transparent backdrop for the hero: drones overhead and people whose pose and action are detected.
    hero: function (ctx, w, h, t) {
      DRONES.forEach(function (d) {
        var a = t * d.f * TAU + d.ph, u = Math.min(h * d.size, w * 0.05);
        drawDrone(ctx, w * (d.cx + d.ax * Math.sin(a)), h * (d.cy + d.ay * Math.sin(a * 1.7 + 1)) + u * 0.15 * Math.sin(t * 2.3 + d.ph),
          u, t, 0.14 * Math.cos(a));
      });
      ACTORS.forEach(function (k) {
        var s = Math.min(h * k.size, w * 0.36), dir = k.dir || 1, y = h * k.y, x, pose, extra = [];
        if (k.x != null) {
          x = k.x * w;
          pose = standPose(t + k.x * 10, k.act);
        } else {
          x = ((((k.x0 + k.v * t * dir) % 1.3) + 1.3) % 1.3 - 0.15) * w;
          if (k.act === 'cycling') {
            var roll = (x * dir) / (BIKE.wheel * s);
            drawBike(ctx, x, y, s, dir, roll);
            pose = cyclePose(-roll / 2.5);
            extra = [{ x: -BIKE.base - BIKE.wheel, y: 0 }, { x: BIKE.base + BIKE.wheel, y: 0 }];
          } else {
            pose = walkPose(((x * dir) / (0.96 * s)) * TAU);
          }
        }
        drawSkeleton(ctx, pose, { ox: x, oy: y, s: s, flipY: true, dir: dir, alpha: 0.75 });

        // bounding box around the keypoints, with the detected action
        var xs = [], ys = [];
        Object.keys(pose).map(function (j) { return pose[j]; }).concat(extra).forEach(function (pt) { xs.push(x + dir * pt.x * s); ys.push(y - pt.y * s); });
        var pad = s * 0.08, bx = Math.min.apply(null, xs) - pad, by = Math.min.apply(null, ys) - pad;
        var bw = Math.max.apply(null, xs) + pad - bx, bh = Math.max.apply(null, ys) + pad * 0.5 - by, c = s * 0.1;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(function (q) {
          ctx.moveTo(q[0] + q[2] * c, q[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0], q[1] + q[3] * c);
        });
        ctx.stroke();
        ctx.restore();
        label(ctx, k.act + ' ' + k.conf, bx, by - 6, Math.max(10, s * 0.07), 0.7, 'left');
      });
    },

    // One observed pose followed by fading forecast poses.
    forecast: function (ctx, w, h, t) {
      backdrop(ctx, w, h);
      var s = Math.min(h * 0.5, w * 0.36);
      var stepPhase = 1.6, dx = (stepPhase / TAU) * 0.96 * s;
      var n = 4, ground = h * 0.62, x0 = w / 2 - (n * dx) / 2, p = t * 2.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.moveTo(w * 0.06, ground + 2); ctx.lineTo(w * 0.94, ground + 2); ctx.stroke();
      for (var k = n; k >= 0; k--) {
        var x = x0 + k * dx;
        drawSkeleton(ctx, walkPose(p + k * stepPhase), {
          ox: x, oy: ground, s: s, flipY: true,
          alpha: k === 0 ? 1 : 0.62 - k * 0.11,
          dash: k === 0 ? null : [s * 0.03, s * 0.035],
          mono: k === 0 ? null : '#9fe9ff'
        });
        label(ctx, k === 0 ? 't' : 't+' + k, x, ground + s * 0.14, Math.max(10, s * 0.085), k === 0 ? 0.9 : 0.55);
      }
      label(ctx, 'observed', x0, ground - s * 1.1, Math.max(10, s * 0.08), 0.85);
      label(ctx, 'forecast', x0 + (n + 1) * dx / 2 + dx / 2, ground - s * 1.1, Math.max(10, s * 0.08), 0.55);
    },

    // Left: brain slices with a lesion and MRSI voxel overlay, looping. Right: the voxels as points in
    // star coordinates, one axis per metabolite. The axes are scaled one after another, which pulls the
    // tumour and its vicinity away from grey and white matter; then everything resets and repeats.
    mrsi: function (ctx, w, h, t, st) {
      backdrop(ctx, w, h);
      var N = MRSI.slices, n = MRSI.grid, D = MRSI.mets.length, full = st.detailed;
      var z = Math.round((1 - Math.abs(((t * 0.11) % 1) * 2 - 1)) * (N - 1));   // up and down through the slices
      var s = Math.round(full ? Math.min(h * 0.84, w * 0.46) : Math.min(h * 0.6, w * 0.42));
      var x0 = Math.round(w * 0.04), y0 = Math.round(full ? (h - s) / 2 : h * 0.05);
      var cell = (s * (1 - 2 * MRSI.box)) / n, gx = x0 + s * MRSI.box, gy = y0 + s * MRSI.box;

      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(mrsiSlice(z), x0, y0, s, s);

      // voxel overlay
      for (var i = 0; i < n; i++) {
        for (var j = 0; j < n; j++) {
          var v = mrsiVoxel(i, j, z);
          if (v.out) continue;
          if (v.cls.fill) {
            ctx.globalAlpha = 0.2 + 0.3 * v.tau;
            ctx.fillStyle = v.cls.col;
            ctx.fillRect(gx + i * cell, gy + j * cell, cell, cell);
            ctx.globalAlpha = 1;
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(gx + i * cell + 0.5, gy + j * cell + 0.5, cell, cell);
        }
      }
      ctx.fillStyle = '#e8d44d';
      ctx.font = Math.max(9, s * 0.045) + 'px ui-monospace, Menlo, Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Slice ' + (z + 1) + '/' + N, x0 + s * 0.03, y0 + s - s * 0.035);

      // axis scales over one cycle: hold at 1, scale the axes one by one, hold, reset
      var HOLD0 = 1.5, STEP = 0.7, HOLD1 = 3.5, RESET = 1.2, scaling = D * STEP;
      var tc = t % (HOLD0 + scaling + HOLD1 + RESET), active = -1;
      var scale = MRSI.mets.map(function (m, k) {
        var e = (tc - HOLD0 - k * STEP) / STEP;
        if (tc > HOLD0 + scaling + HOLD1) e = 1 - (tc - HOLD0 - scaling - HOLD1) / RESET;
        else if (e > 0 && e < 1) active = k;
        e = Math.max(0, Math.min(1, e));
        return 1 + (m[4] - 1) * e * e * (3 - 2 * e);
      });

      var ts = Math.max(9, s * 0.045);
      var x1 = x0 + s + (full ? 36 : 14), x2 = w - Math.round(w * 0.04), top = y0, bottom = y0 + s - (full ? ts * 3.6 : 0);
      var cx = (x1 + x2) / 2, cy = (top + bottom) / 2;
      var U = (Math.min(x2 - x1, bottom - top) / 2 - (full ? ts * 1.6 : 4)) / 1.4;     // length of an axis at scale 1

      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, U, 0, TAU); ctx.stroke();
      var axes = MRSI.mets.map(function (m, k) {
        var a = (k / D) * TAU - Math.PI / 2;
        return { x: Math.cos(a), y: Math.sin(a) };
      });
      axes.forEach(function (a, k) {
        var col = 'hsl(' + Math.round((k / D) * 360) + ',75%,68%)', on = k === active;
        var tx = cx + a.x * U * scale[k], ty = cy + a.y * U * scale[k];
        ctx.strokeStyle = col;
        ctx.globalAlpha = on ? 1 : 0.75;
        ctx.lineWidth = (full ? 1.5 : 1) * (on ? 2 : 1);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(tx, ty, (full ? 4.5 : 2.5) * (on ? 1.5 : 1), 0, TAU); ctx.fill();
        if (full) {
          var txt = MRSI.mets[k][0] + (Math.abs(scale[k] - 1) > 0.04 ? ' ×' + scale[k].toFixed(1) : '');
          ctx.font = (on ? '600 ' : '500 ') + ts * 0.8 + 'px "Space Grotesk", system-ui, sans-serif';
          ctx.textAlign = a.x > 0.3 ? 'left' : a.x < -0.3 ? 'right' : 'center';
          ctx.fillText(txt, tx + a.x * ts * 0.8, ty + a.y * ts * 0.9 + ts * 0.3);
        }
      });

      // projected voxels: the ones on the slices around the current one are highlighted
      var cloud = mrsiCloud(), sc = U * 0.8;
      [false, true].forEach(function (near) {
        cloud.forEach(function (pt) {
          if ((Math.abs(pt.z - z) <= 1) !== near) return;
          var qx = 0, qy = 0;
          for (var k = 0; k < D; k++) { qx += pt.x[k] * scale[k] * axes[k].x; qy += pt.x[k] * scale[k] * axes[k].y; }
          ctx.globalAlpha = near ? 1 : 0.4;
          ctx.fillStyle = pt.col;
          ctx.beginPath();
          ctx.arc(cx + qx * sc, cy + qy * sc, (full ? 2.6 : 1.5) * (near ? 1.5 : 1), 0, TAU);
          ctx.fill();
          if (near) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.75; ctx.stroke(); }
        });
      });
      ctx.globalAlpha = 1;

      if (full) {
        ['tumour', 'vicinity', 'grey', 'white'].forEach(function (c, q) {
          var cl = MRSI.cls[c], lx = cx - ts * 7.2 + (q % 2) * ts * 7.8, ly = bottom + ts * 0.9 + Math.floor(q / 2) * ts * 1.4;
          ctx.fillStyle = cl.col;
          ctx.beginPath(); ctx.arc(lx + ts * 0.35, ly + ts * 0.6, ts * 0.35, 0, TAU); ctx.fill();
          label(ctx, cl.name, lx + ts, ly + ts, ts * 0.85, 0.85, 'left');
        });
      }
    }
  };
  SCENES.mrsi.still = 20.45;   // time shown when motion is reduced: a mid slice, axes fully scaled

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Draws `scene` into `canvas`, animating only while it is on screen. Returns a stop function.
  // opts.detailed asks scenes that support it for their larger layout with labels and legend.
  function mount(canvas, scene, opts) {
    var draw = SCENES[scene];
    if (!draw) return function () {};
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, raf = 0, visible = false, stopped = false;
    var state = { detailed: !!(opts && opts.detailed) };

    function paint(now) {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h, reduceMotion.matches ? (draw.still || 2.4) : now / 1000, state);
    }
    function loop(now) {
      raf = 0;
      if (stopped) return;
      paint(now);
      if (visible && !reduceMotion.matches) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && !stopped) raf = requestAnimationFrame(loop); }
    function resize() {
      var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      kick();
    }

    var ro = new ResizeObserver(resize);
    var io = new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) kick();
    });
    ro.observe(canvas);
    io.observe(canvas);

    return function () {
      stopped = true;
      ro.disconnect(); io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }

  window.Visuals = { mount: mount };
})();
