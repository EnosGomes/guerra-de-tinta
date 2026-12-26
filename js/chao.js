/* CHÃO: a parte do mapa que só faz conta: onde piso? bate em quê? qual o caminho? Não desenha nada,
   por isso o navegador e o servidor do online usam exatamente o mesmo arquivo. */
export const CEL = .5, RAIO = .34;
export class Chao {
  constructor(o) { Object.assign(this, o); }
  anima() {}
  /* só os blocos perto deste ponto (quadras de 4 m, com 1 m de folga), na mesma ordem da lista */
  viz(x, z) { const L = 4; if (this.gradeN !== this.blocos.length) { this.gradeN = this.blocos.length; const w = this.gw = Math.ceil(this.W / L) + 3, d = this.gd = Math.ceil(this.D / L) + 3; this.grade = Array.from({ length: w * d }, () => []); for (const b of this.blocos) { const R = b.R + 1, i0 = Math.max(0, Math.floor((b.x - R + this.W / 2) / L) + 1), i1 = Math.min(w - 1, Math.floor((b.x + R + this.W / 2) / L) + 1), j0 = Math.max(0, Math.floor((b.z - R + this.D / 2) / L) + 1), j1 = Math.min(d - 1, Math.floor((b.z + R + this.D / 2) / L) + 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.grade[j * w + i].push(b); } }
    const i = Math.floor((x + this.W / 2) / L) + 1, j = Math.floor((z + this.D / 2) / L) + 1; return i < 0 || j < 0 || i >= this.gw || j >= this.gd ? this.blocos : this.grade[j * this.gw + i]; }
  poePorta(p, aberta, ja) { p.aberta = aberta; p.b.off = aberta; if (ja) p.v = aberta ? 1 : 0; p.mexe = true; }
  sorteiaPortas() { for (const p of this.portas) this.poePorta(p, Math.random() < (p.janela ? .6 : .4), true); this.anima(0); }
  /* a porta ou janela ao alcance de quem está em (x, z) olhando para r */
  portaPerto(x, y, z, r, alcance = 1.7) { let m = null, md = alcance; if (y > 1.2) return null; for (const p of this.portas) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < md && (d < .75 || (dx * Math.sin(r) + dz * Math.cos(r)) / d > .2)) { md = d; m = p; } } return m; }
  /* há algo sólido apoiado no chão aqui? (não vale ponto) */
  solido(x, z) { if (Math.abs(x) > this.W / 2 - .3 || Math.abs(z) > this.D / 2 - .3) return true; for (const b of this.viz(x, z)) { if (b.off || b.anda || b.y0 > .3 || b.topo < .4) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.co - dz * b.si) < b.hw && Math.abs(dx * b.si + dz * b.co) < b.hd) return true; } return false; }
  altura(b, x, z) { if (!b.agua) return b.topo; const lz = (x - b.x) * b.si + (z - b.z) * b.co; return b.topo + b.agua * Math.max(0, 1 - Math.abs(lz) / b.hd); }
  piso(x, z, y, degrau = .45) { let m = 0; for (const b of this.viz(x, z)) { if (b.off || b.anda || b.topo === Infinity) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.R + .2) ** 2 || Math.abs(dx * b.co - dz * b.si) > b.hw + .13 || Math.abs(dx * b.si + dz * b.co) > b.hd + .13) continue; const t = this.altura(b, x, z); if (t <= y + degrau && t > m) m = t; } return m; }
  /* tira p de dentro dos sólidos; devolve no que bateu, para subir na beirada */
  empurra(p, r = RAIO) { let bateu = null; const y = p.y || 0;
    for (let v = 0; v < 2; v++) for (const b of this.viz(p.x, p.z)) { if (b.off) continue; const dx = p.x - b.x, dz = p.z - b.z; if (dx * dx + dz * dz > (b.R + r) ** 2 || b.anda || b.y0 >= y + 1.25 || (b.topo === Infinity && y >= b.h) || (b.topo !== Infinity && !b.agua && b.topo <= y + .35)) continue;
      let lx = dx * b.co - dz * b.si, lz = dx * b.si + dz * b.co; const qx = Math.max(-b.hw, Math.min(b.hw, lx)), qz = Math.max(-b.hd, Math.min(b.hd, lz)), ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez); if (d >= r) continue; const wx = b.x + qx * b.co + qz * b.si, wz = b.z - qx * b.si + qz * b.co, tp = this.altura(b, wx, wz); if (b.agua && tp <= y + .4) continue; if (!bateu || tp < bateu.topo) bateu = { topo: tp, x: wx, z: wz };
      if (d < 1e-5) { const fx = b.hw - Math.abs(lx), fz = b.hd - Math.abs(lz); if (fx < fz) lx = Math.sign(lx || 1) * (b.hw + r); else lz = Math.sign(lz || 1) * (b.hd + r); } else { lx = qx + ex / d * r; lz = qz + ez / d * r; }
      p.x = b.x + lx * b.co + lz * b.si; p.z = b.z - lx * b.si + lz * b.co; }
    p.x = Math.max(-this.W / 2 + .6, Math.min(this.W / 2 - .6, p.x)); p.z = Math.max(-this.D / 2 + .6, Math.min(this.D / 2 - .6, p.z)); return bateu;
  }
  /* 1 = livre; menor = onde bateu. modo: 'ver' (folha e lençol tampam), 'cam', 'tinta' (bate em tudo que é duro) */
  raio(ax, ay, az, bx, by, bz, modo = 'tinta') {
    let menor = 1; const vx = bx - ax, vz = bz - az, mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(vx, vz) / 2;
    for (const b of this.blocos) { if (b.off) continue; const ex = mx - b.x, ez = mz - b.z, q = b.R + L; if (ex * ex + ez * ez > q * q || b.anda && modo !== 'ver' || b.ve && modo !== 'tinta') continue;
      const dx = ax - b.x, dz = az - b.z, o0 = dx * b.co - dz * b.si, o2 = dx * b.si + dz * b.co, v0 = vx * b.co - vz * b.si, v2 = vx * b.si + vz * b.co, v1 = by - ay; let t0 = 0, t1 = menor;
      const e = (o, v, a, c) => { if (Math.abs(v) < 1e-9) return o >= a && o <= c; let p = (a - o) / v, k = (c - o) / v; if (p > k) { const w = p; p = k; k = w; } if (p > t0) t0 = p; if (k < t1) t1 = k; return t0 <= t1; };
      if (e(o0, v0, -b.hw, b.hw) && e(ay, v1, b.y0, b.h + (modo === 'cam' ? .3 : 0)) && e(o2, v2, -b.hd, b.hd) && t0 < menor) menor = t0; }
    if (by < 0 && ay > 0) menor = Math.min(menor, ay / (ay - by)); return menor;
  }
  malhaCaminho() { this.nx = Math.round(this.W / CEL); this.nz = Math.round(this.D / CEL); this.livre = new Uint8Array(this.nx * this.nz); for (let c = 0; c < this.livre.length; c++) { const p = this.centro(c), q = { ...p, y: 0 }; this.empurra(q, RAIO + .04); this.livre[c] = Math.hypot(p.x - q.x, p.z - q.z) < .08 ? 1 : 0; } this.geral = this.campo(this.perto(...this.mapa.bases[0])); }
  centro(c) { return { x: (c % this.nx + .5) * CEL - this.W / 2, z: ((c / this.nx | 0) + .5) * CEL - this.D / 2 }; }
  perto(x, z, campo) { const i0 = Math.floor((x + this.W / 2) / CEL), j0 = Math.floor((z + this.D / 2) / CEL); let m = -1, md = 1e9; for (let r = 0; r < 8; r++) { for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const c = j * this.nx + i; if (!this.livre[c] || (campo && !isFinite(campo[c]))) continue; const p = this.centro(c), d = Math.hypot(p.x - x, p.z - z); if (d < md) { md = d; m = c; } } if (m >= 0 && r > 0) return m; } return m; }
  campo(ini) { const f = new Float32Array(this.nx * this.nz).fill(Infinity), baldes = [[ini]], { nx, nz, livre } = this; f[ini] = 0;
    for (let b = 0; b < baldes.length; b++) for (let q = 0; q < (baldes[b]?.length || 0); q++) { const c = baldes[b][q], d = f[c]; if (Math.floor(d / CEL) < b) continue; const i = c % nx, j = c / nx | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, e = j + dj; if (!(di || dj) || a < 0 || e < 0 || a >= nx || e >= nz) continue; const n = e * nx + a; if (!livre[n] || (di && dj && (!livre[j * nx + a] || !livre[e * nx + i]))) continue; const nd = d + (di && dj ? .7071 : .5); if (nd < f[n] - 1e-4) { f[n] = nd; (baldes[Math.floor(nd / CEL)] ||= []).push(n); } } }
    return f; }
  reta(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .2); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!this.livre[Math.floor((z + this.D / 2) / CEL) * this.nx + Math.floor((x + this.W / 2) / CEL)]) return false; } return true; }
  caminho(de, x, z) { const campo = this.campo(this.perto(x, z, this.geral)); let c = this.perto(de.x, de.z, campo); if (c < 0) return []; const l = [this.centro(c)]; while (campo[c] > 0 && l.length < 900) { let m = c; const i = c % this.nx, j = c / this.nx | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= this.nx || e >= this.nz) continue; const n = e * this.nx + a; if (di && dj && (!this.livre[j * this.nx + a] || !this.livre[e * this.nx + i])) continue; if (campo[n] < campo[m]) m = n; } if (m === c) break; c = m; l.push(this.centro(c)); }
    const s = [l[0]]; let k = 0; while (k < l.length - 1) { let n = Math.min(l.length - 1, k + 40); while (n > k + 1 && !this.reta(l[k], l[n])) n--; s.push(l[n]); k = n; } return s; }
}
export const bl = (x, z, w, d, rot, h, anda, ve, o = {}) => ({ topo: o.topo ?? h, y0: o.y0 || 0, agua: o.agua || 0, x, z, hw: w / 2, hd: d / 2, co: Math.cos(rot), si: Math.sin(rot), h, anda, ve, R: Math.hypot(w, d) / 2 });
