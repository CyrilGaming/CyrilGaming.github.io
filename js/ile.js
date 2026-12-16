// Petite île en voxels : clic pour creuser ou construire.
(() => {
  const canvas = document.getElementById('ile');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const N = 15, H = 14;
  const COULEURS = {
    1: ['#6fb35d', '#4f8f43', '#417a38'], // herbe
    2: ['#a3907c', '#857363', '#6f5f52'], // terre et roche
    3: ['#ffffff', '#dbe6f1', '#c3d3e4'], // neige
    4: ['#5aa6df', '#4088c2', '#3476ad'], // eau
    5: ['#8a5fc0', '#6426a3', '#4a1a7c'], // bloc posé
    6: ['#86613f', '#6d4d31', '#5b3f28'], // tronc
    7: ['#3f8a4d', '#2f713c', '#276232'], // feuillage
  };
  let monde, mode = 'creuser', survol = null, faces = [], echelle = 1;
  const cle = (x, y, z) => x + y * N + z * N * N;
  const lire = (x, y, z) =>
    x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= H ? 0 : monde[cle(x, y, z)];
  const poser = (x, y, z, v) => {
    if (x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < H) monde[cle(x, y, z)] = v;
  };

  function generer() {
    monde = new Uint8Array(N * N * H);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      const bord = Math.hypot(x - 7, y - 7);
      if (bord > 7.6 + Math.sin(x * 2.1 + y * 1.3) * 0.5) continue;
      const pic = 8.2 * Math.exp(-((x - 4) ** 2 + (y - 4.5) ** 2) / 8);
      const h = Math.round(2.6 + pic + Math.sin(x * 0.9) * 0.5 + Math.cos(y * 0.8 + x * 0.3) * 0.5);
      for (let z = 0; z <= h; z++) {
        let v = z === h ? 1 : 2;
        if (h >= 6) v = 2;
        if (h >= 8 && z >= 8) v = 3;
        poser(x, y, z, v);
      }
      if (Math.hypot(x - 10, (y - 9) * 1.2) < 2.3) {
        for (let z = 3; z < H; z++) poser(x, y, z, 0);
        poser(x, y, 2, 4);
      }
    }
    for (const [x, y] of [[12, 5], [5, 11], [9, 13]]) {
      let z = H - 1;
      while (z > 0 && !lire(x, y, z)) z--;
      for (let i = 1; i <= 2; i++) poser(x, y, z + i, 6);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) poser(x + dx, y + dy, z + 3, 7);
      poser(x, y, z + 4, 7);
    }
  }

  const L = 800, HT = 700, A = 25, B = 13, C = 27;
  const proj = (x, y, z) => [L / 2 + (x - y) * A, 285 + (x + y) * B - z * C];

  function dessiner() {
    ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    ctx.clearRect(0, 0, L, HT);
    faces = [];
    for (let z = 0; z < H; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = lire(x, y, z);
      if (!v) continue;
      const c = COULEURS[v];
      if (!lire(x, y, z + 1)) face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c[0], x, y, z, 0);
      if (!lire(x, y + 1, z)) face([[x, y + 1, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x, y + 1, z]], c[1], x, y, z, 1);
      if (!lire(x + 1, y, z)) face([[x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z], [x + 1, y, z]], c[2], x, y, z, 2);
    }
  }
  function face(points, couleur, x, y, z, cote) {
    const p = points.map(q => proj(...q));
    ctx.beginPath();
    p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = couleur;
    ctx.lineWidth = 0.7;
    ctx.fill();
    ctx.stroke();
    if (survol && survol.x === x && survol.y === y && survol.z === z && survol.cote === cote) {
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.fill();
    }
    faces.push({ p, x, y, z, cote });
  }
  function viser(e) {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width * L, py = (e.clientY - r.top) / r.height * HT;
    for (let i = faces.length - 1; i >= 0; i--) {
      const { p } = faces[i];
      let dedans = false;
      for (let a = 0, b = 3; a < 4; b = a++) {
        if (p[a][1] > py !== p[b][1] > py &&
          px < (p[b][0] - p[a][0]) * (py - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) dedans = !dedans;
      }
      if (dedans) return faces[i];
    }
    return null;
  }

  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const f = viser(e);
    if (f === survol || (f && survol && f.x === survol.x && f.y === survol.y && f.z === survol.z && f.cote === survol.cote)) return;
    survol = f;
    dessiner();
  });
  canvas.addEventListener('pointerleave', () => { survol = null; dessiner(); });
  canvas.addEventListener('click', e => {
    const f = viser(e);
    if (!f) return;
    if (mode === 'creuser') poser(f.x, f.y, f.z, 0);
    else poser(f.x + (f.cote === 2), f.y + (f.cote === 1), f.z + (f.cote === 0), 5);
    survol = null;
    dessiner();
  });

  const modes = document.querySelectorAll('[data-mode]');
  modes.forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    modes.forEach(a => a.setAttribute('aria-pressed', a === b));
  }));
  document.getElementById('refaire').addEventListener('click', () => { generer(); dessiner(); });

  function ajuster() {
    const l = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
    if (!l) return;
    canvas.width = Math.round(l);
    canvas.height = Math.round(l * HT / L);
    echelle = canvas.width / L;
    dessiner();
  }
  generer();
  document.querySelector('.outils').hidden = false;
  new ResizeObserver(ajuster).observe(canvas);
  ajuster();
})();
