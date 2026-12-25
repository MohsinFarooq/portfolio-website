(function () {
  let INK, LILAC, SAFFRON, PAPER, PLUM, MID, FLOOR, GROUND, LOW, PLATE;
  const use = c => { INK = c.ink; LILAC = c.main; SAFFRON = c.warm; PAPER = c.paper; PLUM = c.raise; MID = c.mid; FLOOR = c.floor; GROUND = c.ground; LOW = c.low; PLATE = c.plate; };
  use({ ink: '#0A1113', main: '#8FE0D0', warm: '#FFB073', paper: '#EDF2F0', raise: '#16252A', mid: '#4E8F8A', floor: '#22383D', ground: '#2c4a50', low: '#2D4A4F', plate: '#1A2C31' });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const FONT = '"Instrument Sans", Arial, sans-serif';

  let R, RW = 1, RH = 1;
  function shared() {
    if (R !== undefined) return R;
    try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.outputEncoding = THREE.sRGBEncoding; R.setPixelRatio(1); R.setScissorTest(true); } catch (e) { R = null; }
    return R;
  }
  function grow(w, h) { if (w > RW || h > RH) { RW = Math.ceil(Math.max(w, RW)); RH = Math.ceil(Math.max(h, RH)); R.setSize(RW, RH, false); } }

  function mount(canvas, fov, build) {
    const T = THREE;
    T.ColorManagement.legacyMode = false;
    const r = shared(), g2 = canvas.getContext('2d');
    if (!r) return { dispose() {}, select() {}, flip() {} };
    const DPR = Math.min(devicePixelRatio || 1, 2);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, 1, 0.1, 200);
    const ptr = { x: 0, y: 0 };
    const ctx = { T, scene, camera, canvas, ptr, w: 1, h: 1, dirty: true };
    const api = build(ctx);
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      ctx.w = w; ctx.h = h;
      canvas.width = w * DPR; canvas.height = h * DPR; grow(w * DPR, h * DPR); camera.aspect = w / h; camera.updateProjectionMatrix();
      if (api.resize) api.resize(w / h);
      ctx.dirty = true;
    };
    const ro = new ResizeObserver(size); ro.observe(canvas); size();
    let seen = true, raf = 0, last = 0, dead = false;
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); io.observe(canvas);
    const move = e => {
      const b = canvas.getBoundingClientRect();
      ptr.x = Math.max(-1.5, Math.min(1.5, ((e.clientX - b.left) / b.width) * 2 - 1));
      ptr.y = Math.max(-1.5, Math.min(1.5, 1 - ((e.clientY - b.top) / b.height) * 2));
    };
    addEventListener('pointermove', move, { passive: true });
    const loop = t => {
      if (dead) return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
      if (!seen) return;
      if (api.tick(t / 1000, dt, reduce.matches) === false) return;
      paint();
      if (api.after) api.after();
    };
    const paint = () => {
      const W = canvas.width, H = canvas.height, d = r.domElement;
      r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.clear(); r.render(scene, camera);
      g2.clearRect(0, 0, W, H); g2.drawImage(d, 0, d.height - H, W, H, 0, 0, W, H);
    };
    raf = requestAnimationFrame(loop);
    api.dispose = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); };
    return api;
  }

  function lights(T, scene) {
    scene.add(new T.HemisphereLight('#ffffff', GROUND, 0.75));
    const d = new T.DirectionalLight('#ffffff', 0.75); d.position.set(-4, 6, 8); scene.add(d);
  }
  function rounded(T, w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function face(T, w, h, r) {
    const g = new T.ShapeGeometry(rounded(T, w, h, r), 12), p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  function tex(T, w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const go = () => { x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
    go();
    Promise.all([document.fonts.load('600 60px "Instrument Sans"'), document.fonts.load('500 40px "Instrument Sans"')]).then(go, () => {});
    t.redraw = go;
    return t;
  }
  function type(x, weight, px, wide) { x.font = weight + ' ' + px + 'px ' + FONT; if ('letterSpacing' in x) x.letterSpacing = wide ? (-px * 0.03) + 'px' : '0px'; }

  /* Lanyard badge: verlet strap, draggable card, tap to flip */
  function badge(canvas, o) {
    o = o || {};
    return mount(canvas, 28, ({ T, scene, camera, ptr }) => {
      lights(T, scene);
      const W = 2.5, H = 3.55, OFF = H / 2 + 0.28;
      let photo = null;
      const front = tex(T, 750, 1065, (x, w, h) => {
        x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
        const px = 48, py = 130, pw = w - 96, ph = 640;
        x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 28); x.clip();
        x.fillStyle = LILAC; x.fillRect(px, py, pw, ph);
        if (photo) { const s = Math.max(pw / photo.width, ph / photo.height) * 1.1; x.drawImage(photo, px + (pw - photo.width * s) / 2, py + (ph - photo.height * s) * 0.92, photo.width * s, photo.height * s); }
        x.restore();
        x.fillStyle = INK; type(x, 600, 84, true); x.fillText('Mohsin Farooq', 46, 880);
        x.fillStyle = '#3C5256'; type(x, 500, 42, false); x.fillText('Software Developer', 48, 952);
      });
      const back = tex(T, 750, 1065, (x, w, h) => {
        x.fillStyle = PLUM; x.fillRect(0, 0, w, h);
        x.lineWidth = 3;
        for (let i = 0; i < 17; i++) { x.strokeStyle = i < 3 ? SAFFRON : LILAC; x.globalAlpha = i < 3 ? 1 : 0.85 - i * 0.04; x.beginPath(); for (let a = 0; a <= 180; a++) { const t = a / 180 * Math.PI * 2, q = 16 + i * 29 + Math.sin(t * 3 + i * 0.25) * i * 2.6 + Math.cos(t * 2 - i * 0.15) * i * 3.4; x.lineTo(w * 0.56 + Math.cos(t) * q, h * 0.4 + Math.sin(t) * q * 0.82); } x.stroke(); }
        x.globalAlpha = 1; x.fillStyle = PLUM; x.fillRect(0, 800, w, 265);
        x.fillStyle = PAPER; type(x, 600, 58, true); x.fillText('Srinagar, Kashmir', 48, 900);
        x.fillStyle = LILAC; type(x, 500, 38, false); x.fillText('34.08° N, 74.80° E', 48, 962);
      });
      if (o.photo) fetch(o.photo).then(r => r.blob()).then(createImageBitmap).then(b => { photo = b; front.redraw(); }).catch(() => {});

      const card = new T.Group(), body = new T.Group(); card.add(body); scene.add(card);
      const slab = new T.ExtrudeGeometry(rounded(T, W, H, 0.2), { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 12 });
      slab.translate(0, 0, -0.03);
      body.add(new T.Mesh(slab, new T.MeshStandardMaterial({ color: PAPER, roughness: 0.35 })));
      const f = new T.Mesh(face(T, W, H, 0.2), new T.MeshStandardMaterial({ map: front, roughness: 0.42 })); f.position.z = 0.064; body.add(f);
      const b = new T.Mesh(face(T, W, H, 0.2), new T.MeshStandardMaterial({ map: back, roughness: 0.42 })); b.position.z = -0.064; b.rotation.y = Math.PI; body.add(b);
      [1, -1].forEach(s => { const m = new T.Mesh(face(T, 0.62, 0.13, 0.064), new T.MeshBasicMaterial({ color: INK })); m.position.set(0, H / 2 - 0.2, 0.068 * s); if (s < 0) m.rotation.y = Math.PI; body.add(m); });
      const metal = new T.MeshStandardMaterial({ color: '#D5DBDC', roughness: 0.25, metalness: 0.35 });
      const ring = new T.Mesh(new T.TorusGeometry(0.17, 0.035, 12, 32), metal); ring.position.y = H / 2 - 0.06; card.add(ring);
      const clip = new T.Mesh(new T.BoxGeometry(0.46, 0.2, 0.12), metal); clip.position.y = H / 2 + 0.2; card.add(clip);
      const band = tex(T, 1024, 128, (x, w, h) => { x.fillStyle = LILAC; x.fillRect(0, 0, w, h); x.fillStyle = INK; type(x, 600, 60, false); x.textBaseline = 'middle'; x.fillText('Mohsin Farooq', 60, h / 2 + 4); x.textBaseline = 'alphabetic'; });
      band.wrapS = T.RepeatWrapping;
      const M = 48, bg = new T.BufferGeometry(), bp = new Float32Array((M + 1) * 6), bu = new Float32Array((M + 1) * 4), bi = [];
      for (let i = 0; i <= M; i++) { bu.set([i / M * 1.15 + 0.35, 1, i / M * 1.15 + 0.35, 0], i * 4); if (i < M) bi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      bg.setAttribute('position', new T.BufferAttribute(bp, 3)); bg.setAttribute('uv', new T.BufferAttribute(bu, 2)); bg.setIndex(bi);
      const strap = new T.Mesh(bg, new T.MeshBasicMaterial({ map: band, side: T.DoubleSide })); strap.frustumCulled = false; scene.add(strap);

      /* An elastic strap: the clip point springs back to its resting place, and the card swings below it. */
      let U = 80, w = 1, h = 1, ready = false, held = null, down = null, spin = 0, target = 0, sv = 0, lastKey = '';
      const A = { x: 0, y: 0 }, rest = { x: 0, y: 0 }, P = { x: 0, y: 0, vx: 0, vy: 0 }; let L = 2, th = 0, tv = 0;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), el = o.handle;
      const world = e => { const q = canvas.getBoundingClientRect(); return { x: (e.clientX - q.left - w / 2) / U, y: (h / 2 - (e.clientY - q.top)) / U }; };
      const centre = () => ({ x: P.x + OFF * Math.sin(th), y: P.y - OFF * Math.cos(th) });
      if (el) {
        el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); const q = world(e), c = centre(), dx = q.x - c.x, dy = q.y - c.y; held = { x: q.x, y: q.y, lx: dx * Math.cos(th) + dy * Math.sin(th), ly: -dx * Math.sin(th) + dy * Math.cos(th) }; down = { x: e.clientX, y: e.clientY }; el.style.cursor = 'grabbing'; });
        el.addEventListener('pointermove', e => { if (!held) return; const q = world(e), mx = w / 2 / U - 1.5, my = h / 2 / U; held.x = clamp(q.x, -mx, mx); held.y = clamp(q.y, -my + 2, my - 1.2); });
        const up = e => { if (!held) return; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) target += Math.PI; held = null; el.style.cursor = 'grab'; };
        el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); target += Math.PI; } });
      }
      const step = dt => {
        if (held) {
          const goal = Math.atan2(held.x - A.x, A.y - held.y); tv += (Math.sin(goal - th) * 260 - tv * 26) * dt; th += tv * dt;
          const cx = held.x - (held.lx * Math.cos(th) - held.ly * Math.sin(th)), cy = held.y - (held.lx * Math.sin(th) + held.ly * Math.cos(th));
          const px = cx - OFF * Math.sin(th), py = cy + OFF * Math.cos(th), k = 1 - Math.exp(-28 * dt); P.x += (px - P.x) * k; P.y += (py - P.y) * k; P.vx = P.vy = 0; return;
        }
        const dx = P.x - rest.x, dy = P.y - rest.y, ky = dy > 0 ? 260 : 95, ax = -58 * dx - 2.1 * P.vx, ay = -ky * dy - 3 * P.vy;
        P.vx += ax * dt; P.vy += ay * dt; P.x += P.vx * dt; P.y += P.vy * dt;
        const c = P.x + OFF * Math.sin(th), wall = w / 2 / U - (w < 600 ? 1.35 : 1.75); if (Math.abs(c) > wall) { P.x -= c - Math.sign(c) * wall; if (P.vx * c > 0) P.vx *= -0.45; }
        tv += (-46 * Math.sin(th) - clamp(ax, -70, 70) * 0.42 * Math.cos(th) - 2.4 * tv) * dt; th += tv * dt;
      };
      const c1 = new T.Vector2(), c2 = new T.Vector2();
      return {
        flip() { target += Math.PI; },
        probe() { return { x: P.x, y: P.y, th, rest, U, w, h }; },
        resize() {
          w = canvas.clientWidth; h = canvas.clientHeight; const slim = w <= 1060; U = w < 600 ? 64 : slim ? 74 : 84; L = w < 600 ? 1.55 : slim ? 1.5 : 1.75;
          camera.position.z = h / U / 2 / Math.tan(14 * Math.PI / 180); A.x = ((slim ? 0.5 : 0.775) - 0.5) * w / U; A.y = h / 2 / U + 0.05; rest.x = A.x; rest.y = A.y - L;
          if (!ready || !held) { P.x = rest.x; P.y = rest.y + (ready || reduce.matches ? 0 : 1.6); P.vx = P.vy = 0; if (!ready && !reduce.matches) { P.x += 0.9; th = 0.25; } }
          ready = true; lastKey = '';
        },
        tick(t, dt, calm) {
          if (calm && !held) { P.x = rest.x; P.y = rest.y; th = 0; spin = target; } else { for (let i = 0; i < 8; i++) step(dt / 8); sv += ((target - spin) * 60 - sv * 9) * dt; spin += sv * dt; }
          const tilt = calm ? 0 : ptr.x * 0.2, nod = calm ? 0 : -ptr.y * 0.07, key = [P.x, P.y, th, spin, tilt, nod].map(v => v.toFixed(3)).join();
          if (key === lastKey && t % 1 > 0.05) return false; lastKey = key;
          const c = centre(); card.position.set(c.x, c.y, 0); card.rotation.z = th;
          body.rotation.y += (spin + tilt - body.rotation.y) * (calm ? 1 : 0.35); body.rotation.x = nod;
          const dx = P.x - A.x, dy = P.y - A.y, d = Math.hypot(dx, dy) || 1e-3, pull = clamp((d - L) / L + 0.35, 0, 1), slack = Math.max(0, L - d), side = clamp(-P.vx * 0.03, -0.5, 0.5) + Math.sqrt(slack * L) * 0.55, r = d * 0.36;
          let ux = (dx / d) * pull, uy = (dy / d) * pull - (1 - pull); const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
          c1.set(A.x + ux * r + side, A.y + uy * r); c2.set(P.x - Math.sin(th) * r + side, P.y + Math.cos(th) * r);
          const at = s => { const q = 1 - s; return [q * q * q * A.x + 3 * q * q * s * c1.x + 3 * q * s * s * c2.x + s * s * s * P.x, q * q * q * A.y + 3 * q * q * s * c1.y + 3 * q * s * s * c2.y + s * s * s * P.y]; };
          const hw = 0.18 * Math.max(0.5, Math.sqrt(L / Math.max(L, d)));
          for (let i = 0; i <= M; i++) { const a = at(Math.max(0, i - 0.5) / M), e = at(Math.min(M, i + 0.5) / M), q = at(i / M); let tx = e[0] - a[0], ty = e[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; bp.set([q[0] - ty * hw, q[1] + tx * hw, -0.02, q[0] + ty * hw, q[1] - tx * hw, -0.02], i * 6); }
          bg.attributes.position.needsUpdate = true;
          if (el) { el.style.width = W * U + 'px'; el.style.height = H * U + 'px'; el.style.transform = `translate(${w / 2 + (c.x - W / 2) * U}px, ${h / 2 - (c.y + H / 2) * U}px) rotate(${-th}rad)`; }
        }
      };
    });
  }


  /* Contour-line mountains */
  const PEAKS = [[-4.6, -1.2, 1.7, 2.1], [-1.4, -2.6, 2.7, 1.7], [1.7, -1.5, 3.7, 1.75], [4.9, -2.4, 2.4, 2], [3.3, 1.5, 1.2, 1.5], [-2.7, 1.5, 1.1, 1.7], [7.2, 0.2, 1.5, 1.8], [-7.4, -1.9, 1.9, 1.9]];
  function height(x, z) {
    let h = 0;
    for (const p of PEAKS) { const d = Math.hypot(x - p[0], z - p[1]) / p[3]; h += p[2] * Math.exp(-d * d * 1.1) * (1 + 0.14 * Math.min(1, d) * (Math.cos(Math.atan2(z - p[1], x - p[0]) * 5 + p[0]) - 1)); }
    return h + 0.13 * Math.sin(x * 1.7 + z) * Math.cos(z * 1.9 - x * 0.6);
  }
  function terrain(canvas, o) {
    o = o || {};
    return mount(canvas, 32, ({ T, scene, camera, ptr, ...c }) => {
      const nx = 170, nz = 90, X = 10.5, Z = 5, L = 26, pos = [], col = [];
      const lo = new T.Color(o.low || LOW), hi = new T.Color(o.high || LILAC), pk = new T.Color(o.peak || SAFFRON), k = new T.Color();
      const g = [];
      for (let j = 0; j <= nz; j++) { g.push([]); for (let i = 0; i <= nx; i++) g[j].push(height(-X + 2 * X * i / nx, -Z + 2 * Z * j / nz)); }
      for (let l = 0; l < L; l++) {
        const y = 0.1 + l * 0.145; k.copy(lo).lerp(hi, Math.min(1, l / 15)); if (y > 3.05) k.copy(pk);
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
          const q = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
          for (let e = 0; e < 4; e++) { const a = q[e], b = q[(e + 1) % 4]; if ((a < y) !== (b < y)) { const s = (y - a) / (b - a), A = P[e], B = P[(e + 1) % 4]; cut.push([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s]); } }
          for (let e = 0; e + 1 < cut.length; e += 2) for (const u of [cut[e], cut[e + 1]]) { pos.push(-X + 2 * X * u[0] / nx, y, -Z + 2 * Z * u[1] / nz); col.push(k.r, k.g, k.b); }
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const grp = new T.Group(); scene.add(grp);
      grp.add(new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true })));
      const marks = []; let done, walker, halo, path, at = reduce.matches ? 1 : 0, goal = o.stops ? o.stops[o.start || 0] : 1;
      if (o.trail) {
        const way = [[-6.4, 2.9], [-4.6, 2.2], [-2.6, 1.5], [-1.2, 0.7], [0.2, 0.1], [1, -0.7], [1.7, -1.45]].map(p => new T.Vector3(p[0], height(p[0], p[1]) + 0.06, p[1]));
        const cv = new T.CatmullRomCurve3(way), dense = cv.getPoints(160).map(p => { p.y = Math.max(p.y, height(p.x, p.z) + 0.06); return p; });
        const tube = r2 => new T.TubeGeometry(new T.CatmullRomCurve3(dense), 240, r2, 8);
        grp.add(new T.Mesh(tube(0.022), new T.MeshBasicMaterial({ color: MID }))); done = new T.Mesh(tube(0.045), new T.MeshBasicMaterial({ color: SAFFRON })); grp.add(done);
        walker = new T.Group(); walker.add(new T.Mesh(new T.SphereGeometry(0.17, 24, 24), new T.MeshBasicMaterial({ color: SAFFRON }))); halo = new T.Mesh(new T.SphereGeometry(0.17, 24, 24), new T.MeshBasicMaterial({ color: SAFFRON, transparent: true, opacity: 0.25 })); walker.add(halo); grp.add(walker); path = dense;
        (o.stops || [0, 1]).forEach(q => { const i = Math.round(q * 160), m = new T.Mesh(new T.SphereGeometry(0.105, 20, 20), new T.MeshBasicMaterial({ color: PAPER })); m.position.copy(dense[i]); grp.add(m); marks.push(m); });
      }
      const els = o.trail ? [...canvas.parentElement.querySelectorAll('[data-mark]')] : [], w = new T.Vector3();
      if (o.stops) {
        const near = e => { const b = canvas.getBoundingClientRect(); let best = -1, d = 44; marks.forEach((m, i) => { m.getWorldPosition(w).project(camera); const q = Math.hypot((w.x * 0.5 + 0.5) * b.width - (e.clientX - b.left), (0.5 - w.y * 0.5) * b.height - (e.clientY - b.top)); if (q < d) { d = q; best = i; } }); return best; };
        canvas.addEventListener('pointermove', e => { canvas.style.cursor = near(e) < 0 ? '' : 'pointer'; });
        canvas.addEventListener('click', e => { const i = near(e); if (i >= 0) { goal = o.stops[i]; if (o.onPick) o.onPick(i); } });
      }
      let ry = 0, rx = 0;
      return {
        resize(a) { const s = a < 1.5 ? 1.5 / a : 1, slim = o.trail && a < 1.5, x = slim ? -2 : o.trail ? -0.6 : 0; camera.position.set(x, slim ? 7 : 5.2, 12.5 * (slim ? 1.45 : Math.min(s, 1.45))); camera.lookAt(x, 1.1, 0); },
        tick(t, dt, calm) {
          ry += ((calm ? 0 : ptr.x * 0.12) - ry) * 0.05; rx += ((calm ? 0 : -ptr.y * 0.04) - rx) * 0.05;
          grp.rotation.y = ry + (calm ? 0 : Math.sin(t * 0.12) * 0.05); grp.rotation.x = rx;
          if (path) { at = calm ? goal : at + Math.max(-0.9 * dt, Math.min(0.9 * dt, (goal - at) * 3 * dt)); const q = at * 160, i = Math.min(159, Math.floor(q)); walker.position.lerpVectors(path[i], path[i + 1], q - i); done.geometry.setDrawRange(0, Math.floor(at * 240) * 48); halo.scale.setScalar(calm ? 1.6 : 1.7 + Math.sin(t * 3) * 0.35); }
        },
        select(i) { goal = o.stops[i]; }, where: () => at,
        after() { els.forEach(e => { if (!walker) return; walker.getWorldPosition(w).project(camera); e.style.left = Math.max(84, Math.min(canvas.clientWidth - 84, (w.x * 0.5 + 0.5) * canvas.clientWidth)) + 'px'; e.style.top = (0.5 - w.y * 0.5) * canvas.clientHeight + 'px'; }); }
      };
    });
  }

  /* The stack as four physical layers */
  /* The stack as a deck of cards: titles always show, the picked card comes to the front. */
  function deck(canvas, o) {
    return mount(canvas, 26, ({ T, scene, camera, ptr }) => {
      scene.add(new T.AmbientLight('#ffffff', 0.55)); const dl = new T.DirectionalLight('#ffffff', 0.5); dl.position.set(-2, 4, 9); scene.add(dl);
      const W = 5, H = 3.7, n = o.layers.length, grp = new T.Group(), TX = 1500, TY = 1110; scene.add(grp); grp.position.y = -0.95;
      const cols = [LILAC, SAFFRON, PAPER, MID], slab = new T.ExtrudeGeometry(rounded(T, W, H, 0.24), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 12 }); slab.translate(0, 0, -0.05);
      const cards = o.layers.map((l, i) => {
        const map = tex(T, TX, TY, (x, w, h) => {
          x.fillStyle = cols[i]; x.fillRect(0, 0, w, h); x.fillStyle = INK; type(x, 600, 100, true); x.fillText(l.name, 76, 150);
          const per = 3, cw = (w - 152) / per, rows = Math.ceil(l.items.length / per), rh = Math.min(300, (h - 230) / rows);
          l.items.forEach((it, k) => { const cx = 76 + (k % per) * cw, cy = 250 + Math.floor(k / per) * rh; x.save(); x.translate(cx, cy); x.scale(96 / it.v, 96 / it.v); it.p.forEach(p => x.fill(new Path2D(p))); x.restore(); type(x, 600, 58, false); x.fillText(it.n, cx, cy + 164); });
        });
        const g = new T.Group(), m = new T.Mesh(slab, new T.MeshStandardMaterial({ color: cols[i], roughness: 0.6 })), f = new T.Mesh(face(T, W, H, 0.24), new T.MeshBasicMaterial({ map })); f.position.z = 0.024; g.add(m, f); grp.add(g);
        return { g, i, a: null, b: null, t: 1, bump: 0, side: 0, x: 0, y: 0, dx: 0, dy: 0, hov: 0 };
      });
      let room = 1, lift = 2, order = cards.map(c => c.i), drag = null, over = -1; const slot = k => ({ x: 0, y: k * 0.8, z: -k * 0.55 });
      const go = (list, mover, side) => { order = list; order.forEach((i, k) => { const c = cards[i]; c.a = { x: c.g.position.x, y: c.g.position.y, z: c.g.position.z }; c.b = slot(k); c.t = 0; c.dx = c.dy = 0; c.bump = i === mover && !side ? 1 : 0; c.side = i === mover ? side || 0 : 0; }); };
      const pick = i => { if (order[0] !== i) go([i, ...order.filter(k => k !== i)], i, 0); };
      const start = o.start || 0; order = [start, ...order.filter(k => k !== start)]; order.forEach((i, k) => { const s = slot(k); cards[i].a = cards[i].b = s; });
      const ray = new T.Raycaster(), v = new T.Vector2(), unit = () => (Math.tan(13 * Math.PI / 180) * camera.position.z * 2) / canvas.clientHeight;
      const hit = e => { const q = canvas.getBoundingClientRect(); v.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(v, camera); const r = ray.intersectObjects(cards.map(c => c.g), true)[0]; return r ? cards.findIndex(c => c.g === r.object.parent) : -1; };
      canvas.addEventListener('pointerdown', e => { const i = hit(e); if (i < 0) return; drag = { i, x: e.clientX, y: e.clientY, far: 0 }; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', e => { if (!drag) { over = hit(e); canvas.style.cursor = over < 0 ? '' : over === order[0] ? 'grab' : 'pointer'; return; } const u = unit(), c = cards[drag.i]; drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); c.dx = Math.max(-room, Math.min(room, (e.clientX - drag.x) * u)); c.dy = -(e.clientY - drag.y) * u; canvas.style.cursor = 'grabbing'; });
      const up = () => { if (!drag) return; const c = cards[drag.i], i = drag.i, far = drag.far; drag = null; canvas.style.cursor = '';
        if (i !== order[0]) { pick(i); if (o.onPick) o.onPick(i); } else if (far > 70) { const s = c.dx < 0 ? -1 : 1; go([...order.slice(1), i], i, s); if (o.onPick) o.onPick(order[0]); } else go(order, -1, 0); };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { if (drag) { drag = null; go(order, -1, 0); } }); canvas.addEventListener('pointerleave', () => { over = -1; });
      const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      return {
        select: pick, front: () => order[0],
        resize() { const W0 = canvas.clientWidth, H0 = canvas.clientHeight, pad = Math.max(20, Math.min(88, innerWidth * 0.06)), ext = Math.max(0, -canvas.offsetTop - 40), U = Math.min((W0 - 2 * pad) / 5.7, (H0 - 80 - ext) / 6.9); grp.position.y = -0.95 - ext / 2 / U; lift = Math.min(2.6, (H0 + ext) / 2 / U - 2.3); camera.position.z = H0 / U / 2 / Math.tan(13 * Math.PI / 180); room = Math.max(0.3, W0 / 2 / U - 2.85); },
        tick(t, dt, calm) {
          cards.forEach(c => {
            c.t = calm ? 1 : Math.min(1, c.t + dt / 0.75); const k = ease(c.t), s = Math.sin(Math.PI * c.t), held = drag && drag.i === c.i;
            c.hov += ((over === c.i && c.i !== order[0] && !drag ? 1 : 0) - c.hov) * 0.18;
            c.g.position.set(c.a.x + (c.b.x - c.a.x) * k + c.side * s * room + (held ? c.dx : 0), c.a.y + (c.b.y - c.a.y) * k + (c.bump * lift + Math.abs(c.side) * 1.6) * s + c.hov * 0.22 + (held ? c.dy : 0), c.a.z + (c.b.z - c.a.z) * k + (held ? 0.15 : 0));
            c.g.rotation.z = (held ? -c.dx * 0.05 : 0) - c.side * s * 0.25;
          });
          const f = calm ? 0 : 1; grp.rotation.y += (f * (-0.12 + ptr.x * 0.13) - grp.rotation.y) * 0.08; grp.rotation.x += (f * -ptr.y * 0.06 - grp.rotation.x) * 0.08;
        }
      };
    });
  }

  /* Block pictures: every project and interest is drawn on the same 21 x 21 plate */
  const N21 = 21, dist = (x, y, a, b) => Math.hypot(x - a, y - b);
  const ART = {
    pitch(x, y) {
      if (y < 3 || y > 17) return ['f', 0.12];
      const box = (a, b, c, d) => x >= a && x <= b && y >= c && y <= d && (x === a || x === b || y === c || y === d);
      if (box(0, 20, 3, 17) || x === 10 || box(0, 4, 6, 14) || box(16, 20, 6, 14) || Math.abs(dist(x, y, 10, 10) - 3) < 0.5) return ['w', 0.3];
      return ['m', x % 4 < 2 ? 0.2 : 0.23];
    },
    weather(x, y) {
      const cloud = y <= 14 && (dist(x, y, 6, 12.2) < 3.2 || dist(x, y, 10, 10.2) < 3.9 || dist(x, y, 14, 12) < 3.1);
      if (cloud) return ['w', 0.85 + 0.25 * Math.max(0, 1 - dist(x, y, 10, 11) / 6)];
      const s = dist(x, y, 14, 6); if (s < 4) return ['a', 0.5 + 0.22 * (1 - s / 4)];
      const t = Math.atan2(y - 6, x - 14) / (Math.PI / 4); if (s > 4.9 && s < 6.6 && Math.abs(t - Math.round(t)) < 0.14) return ['a', 0.36];
      if (y > 15 && y < 20 && x > 3 && x < 17 && (x + (y > 17 ? 1 : 0)) % 3 === 0) return ['g', 0.4, 'rain'];
      return ['f', 0.12];
    },
    qr(x, y) {
      for (const [a, b] of [[0, 0], [14, 0], [0, 14]]) { const i = x - a, j = y - b; if (i >= -1 && i <= 7 && j >= -1 && j <= 7) { if (i < 0 || j < 0 || i > 6 || j > 6) return ['f', 0.12]; return i === 0 || j === 0 || i === 6 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5) ? ['a', 0.6] : ['f', 0.12]; } }
      const s = Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1; return s < 0.48 ? ['g', 0.28 + s * 0.6] : ['f', 0.12];
    },
    football(x, y) {
      const d = dist(x, y, 10, 10); if (d > 9.3) return ['f', 0.12];
      const h = 0.25 + Math.sqrt(Math.max(0, 1 - (d / 9.6) ** 2)) * 1.05; let dark = d < 2.7;
      for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * Math.PI * 2 / 5; if (dist(x, y, 10 + Math.cos(t) * 8, 10 + Math.sin(t) * 8) < 2.3) dark = true; const u = (x - 10) * Math.cos(t) + (y - 10) * Math.sin(t), v = Math.abs((y - 10) * Math.cos(t) - (x - 10) * Math.sin(t)); if (u > 0 && d < 6.5 && v < 0.55) dark = true; }
      return [dark ? 'm' : 'w', h];
    },
    book(x, y) {
      if (y < 4 || y > 16 || x < 1 || x > 19) return ['f', 0.12];
      if (x === 1 || x === 19 || y === 4 || y === 16 || x === 10) return ['a', 0.32];
      const k = x < 10 ? x - 2 : 18 - x, h = 0.45 + 0.4 * Math.sin((k + 1) / 9 * Math.PI * 0.75);
      return [y % 2 === 0 && k > 0 && k < 7 && !(y === 14 && k > 3) ? 'g' : 'w', h];
    },
    pen(x, y) {
      const u = (x - 5 + (14 - y)) / 2, v = Math.abs(x - 5 - (14 - y));
      if (u >= 0 && u <= 12 && v <= Math.min(2.2, u * 1.1 + 0.2) && x < 20 && y > 0) return [u < 1.3 ? 'g' : u < 3.2 ? 'w' : u > 10 ? 'w' : 'a', 0.55 + u * 0.05];
      if (y > 14 && x > 2 && x < 18 && Math.abs(y - 17 - 1.4 * Math.sin(x * 0.9)) < 0.75) return ['g', 0.32];
      return ['f', 0.12];
    },
    mail(x, y) {
      const d = dist(x, y, 17, 5); if (d < 2.3) return ['a', 0.6, 'bob']; if (d < 3.3 || x < 1 || x > 19 || y < 4 || y > 17) return ['f', 0.12];
      const e = 4.4 + (x <= 10 ? x - 1 : 19 - x) * 0.8; if (y <= e - 0.6) return ['g', 0.44]; if (y < e + 0.7) return ['m', 0.56];
      return ['w', 0.4];
    }
  };
  function blocks(canvas, o) {
    return mount(canvas, 28, ({ T, scene, camera, ptr }) => {
      lights(T, scene);
      const pal = { f: FLOOR, m: MID, w: PAPER, g: LILAC, a: SAFFRON }, cells = [], c = 0.156;
      for (let y = 0; y < N21; y++) for (let x = 0; x < N21; x++) { const q = ART[o.art](x, y); cells.push({ x, y, k: q[0], h: q[1], fx: q[2] }); }
      if (o.art === 'pitch') [[2, 10], [6, 6], [6, 14], [8, 10], [12, 7]].forEach((p, i) => { cells.push({ x: p[0], y: p[1], k: 'a', h: 0.85, move: i + 1 }); cells.push({ x: 20 - p[0], y: 20 - p[1], k: 'g', h: 0.85, move: -i - 1 }); });
      const m = new T.InstancedMesh(new T.BoxGeometry(c * 0.93, 1, c * 0.93), new T.MeshStandardMaterial({ roughness: 0.55 }), cells.length);
      cells.forEach((p, i) => m.setColorAt(i, new T.Color(pal[p.k])));
      m.frustumCulled = false;
      const base = new T.ExtrudeGeometry(rounded(T, 3.62, 3.62, 0.2), { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }); base.rotateX(-Math.PI / 2);
      const plate = new T.Mesh(base, new T.MeshStandardMaterial({ color: PLATE, roughness: 0.6 })); plate.position.y = -0.17;
      const g = new T.Group(); g.add(m, plate); scene.add(g);
      const ob = new T.Object3D(), ray = new T.Raycaster(), pl = new T.Plane(), up = new T.Vector3(), at = new T.Vector3(), org = new T.Vector3(); let on = 0, cx = 10, cy = 10;
      return {
        resize(a) { camera.position.set(0, 0, 11 * (a < 1 ? 1 / a : 1)); },
        tick(t, dt, calm) {
          const inside = !calm && Math.abs(ptr.x) < 1 && Math.abs(ptr.y) < 1;
          if (calm) t = 1;
          g.rotation.x += (0.92 - (inside ? ptr.y * 0.16 : 0) - g.rotation.x) * (calm ? 1 : 0.08);
          g.rotation.y += (-0.5 + (inside ? ptr.x * 0.3 : 0) - g.rotation.y) * (calm ? 1 : 0.08);
          g.position.y = -0.15; g.updateMatrixWorld();
          if (inside) { ray.setFromCamera(ptr, camera); up.set(0, 1, 0).transformDirection(g.matrixWorld); org.set(0, 0.4, 0).applyMatrix4(g.matrixWorld); pl.setFromNormalAndCoplanarPoint(up, org); if (ray.ray.intersectPlane(pl, at)) { g.worldToLocal(at); cx += (at.x / c + 10 - cx) * 0.2; cy += (at.z / c + 10 - cy) * 0.2; } }
          on += ((inside ? 1 : 0) - on) * 0.08;
          cells.forEach((p, i) => {
            let x = p.x, y = p.y, h = p.h;
            if (p.move) { const s = Math.abs(p.move); x += Math.sin(t * 0.6 + s * 1.9) * 1.3; y += Math.cos(t * 0.5 + s * 2.3 + (p.move < 0 ? 1 : 0)) * 1.1; }
            if (p.fx === 'rain') h = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.4 - p.y * 1.4 + p.x));
            if (p.fx === 'bob') h += 0.2 * Math.max(0, Math.sin(t * 2.2)) ** 2;
            const d = (x - cx) ** 2 + (y - cy) ** 2;
            h += on * 0.6 * Math.exp(-d / 7) + 0.03 * Math.sin(t * 1.3 + p.x * 0.4 + p.y * 0.3);
            ob.position.set((x - 10) * c, h / 2, (y - 10) * c); ob.scale.set(1, Math.max(0.05, h), 1); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix);
          });
          m.instanceMatrix.needsUpdate = true;
        }
      };
    });
  }

  /* Illustrated 3D avatars. They turn towards the pointer. */
  function avatar(canvas, o) {
    return mount(canvas, 24, ({ T, scene, camera, ptr }) => {
      lights(T, scene);
      const mat = (c, r) => new T.MeshStandardMaterial({ color: c, roughness: r || 0.6 }), skin = mat('#F0C29C'), hair = mat(o.hair), dark = mat('#172024', 0.35), top = mat(o.top);
      const add = (to, geo, m, p, s, q) => { const e = new T.Mesh(geo, m); if (p) e.position.set(...p); if (s) e.scale.set(...s); if (q) e.rotation.set(...q); to.add(e); return e; };
      const S = (r, a, b, c, d) => new T.SphereGeometry(r, 48, 36, a || 0, b || Math.PI * 2, c || 0, d || Math.PI);
      const body = new T.Group(), head = new T.Group(); scene.add(body, head);
      add(body, S(1), top, [0, -2.05, 0], [1.5, 1.05, 0.95]); add(body, new T.CylinderGeometry(0.3, 0.36, 0.7, 32), skin, [0, -1.0, 0]);
      add(body, new T.TorusGeometry(0.42, 0.1, 16, 40), top, [0, -1.12, 0], null, [Math.PI / 2, 0, 0]);
      add(head, S(1), skin, null, [0.8, 0.95, 0.84]);
      [-1, 1].forEach(k => { add(head, S(0.17), skin, [0.8 * k, -0.05, 0], [0.6, 1, 0.9]); add(head, S(0.075), dark, [0.28 * k, 0.05, 0.79], [1, 1.25, 0.6]); add(head, new T.CapsuleGeometry(0.032, 0.2, 6, 12), hair, [0.29 * k, 0.27, 0.8], null, [0.2, 0, Math.PI / 2 - 0.08 * k]); });
      add(head, S(0.12), skin, [0, -0.1, 0.84], [0.85, 1, 1]);
      add(head, new T.TorusGeometry(0.15, 0.025, 10, 24, Math.PI * 0.8), mat('#9C4F3D'), [0, -0.33, 0.78], [1, 0.75, 1], [0, 0, Math.PI * 1.1]);
      if (o.style === 'swept') {
        add(head, S(1, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.12, -0.1], [0.87, 0.98, 0.88], [-0.32, 0, 0]);
        [[-0.42, 0.78, 0.38, 0.33], [-0.05, 0.9, 0.44, 0.38], [0.35, 0.84, 0.38, 0.32]].forEach(p => add(head, S(p[3]), hair, [p[0], p[1], p[2]], [1.25, 0.7, 1], [0, 0, -0.2]));
        [-1, 1].forEach(k => { add(head, new T.TorusGeometry(0.21, 0.028, 12, 40), dark, [0.29 * k, 0.05, 0.86]); add(head, new T.CylinderGeometry(0.022, 0.022, 0.75, 8), dark, [0.66 * k, 0.08, 0.5], null, [Math.PI / 2 - 0.05, 0, 0.42 * k]); });
        add(head, new T.CylinderGeometry(0.022, 0.022, 0.18, 8), dark, [0, 0.08, 0.89], null, [0, 0, Math.PI / 2]);
      } else {
        add(head, S(1, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.1, -0.1], [0.88, 1.02, 0.9], [-0.3, 0, 0]);
        for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.72; add(head, S(0.2), hair, [Math.cos(a) * r, 0.88 - r * r * 0.5, Math.sin(a) * r * 0.85 - 0.02]); }
        const b = add(head, S(1, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), hair, [0, 0.02, 0.01], [0.85, 1.02, 0.88], [0.3, 0, 0]); b.material = mat(o.hair, 0.85);
        add(head, new T.CapsuleGeometry(0.05, 0.26, 6, 12), hair, [0, -0.235, 0.83], null, [0, 0, Math.PI / 2]);
      }
      let x = 0, y = 0; camera.position.set(0, -0.35, 9); camera.lookAt(0, -0.35, 0);
      return { tick(t, dt, calm) { x += ((calm ? 0.2 : ptr.x * 0.42) - x) * 0.07; y += ((calm ? 0 : -ptr.y * 0.16) - y) * 0.07; head.rotation.set(y, x, 0); body.rotation.y = x * 0.35; head.position.y = calm ? 0 : Math.sin(t * 1.1 + (o.phase || 0)) * 0.02; } };
    });
  }

  /* One set of objects (trophy, weather, QR tile) drawn in five styles: soft, glass, line, low, dots. */
  let studio = null;
  function object(canvas, o) {
    return mount(canvas, 26, ctx => {
      const { T, scene, camera, ptr } = ctx, st = o.style, R = shared(), V = T.Vector3;
      const lit = st === 'soft' || st === 'low', solid = lit;
      const C = { main: LILAC, warm: SAFFRON, paper: PAPER, mid: MID, tile: st === 'soft' || st === 'low' || st === 'line' ? PAPER : MID, mod: solid ? '#16292E' : LILAC, ring: solid ? '#16292E' : SAFFRON, core: SAFFRON };
      const root = new T.Group(), spin = new T.Group(); root.add(spin); scene.add(root);
      if (lit) {
        if (!studio) {
          const s = new T.Scene(); s.background = new T.Color('#1c2b2f');
          [[-5, 5, 4, 5, 3, 5], [6, 2, 3, 2, 6, 2.4], [0, -6, 2, 8, 2, 0.6], [1, 7, -3, 7, 2, 3]].forEach(([x, y, z, w, h, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
          const g = new T.PMREMGenerator(R); studio = g.fromScene(s, 0.04).texture;
        }
        R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
        scene.add(new T.HemisphereLight('#ffffff', GROUND, st === 'low' ? 0.55 : 0.5));
        const k = new T.DirectionalLight('#ffffff', st === 'low' ? 1 : 0.8); k.position.set(-3.5, 5, 6); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 18 }); k.shadow.radius = 5; k.shadow.normalBias = 0.04; scene.add(k);
      }
      const anim = [], uni = { uPtr: { value: new V(99, 99, 0) }, uIn: { value: reduce.matches ? 1 : 0 }, uPx: { value: 400 }, uPow: { value: 0 } }, occ = [], tubes = [];
      const mat4 = p => { const m = new T.Matrix4(), e = new T.Euler(...(p.r || [0, 0, 0])), s = p.s || [1, 1, 1]; return m.compose(new V(...(p.p || [0, 0, 0])), new T.Quaternion().setFromEuler(e), new V(...s)); };
      const flat = g => (g.index ? g.toNonIndexed() : g);
      const merge = gs => { const P = [], N = []; gs.forEach(g => { g = flat(g); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
      const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
      const depthOnly = off => new T.MeshBasicMaterial({ colorWrite: false, transparent: st === 'glass', polygonOffset: off > 0, polygonOffsetFactor: off, polygonOffsetUnits: off });
      const glass = (col, a) => new T.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color(col) }, a: { value: a } },
        vertexShader: 'varying vec3 n; varying vec3 v; varying vec3 q; void main(){ q = position; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
        fragmentShader: 'uniform vec3 c; uniform float a; varying vec3 n; varying vec3 v; varying vec3 q; void main(){ vec3 N = normalize(n); float d = abs(dot(N, v)); float f = pow(1.0 - d, 2.0); vec3 r = reflect(-v, N); float s = pow(max(dot(r, normalize(vec3(-0.5, 0.75, 0.6))), 0.0), 46.0) * 1.1; float w = smoothstep(0.5, 0.66, dot(r, normalize(vec3(0.75, 0.35, 0.55)))) * 0.16; float g = smoothstep(1.4, -1.6, q.x * 0.35 + q.y); float e = smoothstep(0.35, 1.0, f); vec3 k = c * (0.75 + 0.5 * g) + mix(c, vec3(1.0), 0.75) * (f * 0.7 + e * 0.6) + vec3(s + w); gl_FragColor = vec4(min(k, vec3(1.0)), clamp(a * (0.65 + 0.9 * g) + f * 0.6 + e * 0.3 + s + w, 0.0, 1.0));\n#include <encodings_fragment>\n }'
      });
      const dotMat = () => new T.ShaderMaterial({
        transparent: true, uniforms: uni,
        vertexShader: 'attribute vec3 seed; attribute vec3 tint; uniform vec3 uPtr; uniform float uIn; uniform float uPx; uniform float uPow; varying vec3 k; void main(){ float t = clamp(uIn * 1.6 - abs(seed.x) * 0.6, 0.0, 1.0); t = 1.0 - pow(1.0 - t, 3.0); vec4 w = modelMatrix * vec4(position + normal * 0.02, 1.0); w.xyz += seed * (1.0 - t) * vec3(1.2, 0.42, 1.0); vec2 q = w.xy - uPtr.xy; float l = length(q) + 0.001; float f = smoothstep(0.95, 0.0, l) * uPow; w.xy += q / l * f * 0.55 + seed.xy * f * 0.25; w.z += f * (0.5 + seed.z * 0.5); vec4 m = viewMatrix * w; vec3 N = normalize(normalMatrix * normal); k = tint * (0.5 + 0.6 * max(dot(N, normalize(vec3(-0.45, 0.6, 0.65))), 0.0)); gl_PointSize = (0.036 + 0.012 * seed.z) * uPx / -m.z * 2.2; gl_Position = projectionMatrix * m; }',
        fragmentShader: 'varying vec3 k; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(k, smoothstep(0.5, 0.36, d));\n#include <encodings_fragment>\n }'
      });
      /* d: { hi, low, lines, c, layer, a, n, skip } */
      const part = (node, d, pose) => {
        const M = mat4(pose || {}), col = C[d.c], base = (st === 'low' ? d.low || d.hi : d.hi)().applyMatrix4(M);
        if (st === 'soft') { const m = new T.Mesh(base, new T.MeshPhysicalMaterial({ color: col, roughness: 0.46, clearcoat: 0.5, clearcoatRoughness: 0.38, envMap: studio, envMapIntensity: 0.42, ...(d.mat || {}) })); m.castShadow = m.receiveShadow = true; node.add(m); return m; }
        if (st === 'low') {
          const g = flat(base), c = new T.Color(col), a = []; g.computeVertexNormals();
          for (let i = 0; i < g.attributes.position.count; i += 3) { const k = 0.86 + rnd() * 0.26; for (let j = 0; j < 3; j++) a.push(c.r * k, c.g * k, c.b * k); }
          g.setAttribute('color', new T.Float32BufferAttribute(a, 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.62, envMap: studio, envMapIntensity: 0.3 })); m.castShadow = m.receiveShadow = true; node.add(m);
        }
        if (st === 'glass') { const z = new T.Mesh(base, depthOnly(0)), m = new T.Mesh(base, glass(col, d.a || 0.2)); z.renderOrder = d.layer * 2; m.renderOrder = d.layer * 2 + 1; node.add(z, m); }
        if (st === 'line') {
          if (!d.bare) node.add(new T.Mesh(base, new T.MeshBasicMaterial({ color: INK, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })));
          const g = merge(d.lines().map(({ pts, closed }) => { const p = pts.map(q => q.clone().applyMatrix4(M)); return new T.TubeGeometry(new T.CatmullRomCurve3(p, !!closed, 'catmullrom', 0), p.length > 64 ? p.length : p.length > 12 ? 140 : p.length * 4, d.w || 0.0125, 4, !!closed); }));
          const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col })); node.add(m); tubes.push(m);
        }
        if (st === 'dots') {
          const g = flat(base), P = g.attributes.position, N = g.attributes.normal, sum = [], a = new V(), b = new V(), c = new V(); let tot = 0;
          for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); tot += b.cross(c).length() / 2; sum.push(tot); }
          const pos = [], nor = [], seed = [], tint = [], k = new T.Color(col), want = Math.round(tot * (d.n || 520)), q = new V(), w = new V();
          for (let i = 0; i < want; i++) {
            const x = rnd() * tot; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < x) lo = m + 1; else hi = m; }
            let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const j = lo * 3, s = 1 - u - v;
            q.fromBufferAttribute(P, j).multiplyScalar(s).add(a.fromBufferAttribute(P, j + 1).multiplyScalar(u)).add(b.fromBufferAttribute(P, j + 2).multiplyScalar(v));
            if (d.skip && d.skip(q)) continue;
            w.fromBufferAttribute(N, j).multiplyScalar(s).add(a.fromBufferAttribute(N, j + 1).multiplyScalar(u)).add(b.fromBufferAttribute(N, j + 2).multiplyScalar(v));
            pos.push(q.x, q.y, q.z); nor.push(w.x, w.y, w.z); seed.push(rnd() * 2 - 1, rnd() * 2 - 1, rnd()); tint.push(k.r, k.g, k.b);
          }
          const f = new T.BufferGeometry(); [['position', pos], ['normal', nor], ['seed', seed], ['tint', tint]].forEach(([n, v]) => f.setAttribute(n, new T.Float32BufferAttribute(v, 3)));
          const m = new T.Points(f, dotMat()); m.material.uniforms = uni; m.frustumCulled = false; m.renderOrder = 2; const z = new T.Mesh(base, depthOnly(3)); z.renderOrder = 1; occ.push(z); node.add(z, m);
        }
      };
      const node = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
      const vs = a => a.map(p => new T.Vector2(p[0], p[1]));
      const ringAt = (r, y, n = 56) => ({ closed: true, pts: Array.from({ length: n }, (_, i) => new V(Math.cos(i / n * 6.2832) * r, y, Math.sin(i / n * 6.2832) * r)) });
      const lathe = (pts, c, layer, x) => { const smooth = x && x.smooth ? new T.SplineCurve(vs(pts)).getPoints(64) : vs(pts), side = x && x.side || 8; return { c, layer, a: x && x.a, n: x && x.n, hi: () => new T.LatheGeometry(smooth, 64), low: () => new T.LatheGeometry(vs(x && x.few || pts), side), lines: () => [...(x && x.rings || pts.filter(p => p[0] > 0.02)).map(p => ringAt(p[0], p[1])), ...Array.from({ length: x && x.mer || 0 }, (_, i) => ({ pts: smooth.filter(p => p.x > 0.02).map(p => new V(Math.cos(i / x.mer * 6.2832) * p.x, p.y, Math.sin(i / x.mer * 6.2832) * p.x)) }))] }; };
      const ball = (r, c, layer, x) => ({ c, layer, ...x, hi: () => new T.SphereGeometry(r, 48, 32), low: () => new T.IcosahedronGeometry(r * 1.05, 1), lines: () => { const n = Math.max(3, Math.round(r * 8)); return [...Array.from({ length: n }, (_, i) => { const a = -1.5708 + (i + 1) / (n + 1) * 3.1416; return ringAt(r * Math.cos(a), r * Math.sin(a), 72); }), ...Array.from({ length: 6 }, (_, k) => ({ closed: true, pts: Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.2832, b = k / 6 * 3.1416; return new V(Math.cos(a) * Math.cos(b) * r, Math.sin(a) * r, Math.cos(a) * Math.sin(b) * r); }) }))]; } });
      const plate = (shape, depth, bevel, c, layer, x) => { const eo = b => ({ depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 14 }); return { c, layer, ...x, hi: () => { const g = new T.ExtrudeGeometry(shape, eo(bevel)); g.translate(0, 0, bevel); return g; }, low: () => new T.ExtrudeGeometry(x && x.lowShape || shape, { depth, bevelEnabled: false, curveSegments: 1 }), lines: () => [depth, ...(x && x.back ? [0] : [])].flatMap(z => [shape, ...shape.holes].map(s => { const p = s.getPoints(8); if (p[0].distanceTo(p[p.length - 1]) < 1e-4) p.pop(); return { closed: true, pts: p.map(q => new V(q.x, q.y, z)) }; })) }; };

      const make = {
        trophy() {
          const g = node(spin, 0, 0.08);
          part(g, lathe([[0, -1.72], [0.8, -1.72], [0.86, -1.66], [0.86, -1.3], [0.8, -1.24], [0, -1.24]], 'mid', 0, { a: 0.5, rings: [[0.86, -1.7], [0.86, -1.26], [0.6, -1.24]], n: 620 }));
          part(g, lathe([[0, -1.24], [0.55, -1.24], [0.5, -1.14], [0.2, -0.98], [0.15, -0.76], [0.22, -0.6], [0.34, -0.5], [0, -0.48]], 'warm', 1, { a: 0.45, rings: [[0.55, -1.22], [0.36, -1.08], [0.2, -0.96], [0.15, -0.78]], n: 700 }));
          [1, -1].forEach(s => part(g, { c: 'warm', layer: 1, a: 0.45, n: 760, hi: () => new T.TorusGeometry(0.46, 0.1, 20, 48, 3.7), low: () => new T.TorusGeometry(0.46, 0.115, 5, 8, 3.7), lines: () => [0, 1, 2, 3].map(k => ({ pts: Array.from({ length: 30 }, (_, i) => { const a = i / 29 * 3.7, r = 0.46 + 0.1 * Math.cos(k * 1.5708); return new V(Math.cos(a) * r, Math.sin(a) * r, 0.1 * Math.sin(k * 1.5708)); }) })) }, { p: [s * 1.12, 0.72, 0], r: [0, 0, s > 0 ? -1.85 : Math.PI - 1.85] }));
          part(g, lathe([[0, -0.56], [0.3, -0.54], [0.68, -0.24], [0.94, 0.25], [1.06, 0.85], [1.12, 1.42], [1.17, 1.5], [1.1, 1.55], [1.02, 1.48], [0.95, 0.85], [0.8, 0.3], [0.5, -0.1], [0, -0.28]], 'warm', 2, { smooth: true, side: 9, few: [[0, -0.56], [0.34, -0.52], [0.92, 0.2], [1.16, 1.52], [1, 1.46], [0.75, 0.25], [0, -0.25]], rings: [[0.44, -0.45], [0.68, -0.24], [0.83, 0], [0.94, 0.25], [1.01, 0.5], [1.05, 0.78], [1.08, 1.06], [1.11, 1.34], [1.17, 1.5], [1.03, 1.48]], mer: 12, a: 0.42 }));
          const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.21 : 0.44, a = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
          part(g, plate(s, 0.2, 0.05, 'paper', 3, { a: 0.7, n: 1500, w: 0.018 }), { p: [0, 0.68, 0.93], r: [-0.13, 0, 0] });
          anim.push((t, calm) => { g.position.y = 0.08 + (calm ? 0 : Math.sin(t * 1.3) * 0.06); });
        },
        weather() {
          const sun = node(spin, 0.95, 0.95, -0.75), rays = node(sun), cloud = node(spin, -0.05, 0.1), B = [[-0.98, -0.2, 0, 0.62], [-0.28, 0.2, 0, 0.88], [0.58, 0.02, 0.05, 0.72], [1.1, -0.28, 0, 0.52], [0.08, -0.32, 0.22, 0.6]];
          part(sun, ball(0.7, 'warm', 0, { a: 0.6, n: 640 }));
          for (let i = 0; i < 10; i++) part(rays, { c: 'warm', layer: 0, a: 0.5, n: 900, bare: true, hi: () => new T.CapsuleGeometry(0.065, 0.2, 8, 16), low: () => new T.ConeGeometry(0.11, 0.34, 4), lines: () => [{ pts: [new V(0, -0.15, 0), new V(0, 0.15, 0)] }], w: 0.03 }, { p: [Math.cos(i * 0.62832) * 1.02, Math.sin(i * 0.62832) * 1.02, 0], r: [0, 0, i * 0.62832 - 1.5708] });
          B.forEach((b, i) => part(cloud, ball(b[3], 'paper', 1, { a: 0.3, n: 560, skip: q => B.some((c, j) => j !== i && Math.hypot(q.x - c[0], q.y - c[1], q.z - c[2]) < c[3] - 0.01) }), { p: b.slice(0, 3) }));
          const drops = [-0.95, -0.35, 0.3, 0.9].map((x, i) => { const g = node(spin, x, -1.2, 0.1); part(g, lathe([[0, -0.2], [0.09, -0.185], [0.15, -0.11], [0.155, -0.03], [0.1, 0.1], [0.04, 0.22], [0, 0.3]], 'main', 2, { smooth: true, side: 5, few: [[0, -0.2], [0.16, -0.06], [0, 0.32]], rings: [[0.1, -0.17], [0.155, -0.07], [0.12, 0.05], [0.06, 0.17]], mer: 4, a: 0.6, n: 1500 })); return { g, i }; });
          anim.push((t, calm) => { rays.rotation.z = calm ? 0 : t * 0.25; cloud.position.y = 0.1 + (calm ? 0 : Math.sin(t * 1.2) * 0.05); drops.forEach(({ g, i }) => { const q = calm ? [0.3, 0.6, 0.4, 0.7][i] : (t * 0.55 + i * 0.37) % 1; g.position.y = -0.85 - q * 1.05; g.scale.setScalar(Math.max(0.001, Math.min(1, q * 6, (1 - q) * 5))); }); });
        },
        qrtile() {
          const g = node(spin), S = 3.1, cell = 0.2, at = i => (i - 6) * cell, rr = (w, r) => rounded(T, w, w, r), F = [[0, 0], [8, 0], [0, 8]];
          part(g, plate(rr(S, 0.34), 0.34, 0.08, 'tile', 0, { a: 0.4, n: 330, back: true, lowShape: rr(S, 0.3), w: 0.018 }), { p: [0, 0, -0.34] });
          const cells = []; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { if (F.some(f => x >= f[0] - 1 && x <= f[0] + 5 && y >= f[1] - 1 && y <= f[1] + 5)) continue; const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; if (h - Math.floor(h) < 0.6) cells.push([x, y]); }
          const one = plate(rr(0.175, 0.04), 0.1, 0.02, 'mod', 1), put = fn => () => merge(cells.map(([x, y]) => fn().translate(at(x), -at(y), 0)));
          part(g, { c: 'mod', layer: 1, a: 0.72, n: 900, hi: put(one.hi), low: put(one.low), lines: () => cells.map(([x, y]) => ({ closed: true, pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => new V(at(x) + p[0] * 0.078, -at(y) + p[1] * 0.078, 0.1)) })) });
          F.forEach(([x, y]) => { const s = rr(0.98, 0.2), h = new T.Path(rr(0.6, 0.1).getPoints(10).reverse()), p = { p: [at(x + 2), -at(y + 2), 0] }; s.holes.push(h); part(g, plate(s, 0.15, 0.035, 'ring', 1, { a: 0.6, n: 900, w: 0.016 }), p); part(g, plate(rr(0.34, 0.09), 0.17, 0.035, 'core', 1, { a: 0.8, n: 1300, w: 0.016 }), p); });
          const bar = node(g, 0, 0, 0.4); part(bar, { c: 'main', layer: 3, a: 0.75, bare: true, n: 1300, w: 0.03, hi: () => new T.CapsuleGeometry(0.05, 3.3, 8, 18), low: () => new T.CylinderGeometry(0.06, 0.06, 3.4, 5), lines: () => [{ pts: [new V(0, -1.7, 0), new V(0, 1.7, 0)] }] }, { r: [0, 0, 1.5708] });
          anim.push((t, calm) => { bar.position.y = calm ? 0.35 : Math.sin(t * 1.1) * 1.35; g.position.y = calm ? 0 : Math.sin(t * 1.3 + 1) * 0.05; });
        }
      };
      const tube = (pts, rad, c) => ({ c, hi: () => new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, rad, 10) });
      make.football = () => {
        const g = node(spin), A = new T.IcosahedronGeometry(1, 0).attributes.position, vv = [], F = [];
        for (let i = 0; i < A.count; i++) { const v = new V().fromBufferAttribute(A, i).normalize(); if (!vv.some(q => q.distanceTo(v) < 0.01)) vv.push(v); }
        for (let i = 0; i < A.count; i += 3) F.push({ n: new V().fromBufferAttribute(A, i).add(new V().fromBufferAttribute(A, i + 1)).add(new V().fromBufferAttribute(A, i + 2)).normalize(), h: 2.26728 });
        vv.forEach(n => F.push({ n, h: 2.32744, five: true }));
        const W = 1024, H = 512, cv = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }), cx = cv.map(c => c.getContext('2d')), im = cx.map(x => x.createImageData(W, H));
        const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), five = rgb(MID), six = rgb(PAPER), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const u = x / W * 6.28319, v = y / H * 3.14159, dx = -Math.cos(u) * Math.sin(v), dy = Math.cos(v), dz = Math.sin(u) * Math.sin(v); let a = -9, b = -9, f = null;
          for (const q of F) { const k = (dx * q.n.x + dy * q.n.y + dz * q.n.z) / q.h; if (k > a) { b = a; a = k; f = q; } else if (k > b) b = k; }
          const e = (a - b) * 2.3, t = 0.42 + 0.58 * sm(0.004, 0.022, e), c = f.five ? five : six, i = (y * W + x) * 4, p = 255 * sm(0, 0.09, e);
          for (let j = 0; j < 3; j++) { im[0].data[i + j] = c[j] * t; im[1].data[i + j] = p; } im[0].data[i + 3] = im[1].data[i + 3] = 255;
        }
        cx.forEach((x, i) => x.putImageData(im[i], 0, 0)); const [map, bump] = cv.map(c => { const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; }); map.encoding = T.sRGBEncoding;
        const ball2 = node(g); part(ball2, { c: 'paper', hi: () => new T.SphereGeometry(1.72, 72, 48), mat: { color: '#ffffff', map, bumpMap: bump, bumpScale: 0.05 } });
        ball2.rotation.set(0.5, 0.35, 0.2);
        anim.push((t, calm) => { ball2.rotation.y = 0.35 + (calm ? 0 : t * 0.35); g.position.y = calm ? 0 : Math.abs(Math.sin(t * 1.7)) * 0.22 - 0.1; });
      };
      make.book = () => {
        const g = node(spin); g.rotation.x = -0.72; const z = x => 0.13 + 0.2 * Math.sin(Math.min(1, x / 0.55) * 1.5708) - 0.1 * Math.max(0, x - 0.4), H = 2.2;
        [1, -1].forEach(s => {
          part(g, { c: 'warm', hi: () => plate(rounded(T, 1.76, 2.5, 0.14), 0.12, 0.05, 'warm', 0).hi() }, { p: [s * 0.87, 0, -0.13] });
          const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.58, 0); for (let i = 24; i >= 0; i--) sh.lineTo(1.58 * i / 24, z(1.58 * i / 24));
          part(g, { c: 'paper', hi: () => { const e = new T.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); e.translate(0, 0, -H / 2); e.rotateX(1.5708); if (s < 0) e.rotateZ(3.14159); return e; } });
          for (let k = 0; k < 5; k++) { const y = 0.72 - k * 0.34, e = k === 4 ? 0.95 : 1.36; part(g, tube(Array.from({ length: 14 }, (_, i) => { const x = 0.26 + (e - 0.26) * i / 13; return new V(s > 0 ? x : k === 4 ? x - 1.62 : -x, y, z(s > 0 ? x : k === 4 ? 1.62 - x : x) + 0.02); }), 0.034, k ? 'mid' : 'main')); }
        });
        part(g, { c: 'main', hi: () => plate(rounded(T, 0.2, 0.75, 0.05), 0.06, 0.02, 'main', 0).hi() }, { p: [0.55, -1.5, -0.02] });
        const leaf = node(g, 0, 0, 0.1); part(leaf, { c: 'paper', hi: () => { const e = new T.PlaneGeometry(1.52, H - 0.06, 20, 1); e.translate(0.76, 0, 0); const p = e.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, z(p.getX(i)) - 0.08); e.computeVertexNormals(); return e; }, mat: { side: T.DoubleSide } });
        anim.push((t, calm) => { const q = calm ? 0 : Math.max(0, (t % 5) - 3.2) / 1.8, e = q * q * (3 - 2 * q); leaf.visible = q > 0; leaf.rotation.y = -e * 3.0; spin.position.y = calm ? 0 : Math.sin(t * 1.3) * 0.05; });
      };
      make.pen = () => {
        const g = node(spin), at = q => new V(-1.55 + 2.15 * q, -1.38 + Math.sin(q * 18.8) * 0.2 * (1 - q * 0.45), 0), ink = part(g, { c: 'main', hi: () => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => at(i / 79))), 200, 0.075, 12) }), pen = node(g); pen.rotation.z = -0.62;
        const L = (pts, c) => part(pen, { c, hi: () => new T.LatheGeometry(vs(pts), 48) });
        L([[0, 0], [0.05, 0.04], [0.2, 0.5], [0.22, 0.56], [0, 0.56]], 'paper'); L([[0, 0.54], [0.25, 0.54], [0.3, 0.6], [0.35, 0.98], [0.34, 1.04], [0, 1.04]], 'mid'); L([[0, 1.02], [0.37, 1.02], [0.4, 1.07], [0.4, 2.72], [0.37, 2.86], [0.26, 2.97], [0.1, 3.01], [0, 3.01]], 'warm'); L([[0, 2.2], [0.415, 2.2], [0.43, 2.23], [0.43, 2.33], [0.415, 2.36], [0, 2.36]], 'paper');
        part(pen, { c: 'paper', hi: () => plate(rounded(T, 0.15, 1.05, 0.07), 0.09, 0.03, 'paper', 0).hi() }, { p: [0, 1.86, 0.43] });
        const n = ink.geometry.index.count; anim.push((t, calm) => { const c = calm ? 1 : Math.min(1, (t % 5.5) / 3.6), q = Math.max(0.02, c * c * (3 - 2 * c)); ink.geometry.setDrawRange(0, Math.floor(200 * q) * n / 200); const p = at(q); pen.position.set(p.x + 0.02, p.y + 0.06 + (calm ? 0 : Math.max(0, (t % 5.5) - 5) * 0.4), 0.08); });
      };
      make.mail = () => {
        const g = node(spin, 0, -0.1), tri = new T.Shape(), a = [-1.6, 1.06], b = [1.6, 1.06]; tri.moveTo(a[0] + 0.14, a[1]); tri.lineTo(b[0] - 0.14, b[1]); tri.quadraticCurveTo(b[0], b[1], b[0] - 0.1, b[1] - 0.14); tri.lineTo(0.18, -0.2); tri.quadraticCurveTo(0, -0.36, -0.18, -0.2); tri.lineTo(a[0] + 0.1, a[1] - 0.14); tri.quadraticCurveTo(a[0], a[1], a[0] + 0.14, a[1]);
        part(g, { c: 'paper', hi: () => plate(rounded(T, 3.3, 2.24, 0.24), 0.36, 0.1, 'paper', 0).hi() }, { p: [0, 0, -0.2] });
        [1, -1].forEach(s => part(g, tube([new V(s * 1.42, -0.9, 0.17), new V(s * 0.8, -0.38, 0.17), new V(s * 0.32, 0.02, 0.17)], 0.03, 'mid')));
        part(g, { c: 'main', hi: () => plate(tri, 0.13, 0.05, 'main', 0).hi() }, { p: [0, 0.02, 0.15] });
        const dot = node(g, 1.52, 1.08, 0.24); part(dot, { c: 'warm', hi: () => new T.SphereGeometry(0.4, 40, 28) });
        anim.push((t, calm) => { g.position.y = -0.1 + (calm ? 0 : Math.sin(t * 1.3) * 0.07); dot.scale.setScalar(calm ? 1 : 1 + 0.14 * Math.pow(Math.max(0, Math.sin(t * 2.4)), 6)); });
      };
      make[o.art]();

      const base = { trophy: [0.16, -0.32], weather: [0.08, -0.3], qrtile: [0.12, -0.48], football: [0.1, -0.2], book: [0.05, -0.3], pen: [0.05, -0.25], mail: [0.12, -0.38] }[o.art];
      let turn = 0, goal = 0, tv = 0, pop = 0, pv = 0, draw = reduce.matches ? 1 : 0, down = null, hov = false; const w = new V();
      canvas.style.cursor = 'pointer';
      canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
      canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) { if (!reduce.matches) { goal += Math.PI * 2; pv += 3.2; if (st === 'line') draw = 0; if (st === 'dots') uni.uIn.value = 0.05; } } down = null; });
      canvas.addEventListener('pointerenter', () => { hov = true; }); canvas.addEventListener('pointerleave', () => { hov = false; });
      return {
        probe: () => ({ turn, goal, draw, in: uni.uIn.value, pow: uni.uPow.value, ry: root.rotation.y, tris: R.info.render.triangles, pts: R.info.render.points }),
        resize(a) { const need = Math.max(4.75, 4.9 / a); camera.position.set(0, 0, need / 2 / Math.tan(13 * Math.PI / 180)); uni.uPx.value = canvas.height; root.rotation.set(base[0], base[1], 0); },
        tick(t, dt, calm) {
          anim.forEach(f => f(t, calm));
          const on = hov && !calm, cx = Math.max(-1, Math.min(1, ptr.x)), cy = Math.max(-1, Math.min(1, ptr.y)), k = 1 - Math.exp(-7 * dt);
          root.rotation.y += (base[1] + (calm ? 0 : cx * 0.42) - root.rotation.y) * k; root.rotation.x += (base[0] - (calm ? 0 : cy * 0.26) - root.rotation.x) * k;
          tv += ((goal - turn) * 26 - tv * 7) * dt; turn += tv * dt; if (calm) turn = goal; spin.rotation.y = turn;
          pv += (((on ? 0.06 : 0) - pop) * 120 - pv * 11) * dt; pop += pv * dt; spin.scale.setScalar(1 + (calm ? 0 : pop));
          if (st === 'line') { draw = calm ? 1 : Math.min(1, draw + dt / 1.5); tubes.forEach(m => m.geometry.setDrawRange(0, Math.floor(m.geometry.attributes.position.count * (1 - Math.pow(1 - draw, 2)) / 3) * 3)); }
          if (st === 'dots') { uni.uIn.value = calm ? 1 : Math.min(1, uni.uIn.value + dt / 1.6); occ.forEach(z => { z.visible = uni.uIn.value > 0.97; }); uni.uPow.value += ((on ? 1 : 0) - uni.uPow.value) * k; const s = Math.tan(13 * Math.PI / 180) * camera.position.z; uni.uPtr.value.set(ptr.x * s * camera.aspect, ptr.y * s, 0); }
        }
      };
    });
  }

  window.PortfolioScenes = { use, badge, terrain, deck, blocks, avatar, object };
})();
