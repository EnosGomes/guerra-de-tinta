/* CAMADA: quem pintou o quê, só os números. O navegador desenha por cima (tinta.js) e o servidor do online conta os pontos. */
const C = .1, V = .25; export const ALT = 5;
export class Camada {
  constructor(W, D, mundo, modo = 'tinta') { this.modo = modo; this.fa = this.fv = 0;
    this.W = W; this.D = D; this.nx = Math.round(W / C); this.nz = Math.round(D / C); const n = this.nx * this.nz;
    this.a = new Uint8Array(n * 2); this.dono = new Uint8Array(n); this.vale = new Uint8Array(n); this.conta = [0, 0, 0]; this.total = 0;
    this.vx = Math.round(W / V); this.vz = Math.round(D / V); this.vy = Math.round(ALT / V); this.v = new Uint8Array(this.vx * this.vz * this.vy * 2);
    /* chão que vale ponto: tudo menos a beirada e o que está debaixo de algo sólido */
    const bx = Math.round(.3 / C), { nx, nz } = this; for (let j = bx; j < nz - bx; j++) this.vale.fill(1, j * nx + bx, (j + 1) * nx - bx);
    for (const b of mundo.blocos) { if (b.off || b.anda || b.y0 > .3 || b.topo < .4) continue; const i0 = Math.max(0, Math.floor((b.x - b.R + W / 2) / C)), i1 = Math.min(nx - 1, Math.ceil((b.x + b.R + W / 2) / C)), j0 = Math.max(0, Math.floor((b.z - b.R + D / 2) / C)), j1 = Math.min(nz - 1, Math.ceil((b.z + b.R + D / 2) / C)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = (i + .5) * C - W / 2 - b.x, dz = (j + .5) * C - D / 2 - b.z; if (Math.abs(dx * b.co - dz * b.si) < b.hw && Math.abs(dx * b.si + dz * b.co) < b.hd) this.vale[j * nx + i] = 0; } }
    for (let k = 0; k < n; k++) this.total += this.vale[k];
    this.sujoA = this.sujoV = false; this.cx = {}; this.cv = {}; this.limpaCx(this.cx); this.limpaCx(this.cv);
  }
  /* o retângulo (ou caixa) que mudou desde a última vez que foi para a tela */
  limpaCx(c) { c.x0 = c.y0 = c.z0 = 1e9; c.x1 = c.y1 = c.z1 = -1; }
  sujaTudo() { this.sujoA = this.sujoV = true; this.suja(this.cx, 0, this.nx - 1, 0, this.nz - 1); this.suja(this.cv, 0, this.vx - 1, 0, this.vz - 1, 0, this.vy - 1); }
  suja(c, x0, x1, y0, y1, z0 = 0, z1 = 0) { if (x0 < c.x0) c.x0 = x0; if (x1 > c.x1) c.x1 = x1; if (y0 < c.y0) c.y0 = y0; if (y1 > c.y1) c.y1 = y1; if (z0 < c.z0) c.z0 = z0; if (z1 > c.z1) c.z1 = z1; }
  /* mancha redonda e irregular; devolve quantos m² do chão mudaram para a equipe (1 ou 2) */
  mancha(x, y, z, r, eq, soChao, s = Math.random() * 256 | 0) { if (this.modo !== 'tinta') eq = 1;
    const o = eq - 1, u = 1 - o, f1 = (s & 15) * .393, f2 = (s >> 4) * .393 /* s: o desenho da borda; no online vai junto para ficar igual em todas as telas */; let ganhou = 0;
    if (y < .6) { const { nx, nz } = this, R = r * 1.25, i0 = Math.max(0, Math.floor((x - R + this.W / 2) / C)), i1 = Math.min(nx - 1, Math.ceil((x + R + this.W / 2) / C)), j0 = Math.max(0, Math.floor((z - R + this.D / 2) / C)), j1 = Math.min(nz - 1, Math.ceil((z + R + this.D / 2) / C));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = (i + .5) * C - this.W / 2 - x, dz = (j + .5) * C - this.D / 2 - z, d = Math.hypot(dx, dz); if (d > R) continue; const an = Math.atan2(dz, dx), rr = r * (1 + .13 * Math.sin(an * 5 + f1) + .1 * Math.sin(an * 8 + f2)), m = Math.min(1, Math.max(0, (rr - d) / .4 + .5)); if (m <= 0) continue;
        const k = j * nx + i, q = m * 255; if (this.a[k * 2 + o] < q) this.a[k * 2 + o] = q; if (this.a[k * 2 + u] > 255 - q) this.a[k * 2 + u] = 255 - q;
        if (m > .5 && this.dono[k] !== eq) { if (this.vale[k]) { this.conta[this.dono[k]]--; this.conta[eq]++; ganhou++; } this.dono[k] = eq; } }
      this.sujoA = true; if (i1 >= i0 && j1 >= j0) this.suja(this.cx, i0, i1, j0, j1); } if (soChao) return ganhou * C * C;
    const { vx, vz, vy } = this, R = Math.max(.42, r * .85), i0 = Math.max(0, Math.floor((x - R + this.W / 2) / V)), i1 = Math.min(vx - 1, Math.ceil((x + R + this.W / 2) / V)), j0 = Math.max(0, Math.floor((z - R + this.D / 2) / V)), j1 = Math.min(vz - 1, Math.ceil((z + R + this.D / 2) / V)), k0 = Math.max(0, Math.floor((y - R) / V)), k1 = Math.min(vy - 1, Math.ceil((y + R) / V));
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot((i + .5) * V - this.W / 2 - x, (k + .5) * V - y, (j + .5) * V - this.D / 2 - z), m = Math.min(1, Math.max(0, (R - d) / .4 + .5)); if (m <= 0) continue; const p = ((k * vz + j) * vx + i) * 2, q = m * 255; if (this.v[p + o] < q) this.v[p + o] = q; if (this.v[p + u] > 255 - q) this.v[p + u] = 255 - q; }
    this.sujoV = true; if (i1 >= i0 && j1 >= j0 && k1 >= k0) this.suja(this.cv, i0, i1, j0, j1, k0, k1); return ganhou * C * C;
  }
  /* de quem é a tinta debaixo dos pés? 0 = ninguém */
  em(x, y, z) {
    if (y < .6) { const i = Math.floor((x + this.W / 2) / C), j = Math.floor((z + this.D / 2) / C); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? 0 : this.dono[j * this.nx + i]; }
    const i = Math.floor((x + this.W / 2) / V), j = Math.floor((z + this.D / 2) / V), k = Math.min(this.vy - 1, Math.floor(y / V)); if (i < 0 || j < 0 || i >= this.vx || j >= this.vz) return 0; const p = ((k * this.vz + j) * this.vx + i) * 2, a = this.v[p], b = this.v[p + 1]; return Math.max(a, b) < 118 ? 0 : a > b ? 1 : 2;
  }
  /* água seca e pegada some com a neve que cai: a cada chamada, uma fatia do mapa perde um pouco. s = segundos para sumir */
  seca(dt, s) { const L = Math.ceil(this.nz * dt / 1.2), q = Math.ceil(255 * 1.2 / s); let m = false; for (let n = 0; n < L; n++) { const j = this.fa++ % this.nz; let s1 = false; for (let k = j * this.nx, f = k + this.nx; k < f; k++) { const v = this.a[k * 2]; if (v) { this.a[k * 2] = v > q ? v - q : 0; s1 = m = true; if (v - q < 100) this.dono[k] = 0; } } if (s1) this.suja(this.cx, 0, this.nx - 1, j, j); } if (m) this.sujoA = true;
    const T = this.vz * this.vy, L2 = Math.ceil(T * dt / 2.4), q2 = Math.ceil(255 * 2.4 / s); let m2 = false; for (let n = 0; n < L2; n++) { const j = this.fv++ % T; let s2 = false; for (let k = j * this.vx * 2, f = k + this.vx * 2; k < f; k += 2) { const v = this.v[k]; if (v) { this.v[k] = v > q2 ? v - q2 : 0; s2 = m2 = true; } } if (s2) { const y = j % this.vz, z = j / this.vz | 0; this.suja(this.cv, 0, this.vx - 1, y, y, z, z); } } if (m2) this.sujoV = true; }
  parte(eq) { return this.conta[eq] / this.total; }
}
