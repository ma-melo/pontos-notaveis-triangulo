/* =========================================================
   geo.js — matemática e quadro interativo (SVG)
   Caderno de Investigação: Pontos Notáveis do Triângulo
   ========================================================= */
(function () {
  'use strict';

  // ---------- Vetores ----------
  const V = {
    add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y }),
    sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y }),
    mul: (a, k) => ({ x: a.x * k, y: a.y * k }),
    dot: (a, b) => a.x * b.x + a.y * b.y,
    cross: (a, b) => a.x * b.y - a.y * b.x,
    len: (a) => Math.hypot(a.x, a.y),
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    lerp: (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }),
    norm: (a) => { const l = Math.hypot(a.x, a.y) || 1; return { x: a.x / l, y: a.y / l }; },
    perp: (a) => ({ x: -a.y, y: a.x }),
    rot: (a, ang) => ({ x: a.x * Math.cos(ang) - a.y * Math.sin(ang), y: a.x * Math.sin(ang) + a.y * Math.cos(ang) })
  };

  // ângulo (em graus) entre dois vetores, 0..180
  function angleBetween(u, w) {
    const c = V.dot(u, w) / ((V.len(u) * V.len(w)) || 1);
    return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  }
  // ângulo no vértice V do ângulo P-V-Q
  function angleAt(Vx, P, Q) { return angleBetween(V.sub(P, Vx), V.sub(Q, Vx)); }

  // parâmetro t da projeção de P na reta A→B
  function projT(P, A, B) {
    const d = V.sub(B, A);
    return V.dot(V.sub(P, A), d) / (V.dot(d, d) || 1);
  }

  // interseção de retas P1 + s·d1 e P2 + u·d2
  function intersect(P1, d1, P2, d2) {
    const den = V.cross(d1, d2);
    if (Math.abs(den) < 1e-9) return null;
    const s = V.cross(V.sub(P2, P1), d2) / den;
    return V.add(P1, V.mul(d1, s));
  }

  function centroid(P) { return { x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 }; }
  function incenter(P) {
    const a = V.dist(P[1], P[2]), b = V.dist(P[0], P[2]), c = V.dist(P[0], P[1]);
    const s = a + b + c;
    return { x: (a * P[0].x + b * P[1].x + c * P[2].x) / s, y: (a * P[0].y + b * P[1].y + c * P[2].y) / s };
  }
  function circumcenter(P) {
    const [A, B, C] = P;
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    if (Math.abs(d) < 1e-9) return null;
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    return {
      x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d,
      y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d
    };
  }
  function orthocenter(P) {
    const O = circumcenter(P);
    if (!O) return null;
    // H = A + B + C − 2O
    return { x: P[0].x + P[1].x + P[2].x - 2 * O.x, y: P[0].y + P[1].y + P[2].y - 2 * O.y };
  }
  // distância de ponto a reta AB
  function distToLine(Pt, A, B) {
    return Math.abs(V.cross(V.sub(B, A), V.sub(Pt, A))) / (V.dist(A, B) || 1);
  }
  function area2(P) { return Math.abs(V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0]))); }

  function triangleAngles(P) {
    return [angleAt(P[0], P[1], P[2]), angleAt(P[1], P[2], P[0]), angleAt(P[2], P[0], P[1])];
  }
  // classificação quanto aos ângulos
  function classify(P) {
    const angs = triangleAngles(P);
    const max = Math.max(...angs);
    if (Math.abs(max - 90) <= 1) return 'retangulo';
    if (max > 90) return 'obtusangulo';
    return 'acutangulo';
  }
  const TIPO_NOME = { acutangulo: 'acutângulo', retangulo: 'retângulo', obtusangulo: 'obtusângulo' };

  // recorta a reta P + s·d ao retângulo [0,W]x[0,H]; devolve [P1,P2] ou null
  function clipLine(P, d, cx, cy, cw, ch) {
    // aceita clipLine(P, d, W, H) ou clipLine(P, d, x, y, w, h)
    if (ch === undefined) { ch = cy; cw = cx; cx = 0; cy = 0; }
    const x0 = cx, y0 = cy, x1 = cx + cw, y1 = cy + ch;
    const pts = [];
    const add = (s) => { const q = V.add(P, V.mul(d, s)); if (q.x >= x0 - 0.5 && q.x <= x1 + 0.5 && q.y >= y0 - 0.5 && q.y <= y1 + 0.5) pts.push(q); };
    if (Math.abs(d.x) > 1e-9) { add((x0 - P.x) / d.x); add((x1 - P.x) / d.x); }
    if (Math.abs(d.y) > 1e-9) { add((y0 - P.y) / d.y); add((y1 - P.y) / d.y); }
    if (pts.length < 2) return null;
    // pega os dois mais distantes
    let best = [pts[0], pts[1]], bd = -1;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dd = V.dist(pts[i], pts[j]); if (dd > bd) { bd = dd; best = [pts[i], pts[j]]; }
    }
    return best;
  }

  const PX_POR_CM = 40;
  const cm = (px) => (px / PX_POR_CM).toFixed(1).replace('.', ',');
  const graus = (g) => g.toFixed(0) + '°';
  const f = (n) => Math.round(n * 10) / 10;

  // ---------- Configuração de cada ponto notável ----------
  const MODOS = {
    mediana: {
      ponto: 'Baricentro', letra: 'G', cor: 'var(--c-baricentro)',
      linha: 'mediana', linhas: 'medianas',
      pista: 'Arraste o ponto vermelho sobre o lado oposto até as duas partes ficarem com o mesmo tamanho.'
    },
    bissetriz: {
      ponto: 'Incentro', letra: 'I', cor: 'var(--c-incentro)',
      linha: 'bissetriz', linhas: 'bissetrizes',
      pista: 'Arraste o ponto vermelho até os dois ângulos marcados no vértice ficarem iguais.'
    },
    mediatriz: {
      ponto: 'Circuncentro', letra: 'O', cor: 'var(--c-circuncentro)',
      linha: 'mediatriz', linhas: 'mediatrizes',
      pista: 'Primeiro, ache o ponto médio do lado. Depois, gire a reta até ela formar 90° com o lado.'
    },
    altura: {
      ponto: 'Ortocentro', letra: 'H', cor: 'var(--c-ortocentro)',
      linha: 'altura', linhas: 'alturas',
      pista: 'Arraste o ponto vermelho pela reta do lado oposto até o segmento formar 90° com ela. Se precisar, ele pode sair do lado!'
    }
  };

  const NOMES = ['A', 'B', 'C'];
  const LADO_NOME = ['BC', 'CA', 'AB']; // lado oposto ao vértice i

  const PRESETS = {
    acutangulo: [{ x: 300, y: 70 }, { x: 120, y: 340 }, { x: 470, y: 330 }],
    retangulo: [{ x: 160, y: 80 }, { x: 160, y: 340 }, { x: 470, y: 340 }],
    obtusangulo: [{ x: 210, y: 200 }, { x: 90, y: 340 }, { x: 500, y: 340 }],
    equilatero: [{ x: 300, y: 70 }, { x: 150, y: 330 }, { x: 450, y: 330 }],
    escaleno: [{ x: 230, y: 80 }, { x: 110, y: 320 }, { x: 500, y: 360 }]
  };

  const W = 600, H = 420;

  // ---------- Quadro de construção ----------
  class Quadro {
    /**
     * @param {HTMLElement} host  elemento onde o quadro é montado
     * @param {string} modo       'mediana' | 'bissetriz' | 'mediatriz' | 'altura'
     * @param {object} estado     estado salvo (ou null)
     * @param {function} aoMudar  callback(estado, eventos)
     */
    constructor(host, modo, estado, aoMudar) {
      this.host = host;
      this.modo = modo;
      this.cfg = MODOS[modo];
      this.aoMudar = aoMudar || (() => {});
      this.estado = estado && estado.P ? estado : this.estadoInicial();
      if (!this.estado.testados) this.estado.testados = [];
      this.vb = { x: 0, y: 0, w: W, h: H };
      this.montar();
      this.render();
    }

    estadoInicial() {
      const c = [];
      for (let i = 0; i < 3; i++) {
        c.push({ t: [0.28, 0.72, 0.32][i], travada: false, etapa: 0, fi: 50 + 30 * i });
      }
      return {
        P: PRESETS.escaleno.map((p) => ({ ...p })),
        c,
        mostrarMedidas: false,
        mostrarCirculo: false,
        mostrarAngulos: false,
        testados: []
      };
    }

    montar() {
      const cfg = this.cfg;
      this.host.classList.add('quadro');
      this.host.innerHTML = `
        <div class="quadro-barra" role="toolbar" aria-label="Ferramentas do quadro">
          <span class="quadro-rotulo">Experimente outro triângulo:</span>
          <button type="button" class="btn-mini" data-preset="acutangulo">Acutângulo</button>
          <button type="button" class="btn-mini" data-preset="retangulo">Retângulo</button>
          <button type="button" class="btn-mini" data-preset="obtusangulo">Obtusângulo</button>
          <button type="button" class="btn-mini" data-acao="girar" title="Girar o triângulo">⟳ Girar</button>
        </div>
        <div class="quadro-area">
          <svg viewBox="0 0 ${W} ${H}" class="quadro-svg" role="img" aria-label="Quadro interativo: construção das ${cfg.linhas} de um triângulo"></svg>
        </div>
        <div class="quadro-opcoes">
          <label class="chk"><input type="checkbox" data-opt="mostrarAngulos"> Mostrar ângulos do triângulo</label>
          <label class="chk" data-so-final><input type="checkbox" data-opt="mostrarMedidas"> Mostrar medidas</label>
          ${this.modo === 'bissetriz' || this.modo === 'mediatriz' ? '<label class="chk" data-so-final><input type="checkbox" data-opt="mostrarCirculo"> Mostrar circunferência</label>' : ''}
          <button type="button" class="btn-mini btn-fantasma" data-acao="reiniciar">Recomeçar construção</button>
        </div>
        <p class="quadro-status" aria-live="polite"></p>`;

      this.svg = this.host.querySelector('svg');
      this.status = this.host.querySelector('.quadro-status');

      this.host.querySelectorAll('[data-preset]').forEach((b) =>
        b.addEventListener('click', () => { this.estado.P = PRESETS[b.dataset.preset].map((p) => ({ ...p })); this.mudou(); }));
      this.host.querySelector('[data-acao="girar"]').addEventListener('click', () => this.girar(Math.PI / 5));
      this.host.querySelector('[data-acao="reiniciar"]').addEventListener('click', () => {
        const P = this.estado.P; const testados = this.estado.testados;
        this.estado = this.estadoInicial(); this.estado.P = P; this.estado.testados = testados;
        this.sincronizarOpcoes(); this.mudou();
      });
      this.host.querySelectorAll('[data-opt]').forEach((inp) =>
        inp.addEventListener('change', () => { this.estado[inp.dataset.opt] = inp.checked; this.mudou(); }));
      this.sincronizarOpcoes();

      // arrastar
      this.arrasto = null;
      this.svg.addEventListener('pointerdown', (e) => {
        const alvo = e.target.closest('[data-drag]');
        if (!alvo) return;
        e.preventDefault();
        this.arrasto = alvo.dataset.drag;
        this.svg.setPointerCapture(e.pointerId);
        this.svg.classList.add('arrastando');
      });
      this.svg.addEventListener('pointermove', (e) => {
        if (!this.arrasto) return;
        const p = this.pontoSvg(e);
        this.arrastar(this.arrasto, p);
        if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = null; this.render(); });
      });
      const fim = (e) => {
        if (!this.arrasto) return;
        this.arrasto = null;
        this.svg.classList.remove('arrastando');
        try { this.svg.releasePointerCapture(e.pointerId); } catch (_) { /* nada */ }
        this.mudou();
      };
      this.svg.addEventListener('pointerup', fim);
      this.svg.addEventListener('pointercancel', fim);
    }

    sincronizarOpcoes() {
      this.host.querySelectorAll('[data-opt]').forEach((inp) => { inp.checked = !!this.estado[inp.dataset.opt]; });
    }

    pontoSvg(e) {
      const pt = this.svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const m = this.svg.getScreenCTM();
      const r = pt.matrixTransform(m.inverse());
      const vb = this.vb;
      return { x: Math.max(vb.x + 12, Math.min(vb.x + vb.w - 12, r.x)), y: Math.max(vb.y + 12, Math.min(vb.y + vb.h - 12, r.y)) };
    }

    // afasta o "zoom" quando o ponto notável (ou a circunferência) sai do quadro
    ajustarVisao(N) {
      if (this.arrasto) return; // não muda a escala no meio de um arrasto
      const P = this.estado.P;
      const pts = P.slice();
      if (N) {
        pts.push(N);
        if (this.estado.mostrarCirculo && (this.modo === 'mediatriz' || this.modo === 'bissetriz')) {
          const r = this.modo === 'mediatriz' ? V.dist(N, P[0]) : distToLine(N, P[0], P[1]);
          pts.push({ x: N.x - r, y: N.y - r }, { x: N.x + r, y: N.y + r });
        }
      }
      // vértices: margem pequena; ponto notável e circunferência: margem maior
      const ms = pts.map((p, k) => (k < 3 ? 12 : 40));
      let x0 = Math.min(0, ...pts.map((p, k) => p.x - ms[k])), x1 = Math.max(W, ...pts.map((p, k) => p.x + ms[k]));
      let y0 = Math.min(0, ...pts.map((p, k) => p.y - ms[k])), y1 = Math.max(H, ...pts.map((p, k) => p.y + ms[k]));
      this.pontoFora = !!(N && (N.x < 0 || N.x > W || N.y < 0 || N.y > H));
      let w = x1 - x0, h = y1 - y0;
      // mantém a proporção do quadro e limita o afastamento a 3x
      if (w / h > W / H) { const nh = w * H / W; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * W / H; x0 -= (nw - w) / 2; w = nw; }
      if (w > 3 * W) { const k = 3 * W / w; const cx = x0 + w / 2, cy = y0 + h / 2; w *= k; h *= k; x0 = cx - w / 2; y0 = cy - h / 2; }
      this.vb = { x: x0, y: y0, w, h };
      this.svg.setAttribute('viewBox', `${f(x0)} ${f(y0)} ${f(w)} ${f(h)}`);
    }

    girar(ang) {
      const P = this.estado.P;
      const G = centroid(P);
      let novos = P.map((p) => V.add(G, V.rot(V.sub(p, G), ang)));
      // reposiciona dentro do quadro
      const xs = novos.map((p) => p.x), ys = novos.map((p) => p.y);
      const dx = Math.max(0, 30 - Math.min(...xs)) - Math.max(0, Math.max(...xs) - (W - 30));
      const dy = Math.max(0, 30 - Math.min(...ys)) - Math.max(0, Math.max(...ys) - (H - 30));
      novos = novos.map((p) => ({ x: p.x + dx, y: p.y + dy }));
      this.estado.P = novos;
      // mediatriz: a direção da reta gira junto
      this.estado.c.forEach((c) => { c.fi = (c.fi || 0) + ang * 180 / Math.PI; });
      this.mudou();
    }

    // ----- geometria de cada construção -----
    lado(i) { const P = this.estado.P; return [P[(i + 1) % 3], P[(i + 2) % 3]]; }

    tExato(i) {
      const P = this.estado.P; const [B, C] = this.lado(i); const A = P[i];
      switch (this.modo) {
        case 'mediana': case 'mediatriz': return 0.5;
        case 'bissetriz': { const b = V.dist(A, B), c = V.dist(A, C); return b / (b + c); }
        case 'altura': return projT(A, B, C);
      }
      return 0.5;
    }

    pe(i) { // ponto da construção sobre o lado (ou reta) oposto
      const c = this.estado.c[i];
      const [B, C] = this.lado(i);
      const t = (c.travada || (this.modo === 'mediatriz' && c.etapa >= 1)) ? this.tExato(i) : c.t;
      return V.lerp(B, C, t);
    }

    // direção da reta da mediatriz (em graus, absoluta)
    dirMediatriz(i) {
      const c = this.estado.c[i];
      const [B, C] = this.lado(i);
      if (c.travada) { const d = V.perp(V.sub(C, B)); return Math.atan2(d.y, d.x) * 180 / Math.PI; }
      return c.fi;
    }

    medidaAtual(i) {
      // devolve {texto, ok}
      const P = this.estado.P; const A = P[i]; const [B, C] = this.lado(i); const X = this.pe(i);
      const c = this.estado.c[i];
      switch (this.modo) {
        case 'mediana': {
          const d1 = V.dist(B, X), d2 = V.dist(X, C);
          return { a: d1, b: d2, ok: Math.abs(d1 - d2) <= Math.max(3, 0.02 * (d1 + d2)) };
        }
        case 'bissetriz': {
          const a1 = angleAt(A, B, X), a2 = angleAt(A, X, C);
          return { a: a1, b: a2, ok: Math.abs(a1 - a2) <= 1.2 };
        }
        case 'altura': {
          if (V.dist(A, X) < 1) return { a: 90, ok: true };
          const ang = angleBetween(V.sub(A, X), V.sub(C, B));
          return { a: ang, ok: Math.abs(ang - 90) <= 1.5 };
        }
        case 'mediatriz': {
          if (c.etapa === 0) {
            const d1 = V.dist(B, X), d2 = V.dist(X, C);
            return { a: d1, b: d2, ok: Math.abs(d1 - d2) <= Math.max(3, 0.02 * (d1 + d2)) };
          }
          const fi = this.dirMediatriz(i) * Math.PI / 180;
          const ang = angleBetween({ x: Math.cos(fi), y: Math.sin(fi) }, V.sub(C, B));
          return { a: ang, ok: Math.abs(ang - 90) <= 1.5 };
        }
      }
      return { ok: false };
    }

    arrastar(alvo, p) {
      const est = this.estado;
      if (alvo.startsWith('v')) {
        const i = +alvo.slice(1);
        const novo = est.P.map((q) => ({ ...q }));
        novo[i] = p;
        // evita triângulo achatado ou muito pequeno
        if (area2(novo) < 6000) return;
        if (Math.min(V.dist(novo[0], novo[1]), V.dist(novo[1], novo[2]), V.dist(novo[0], novo[2])) < 60) return;
        est.P = novo;
        return;
      }
      if (alvo.startsWith('h')) {
        const i = +alvo.slice(1);
        const c = est.c[i];
        if (c.travada) return;
        const [B, C] = this.lado(i);
        let t = projT(p, B, C);
        if (this.modo === 'altura') t = Math.max(-1.2, Math.min(2.2, t));
        else t = Math.max(0.03, Math.min(0.97, t));
        c.t = t;
        // trava automaticamente quando está certo
        const m = this.medidaAtual(i);
        if (m.ok) this.travar(i);
        return;
      }
      if (alvo.startsWith('r')) { // rotação da mediatriz
        const i = +alvo.slice(1);
        const c = est.c[i];
        if (c.travada) return;
        const M = this.pe(i);
        const d = V.sub(p, M);
        c.fi = Math.atan2(d.y, d.x) * 180 / Math.PI;
        const m = this.medidaAtual(i);
        if (m.ok) this.travar(i);
      }
    }

    travar(i) {
      const c = this.estado.c[i];
      if (this.modo === 'mediatriz' && c.etapa === 0) {
        c.etapa = 1; c.t = 0.5;
        const [B, C] = this.lado(i);
        const base = Math.atan2(C.y - B.y, C.x - B.x) * 180 / Math.PI;
        c.fi = base + 45; // começa torta, para o aluno girar
        this.evento = { tipo: 'etapa', i };
        return;
      }
      c.travada = true; c.t = this.tExato(i);
      this.evento = { tipo: 'travou', i };
      // o arrasto termina no pointerup, que salva e registra o progresso
    }

    nTravadas() { return this.estado.c.filter((c) => c.travada).length; }
    concluida() { return this.nTravadas() === 3; }

    // reta (ponto + direção) de cada construção, usada para cruzar
    reta(i) {
      const P = this.estado.P; const A = P[i]; const X = this.pe(i);
      if (this.modo === 'mediatriz') {
        const fi = this.dirMediatriz(i) * Math.PI / 180;
        return { P: X, d: { x: Math.cos(fi), y: Math.sin(fi) } };
      }
      if (this.modo === 'altura' && V.dist(A, X) < 1) {
        const [B, C] = this.lado(i); return { P: A, d: V.perp(V.sub(C, B)) };
      }
      return { P: A, d: V.sub(X, A) };
    }

    pontoNotavel() {
      const P = this.estado.P;
      switch (this.modo) {
        case 'mediana': return centroid(P);
        case 'bissetriz': return incenter(P);
        case 'mediatriz': return circumcenter(P);
        case 'altura': return orthocenter(P);
      }
      return null;
    }

    mudou() {
      // registra os tipos de triângulo testados depois de concluída
      if (this.concluida()) {
        const tipo = classify(this.estado.P);
        if (!this.estado.testados.includes(tipo)) {
          this.estado.testados.push(tipo);
          this.evento = this.evento || { tipo: 'testou', qual: tipo };
        }
      }
      this.render();
      const ev = this.evento; this.evento = null;
      this.aoMudar(this.estado, ev);
    }

    // ----- desenho -----
    render() {
      const est = this.estado, P = est.P, cfg = this.cfg;
      const cor = cfg.cor;
      const N0 = this.concluida() ? this.pontoNotavel() : null;
      this.ajustarVisao(N0);
      // em telas pequenas, alças maiores (mais fáceis de pegar com o dedo)
      const larg = this.svg.clientWidth || W;
      this.esc = Math.max(1, Math.min(2.2, (this.vb.w / larg) * 0.9));
      const vb = this.vb;
      let s = '';
      const pinta = (x) => x;

      // defs
      s += `<defs>
        <pattern id="grade-${this.modo}" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="var(--grade)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect x="${f(this.vb.x)}" y="${f(this.vb.y)}" width="${f(this.vb.w)}" height="${f(this.vb.h)}" fill="url(#grade-${this.modo})"/>`;

      // extensões dos lados (alturas e mediatrizes podem precisar)
      if (this.modo === 'altura') {
        for (let i = 0; i < 3; i++) {
          const c = est.c[i]; const [B, C] = this.lado(i);
          const t = c.travada ? this.tExato(i) : c.t;
          if (t < 0 || t > 1) {
            const fimExt = V.lerp(B, C, t);
            const ini = t < 0 ? B : C;
            s += `<line x1="${f(ini.x)}" y1="${f(ini.y)}" x2="${f(fimExt.x)}" y2="${f(fimExt.y)}" class="extensao"/>`;
          }
        }
      }

      // circunferência
      const N = this.concluida() ? this.pontoNotavel() : null;
      if (N && est.mostrarCirculo) {
        if (this.modo === 'bissetriz') {
          const r = distToLine(N, P[0], P[1]);
          s += `<circle cx="${f(N.x)}" cy="${f(N.y)}" r="${f(r)}" class="circulo" style="stroke:${cor}"/>`;
        } else if (this.modo === 'mediatriz') {
          const r = V.dist(N, P[0]);
          s += `<circle cx="${f(N.x)}" cy="${f(N.y)}" r="${f(r)}" class="circulo" style="stroke:${cor}"/>`;
        }
      }

      // triângulo
      s += `<polygon points="${P.map((p) => f(p.x) + ',' + f(p.y)).join(' ')}" class="triangulo"/>`;

      // construções
      for (let i = 0; i < 3; i++) s += this.desenharConstrucao(i);

      // linhas prolongadas até o ponto notável (alturas fora, mediatrizes)
      if (N && this.modo === 'altura') {
        for (let i = 0; i < 3; i++) {
          const X = this.pe(i);
          // prolonga do pé (ou do vértice) até H quando H estiver fora do segmento
          const A = P[i];
          const tH = projT(N, A, X);
          if (V.dist(A, X) > 1 && (tH > 1.001 || tH < -0.001)) {
            const de = tH > 1 ? X : A;
            s += `<line x1="${f(de.x)}" y1="${f(de.y)}" x2="${f(N.x)}" y2="${f(N.y)}" class="prolongamento" style="stroke:${cor}"/>`;
          }
        }
      }

      // duas travadas: mostra o cruzamento como "pista"
      if (this.nTravadas() === 2) {
        const idx = [0, 1, 2].filter((i) => est.c[i].travada);
        const r1 = this.reta(idx[0]), r2 = this.reta(idx[1]);
        const X = intersect(r1.P, r1.d, r2.P, r2.d);
        if (X && X.x > vb.x - 50 && X.x < vb.x + vb.w + 50 && X.y > vb.y - 50 && X.y < vb.y + vb.h + 50) {
          s += `<circle cx="${f(X.x)}" cy="${f(X.y)}" r="9" class="cruzamento" style="stroke:${cor}"/>`;
        }
      }

      // ângulos do triângulo
      if (est.mostrarAngulos) {
        const angs = triangleAngles(P);
        const G = centroid(P);
        for (let i = 0; i < 3; i++) {
          const dir = V.norm(V.sub(G, P[i]));
          const q = V.add(P[i], V.mul(dir, 34));
          s += `<text x="${f(q.x)}" y="${f(q.y + 5)}" class="txt-angulo" text-anchor="middle">${graus(angs[i])}</text>`;
        }
      }

      // ponto notável
      if (N) {
        s += `<circle cx="${f(N.x)}" cy="${f(N.y)}" r="7" class="ponto-notavel" style="fill:${cor}"/>`;
        s += `<text x="${f(N.x + 11)}" y="${f(N.y - 10)}" class="rotulo-notavel" style="fill:${cor}">${cfg.letra}</text>`;
        if (est.mostrarMedidas) s += this.desenharMedidasFinais(N);
      }

      // vértices (por último, para ficarem por cima)
      const G = centroid(P);
      for (let i = 0; i < 3; i++) {
        const dir = V.norm(V.sub(P[i], G));
        const lbl = V.add(P[i], V.mul(dir, 22));
        s += `<g data-drag="v${i}" class="vertice" tabindex="-1">
            <circle cx="${f(P[i].x)}" cy="${f(P[i].y)}" r="${f(22 * this.esc)}" class="alvo"/>
            <circle cx="${f(P[i].x)}" cy="${f(P[i].y)}" r="${f(8 * this.esc)}" class="ponto-vertice"/>
          </g>
          <text x="${f(lbl.x)}" y="${f(lbl.y + 7)}" class="rotulo-vertice" text-anchor="middle">${NOMES[i]}</text>`;
      }

      this.svg.innerHTML = pinta(s);
      this.atualizarStatus();
      this.host.querySelectorAll('[data-so-final]').forEach((el) => { el.hidden = !this.concluida(); });
    }

    desenharConstrucao(i) {
      const est = this.estado, P = est.P, c = est.c[i], cor = this.cfg.cor;
      const A = P[i]; const [B, C] = this.lado(i); const X = this.pe(i);
      const m = this.medidaAtual(i);
      let s = '';
      const cls = c.travada ? 'construcao travada' : 'construcao';
      const sub = NOMES[i];

      if (this.modo === 'mediatriz') {
        // marca o ponto sobre o lado
        if (c.etapa >= 1) {
          const fi = this.dirMediatriz(i) * Math.PI / 180;
          const d = { x: Math.cos(fi), y: Math.sin(fi) };
          const seg = clipLine(X, d, this.vb.x, this.vb.y, this.vb.w, this.vb.h);
          if (seg) s += `<line x1="${f(seg[0].x)}" y1="${f(seg[0].y)}" x2="${f(seg[1].x)}" y2="${f(seg[1].y)}" class="${cls}" style="stroke:${cor}"/>`;
          s += this.marcasIguais(B, X, C);
          if (c.travada) s += this.angRetoMarca(X, V.sub(C, B), d);
          else {
            const R = V.add(X, V.mul(d, 80));
            s += `<line x1="${f(X.x)}" y1="${f(X.y)}" x2="${f(R.x)}" y2="${f(R.y)}" class="guia"/>`;
            s += `<g data-drag="r${i}" class="alca alca-giro"><circle cx="${f(R.x)}" cy="${f(R.y)}" r="${f(22 * this.esc)}" class="alvo"/><circle cx="${f(R.x)}" cy="${f(R.y)}" r="${f(10 * this.esc)}" class="ponto-alca"/><text x="${f(R.x)}" y="${f(R.y + 4)}" text-anchor="middle" class="icone-giro">⟳</text></g>`;
            const q = V.add(X, V.mul(V.norm(V.add(V.norm(d), V.norm(V.sub(C, B)))), 34));
            s += `<text x="${f(q.x)}" y="${f(q.y)}" class="txt-medida destaque" text-anchor="middle">${graus(m.a)}</text>`;
          }
          s += `<circle cx="${f(X.x)}" cy="${f(X.y)}" r="5" class="ponto-pe" style="fill:${cor}"/>`;
          s += this.rotuloPe(X, i, 'M');
        } else {
          s += this.medidasLado(B, X, C, m);
          s += this.alca(i, X);
        }
        return s;
      }

      // segmento do vértice até o ponto
      s += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(X.x)}" y2="${f(X.y)}" class="${cls}" style="stroke:${c.travada ? cor : ''}"/>`;

      if (this.modo === 'mediana') {
        if (c.travada) {
          s += this.marcasIguais(B, X, C);
          s += `<circle cx="${f(X.x)}" cy="${f(X.y)}" r="5" class="ponto-pe" style="fill:${cor}"/>`;
          s += this.rotuloPe(X, i, 'M');
        } else { s += this.medidasLado(B, X, C, m); s += this.alca(i, X); }
      }

      if (this.modo === 'bissetriz') {
        // arcos dos dois ângulos
        s += this.arco(A, B, X, 30, c.travada ? cor : '#E07A3F');
        s += this.arco(A, X, C, 38, c.travada ? cor : '#2F7DE1');
        if (!c.travada) {
          const u1 = V.norm(V.add(V.norm(V.sub(B, A)), V.norm(V.sub(X, A))));
          const u2 = V.norm(V.add(V.norm(V.sub(X, A)), V.norm(V.sub(C, A))));
          const q1 = V.add(A, V.mul(u1, 62)), q2 = V.add(A, V.mul(u2, 62));
          s += `<text x="${f(q1.x)}" y="${f(q1.y + 5)}" class="txt-medida" style="fill:#B4532A" text-anchor="middle">${graus(m.a)}</text>`;
          s += `<text x="${f(q2.x)}" y="${f(q2.y + 5)}" class="txt-medida" style="fill:#1F4FB8" text-anchor="middle">${graus(m.b)}</text>`;
          s += this.alca(i, X);
        } else {
          s += `<circle cx="${f(X.x)}" cy="${f(X.y)}" r="4" class="ponto-pe" style="fill:${cor}"/>`;
        }
      }

      if (this.modo === 'altura') {
        if (c.travada) {
          if (V.dist(A, X) > 1) s += this.angRetoMarca(X, V.sub(C, B), V.sub(A, X));
          s += `<circle cx="${f(X.x)}" cy="${f(X.y)}" r="4" class="ponto-pe" style="fill:${cor}"/>`;
        } else {
          const u = V.norm(V.sub(C, B));
          const w = V.norm(V.sub(A, X));
          const q = V.add(X, V.mul(V.norm(V.add(u, w)), 36));
          s += `<text x="${f(q.x)}" y="${f(q.y + 5)}" class="txt-medida destaque" text-anchor="middle">${graus(m.a)}</text>`;
          s += this.alca(i, X);
        }
      }
      void sub;
      return s;
    }

    alca(i, X) {
      const e = this.esc || 1;
      return `<g data-drag="h${i}" class="alca"><circle cx="${f(X.x)}" cy="${f(X.y)}" r="${f(22 * e)}" class="alvo"/><circle cx="${f(X.x)}" cy="${f(X.y)}" r="${f(9 * e)}" class="ponto-alca"/></g>`;
    }

    rotuloPe(X, i, letra) {
      const G = centroid(this.estado.P);
      const dir = V.norm(V.sub(X, G));
      const q = V.add(X, V.mul(dir, 20));
      return `<text x="${f(q.x)}" y="${f(q.y + 6)}" class="rotulo-pe" text-anchor="middle">${letra}<tspan class="sub" dy="5">${NOMES[i]}</tspan></text>`;
    }

    medidasLado(B, X, C, m) {
      const n = V.norm(V.perp(V.sub(C, B)));
      const G = centroid(this.estado.P);
      // normal apontando para fora do triângulo
      const mid = V.lerp(B, C, 0.5);
      const fora = V.dot(n, V.sub(mid, G)) > 0 ? n : V.mul(n, -1);
      const q1 = V.add(V.lerp(B, X, 0.5), V.mul(fora, 22));
      const q2 = V.add(V.lerp(X, C, 0.5), V.mul(fora, 22));
      return `<text x="${f(q1.x)}" y="${f(q1.y + 5)}" class="txt-medida" style="fill:#B4532A" text-anchor="middle">${cm(m.a)} cm</text>
              <text x="${f(q2.x)}" y="${f(q2.y + 5)}" class="txt-medida" style="fill:#1F4FB8" text-anchor="middle">${cm(m.b)} cm</text>`;
    }

    marcasIguais(B, X, C) {
      const n = V.mul(V.norm(V.perp(V.sub(C, B))), 7);
      const m1 = V.lerp(B, X, 0.5), m2 = V.lerp(X, C, 0.5);
      const tick = (m) => `<line x1="${f(m.x - n.x)}" y1="${f(m.y - n.y)}" x2="${f(m.x + n.x)}" y2="${f(m.y + n.y)}" class="tique"/>`;
      return tick(m1) + tick(m2);
    }

    angRetoMarca(X, u, w) {
      const a = V.mul(V.norm(u), 13), b = V.mul(V.norm(w), 13);
      // escolhe o lado de u que fica junto de w
      const p1 = V.add(X, a), p2 = V.add(V.add(X, a), b), p3 = V.add(X, b);
      return `<polyline points="${f(p1.x)},${f(p1.y)} ${f(p2.x)},${f(p2.y)} ${f(p3.x)},${f(p3.y)}" class="angulo-reto"/>`;
    }

    arco(A, P1, P2, r, cor) {
      const a1 = Math.atan2(P1.y - A.y, P1.x - A.x), a2 = Math.atan2(P2.y - A.y, P2.x - A.x);
      let d = a2 - a1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      const s1 = { x: A.x + r * Math.cos(a1), y: A.y + r * Math.sin(a1) };
      const s2 = { x: A.x + r * Math.cos(a1 + d), y: A.y + r * Math.sin(a1 + d) };
      const sweep = d > 0 ? 1 : 0;
      return `<path d="M${f(s1.x)} ${f(s1.y)} A${r} ${r} 0 0 ${sweep} ${f(s2.x)} ${f(s2.y)}" fill="none" stroke="${cor}" stroke-width="3"/>`;
    }

    desenharMedidasFinais(N) {
      const P = this.estado.P; let s = '';
      const etiqueta = (a, b, txt, cor) => {
        const m = V.lerp(a, b, 0.5);
        return `<text x="${f(m.x + 8)}" y="${f(m.y - 6)}" class="txt-medida-final" style="fill:${cor || '#14254F'}">${txt}</text>`;
      };
      if (this.modo === 'mediana') {
        // AG e GM_A
        const A = P[0]; const MA = V.lerp(P[1], P[2], 0.5);
        s += etiqueta(A, N, 'AG = ' + cm(V.dist(A, N)) + ' cm', '#B4532A');
        s += etiqueta(N, MA, 'GMₐ = ' + cm(V.dist(N, MA)) + ' cm', '#1F4FB8');
      } else if (this.modo === 'bissetriz') {
        for (let i = 0; i < 3; i++) {
          const [B, C] = this.lado(i);
          const t = projT(N, B, C); const F = V.lerp(B, C, t);
          s += `<line x1="${f(N.x)}" y1="${f(N.y)}" x2="${f(F.x)}" y2="${f(F.y)}" class="raio"/>`;
          s += etiqueta(N, F, cm(V.dist(N, F)) + ' cm');
        }
      } else if (this.modo === 'mediatriz') {
        for (let i = 0; i < 3; i++) {
          s += `<line x1="${f(N.x)}" y1="${f(N.y)}" x2="${f(P[i].x)}" y2="${f(P[i].y)}" class="raio"/>`;
          s += etiqueta(N, P[i], 'O' + NOMES[i] + ' = ' + cm(V.dist(N, P[i])) + ' cm');
        }
      } else if (this.modo === 'altura') {
        const angs = triangleAngles(P);
        s += `<text x="${f(this.vb.x + 20)}" y="${f(this.vb.y + this.vb.h - 18)}" class="txt-medida-final">Ângulos: A = ${graus(angs[0])}, B = ${graus(angs[1])}, C = ${graus(angs[2])}</text>`;
      }
      return s;
    }

    atualizarStatus() {
      const n = this.nTravadas(); const cfg = this.cfg;
      const tipo = TIPO_NOME[classify(this.estado.P)];
      let msg;
      if (n === 0) msg = `Triângulo ${tipo}. ${cfg.pista}`;
      else if (n < 3) msg = `Triângulo ${tipo}. Você já construiu ${n} de 3 ${cfg.linhas}. ${n === 2 ? 'O círculo vazado mostra onde as duas se cruzam. Será que a terceira passa por ali?' : 'Continue!'}`;
      else {
        const faltam = ['acutangulo', 'retangulo', 'obtusangulo'].filter((t) => !this.estado.testados.includes(t)).map((t) => TIPO_NOME[t]);
        msg = `Pronto! As três ${cfg.linhas} se encontram no ${cfg.ponto.toLowerCase()} (${cfg.letra}). Triângulo ${tipo}. ` +
          (faltam.length ? `Agora arraste os vértices: falta testar o triângulo ${faltam.join(' e o ')}.` : 'Você testou os três tipos de triângulo.') +
          (this.pontoFora ? ` O quadro se afastou para mostrar o ponto ${cfg.letra}, que ficou fora da área inicial.` : '');
      }
      this.status.textContent = msg;
    }
  }

  // ---------- Quadro do desafio: posto de saúde ----------
  class QuadroMapa {
    constructor(host, estado, aoMudar) {
      this.host = host; this.aoMudar = aoMudar || (() => {});
      this.estado = estado && estado.B ? estado : {
        B: [{ x: 130, y: 110 }, { x: 470, y: 150 }, { x: 250, y: 340 }],
        X: { x: 520, y: 360 }, achou: false, mostrarDica: false
      };
      host.classList.add('quadro');
      host.innerHTML = `
        <div class="quadro-area"><svg viewBox="0 0 ${W} ${H}" class="quadro-svg mapa" role="img" aria-label="Mapa com três bairros e o posto de saúde"></svg></div>
        <div class="quadro-opcoes">
          <label class="chk" data-so-achou><input type="checkbox" data-opt="mostrarDica"> Mostrar as mediatrizes</label>
        </div>
        <p class="quadro-status" aria-live="polite"></p>`;
      this.svg = host.querySelector('svg'); this.status = host.querySelector('.quadro-status');
      const chk = host.querySelector('[data-opt]');
      chk.checked = !!this.estado.mostrarDica;
      chk.addEventListener('change', () => { this.estado.mostrarDica = chk.checked; this.mudou(); });
      this.arrasto = null;
      this.svg.addEventListener('pointerdown', (e) => {
        const alvo = e.target.closest('[data-drag]'); if (!alvo) return;
        e.preventDefault(); this.arrasto = alvo.dataset.drag; this.svg.setPointerCapture(e.pointerId);
      });
      this.svg.addEventListener('pointermove', (e) => {
        if (!this.arrasto) return;
        const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const r = pt.matrixTransform(this.svg.getScreenCTM().inverse());
        const p = { x: Math.max(15, Math.min(W - 15, r.x)), y: Math.max(15, Math.min(H - 15, r.y)) };
        if (this.arrasto === 'x') this.estado.X = p;
        if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = null; this.render(); });
      });
      const fim = () => { if (this.arrasto) { this.arrasto = null; this.mudou(); } };
      this.svg.addEventListener('pointerup', fim); this.svg.addEventListener('pointercancel', fim);
      this.render();
    }
    dists() { return this.estado.B.map((b) => V.dist(b, this.estado.X)); }
    mudou() { this.render(); this.aoMudar(this.estado); }
    render() {
      const est = this.estado, B = est.B, X = est.X;
      const d = this.dists();
      const ok = Math.max(...d) - Math.min(...d) <= 0.03 * Math.max(...d);
      if (ok && !est.achou) { est.achou = true; this.ultimoAchou = true; }
      const nomes = ['Vila Azul', 'Jardim Verde', 'Morro Alto'];
      let s = `<rect width="${W}" height="${H}" class="mapa-fundo"/>
        <path d="M0 260 C 120 230, 200 300, 320 250 S 520 200, 600 230" class="rio"/>
        <path d="M40 0 L 90 420 M 0 70 L 600 40 M 380 0 L 560 420" class="rua"/>`;
      if (est.achou && est.mostrarDica) {
        for (let i = 0; i < 3; i++) {
          const a = B[i], b = B[(i + 1) % 3]; const m = V.lerp(a, b, 0.5);
          const seg = clipLine(m, V.perp(V.sub(b, a)), W, H);
          if (seg) s += `<line x1="${f(seg[0].x)}" y1="${f(seg[0].y)}" x2="${f(seg[1].x)}" y2="${f(seg[1].y)}" class="construcao travada" style="stroke:var(--c-circuncentro)"/>`;
        }
      }
      for (let i = 0; i < 3; i++) {
        s += `<line x1="${f(X.x)}" y1="${f(X.y)}" x2="${f(B[i].x)}" y2="${f(B[i].y)}" class="estrada"/>`;
        const m = V.lerp(X, B[i], 0.5);
        s += `<text x="${f(m.x + 6)}" y="${f(m.y - 6)}" class="txt-medida">${(d[i] / 40).toFixed(1).replace('.', ',')} km</text>`;
      }
      for (let i = 0; i < 3; i++) {
        s += `<g class="bairro"><rect x="${f(B[i].x - 14)}" y="${f(B[i].y - 14)}" width="28" height="28" rx="6"/><text x="${f(B[i].x)}" y="${f(B[i].y + 5)}" text-anchor="middle" class="icone-casa">⌂</text></g>
              <text x="${f(B[i].x)}" y="${f(B[i].y - 22)}" text-anchor="middle" class="rotulo-bairro">${nomes[i]}</text>`;
      }
      s += `<g data-drag="x" class="alca posto"><circle cx="${f(X.x)}" cy="${f(X.y)}" r="24" class="alvo"/><circle cx="${f(X.x)}" cy="${f(X.y)}" r="15" class="posto-fundo"/><text x="${f(X.x)}" y="${f(X.y + 6)}" text-anchor="middle" class="posto-cruz">+</text></g>`;
      this.svg.innerHTML = s;
      this.host.querySelector('[data-so-achou]').hidden = !est.achou;
      this.status.textContent = est.achou
        ? (ok ? 'Isso! O posto está à mesma distância dos três bairros.' : 'Você já encontrou o lugar certo uma vez. Consegue voltar para ele?')
        : 'Arraste o posto de saúde (+) até ele ficar à mesma distância dos três bairros.';
    }
  }


  // ---------- Quadro BICO: os quatro pontos ao mesmo tempo ----------
  const BICO_PONTOS = [
    { chave: 'G', nome: 'Baricentro', cor: 'var(--c-baricentro)', fam: 'medianas', off: [12, -12] },
    { chave: 'I', nome: 'Incentro', cor: 'var(--c-incentro)', fam: 'bissetrizes', off: [-14, -12] },
    { chave: 'O', nome: 'Circuncentro', cor: 'var(--c-circuncentro)', fam: 'mediatrizes', off: [12, 24] },
    { chave: 'H', nome: 'Ortocentro', cor: 'var(--c-ortocentro)', fam: 'alturas', off: [-14, 24] }
  ];

  class QuadroBico {
    constructor(host, estado, aoMudar) {
      this.host = host; this.aoMudar = aoMudar || (() => {});
      this.estado = estado && estado.P ? estado : {
        P: [{ x: 250, y: 90 }, { x: 120, y: 330 }, { x: 500, y: 300 }],
        linhas: { medianas: false, bissetrizes: false, mediatrizes: false, alturas: false },
        euler: false, achou: false, viuIsosceles: false
      };
      this.vb = { x: 0, y: 0, w: W, h: H };
      host.classList.add('quadro');
      host.innerHTML = `
        <div class="quadro-barra" role="toolbar" aria-label="Ferramentas do quadro BICO">
          <span class="quadro-rotulo">Começar de:</span>
          <button type="button" class="btn-mini" data-preset="escaleno">Escaleno</button>
          <button type="button" class="btn-mini" data-preset="isosceles">Isósceles</button>
          <button type="button" class="btn-mini" data-preset="obtusangulo">Obtusângulo</button>
          <button type="button" class="btn-mini" data-acao="girar">⟳ Girar</button>
        </div>
        <div class="quadro-area"><svg viewBox="0 0 ${W} ${H}" class="quadro-svg" role="img" aria-label="Quadro com baricentro, incentro, circuncentro e ortocentro do mesmo triângulo"></svg></div>
        <div class="quadro-opcoes">
          <span class="quadro-rotulo">Mostrar:</span>
          <label class="chk chk-g"><input type="checkbox" data-linha="medianas"> medianas</label>
          <label class="chk chk-i"><input type="checkbox" data-linha="bissetrizes"> bissetrizes</label>
          <label class="chk chk-o"><input type="checkbox" data-linha="mediatrizes"> mediatrizes</label>
          <label class="chk chk-h"><input type="checkbox" data-linha="alturas"> alturas</label>
          <label class="chk" data-so-achou><input type="checkbox" data-opt="euler"> curiosidade: reta de Euler</label>
        </div>
        <div class="bico-placar" aria-live="polite"></div>
        <p class="quadro-status" aria-live="polite"></p>`;
      this.svg = host.querySelector('svg'); this.status = host.querySelector('.quadro-status'); this.placar = host.querySelector('.bico-placar');
      const PRE = {
        escaleno: [{ x: 250, y: 90 }, { x: 120, y: 330 }, { x: 500, y: 300 }],
        isosceles: [{ x: 300, y: 70 }, { x: 180, y: 340 }, { x: 420, y: 340 }],
        obtusangulo: [{ x: 230, y: 230 }, { x: 110, y: 340 }, { x: 500, y: 340 }]
      };
      host.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
        this.estado.P = PRE[b.dataset.preset].map((p) => ({ ...p })); this.mudou();
      }));
      host.querySelector('[data-acao="girar"]').addEventListener('click', () => {
        const P = this.estado.P; const G = centroid(P);
        this.estado.P = P.map((p) => V.add(G, V.rot(V.sub(p, G), Math.PI / 5)));
        this.mudou();
      });
      host.querySelectorAll('[data-linha]').forEach((inp) => {
        inp.checked = !!this.estado.linhas[inp.dataset.linha];
        inp.addEventListener('change', () => { this.estado.linhas[inp.dataset.linha] = inp.checked; this.mudou(); });
      });
      const eu = host.querySelector('[data-opt="euler"]');
      eu.checked = !!this.estado.euler;
      eu.addEventListener('change', () => { this.estado.euler = eu.checked; this.mudou(); });

      this.arrasto = null;
      this.svg.addEventListener('pointerdown', (e) => {
        const alvo = e.target.closest('[data-drag]'); if (!alvo) return;
        e.preventDefault(); this.arrasto = alvo.dataset.drag; this.svg.setPointerCapture(e.pointerId);
        this.svg.classList.add('arrastando');
      });
      this.svg.addEventListener('pointermove', (e) => {
        if (!this.arrasto) return;
        const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const r = pt.matrixTransform(this.svg.getScreenCTM().inverse());
        const vb = this.vb;
        const p = { x: Math.max(vb.x + 12, Math.min(vb.x + vb.w - 12, r.x)), y: Math.max(vb.y + 12, Math.min(vb.y + vb.h - 12, r.y)) };
        const i = +this.arrasto.slice(1);
        const novo = this.estado.P.map((q) => ({ ...q })); novo[i] = p;
        if (area2(novo) < 6000) return;
        if (Math.min(V.dist(novo[0], novo[1]), V.dist(novo[1], novo[2]), V.dist(novo[0], novo[2])) < 60) return;
        this.estado.P = novo;
        if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = null; this.render(); });
      });
      const fim = (e) => {
        if (!this.arrasto) return;
        this.arrasto = null; this.svg.classList.remove('arrastando');
        try { this.svg.releasePointerCapture(e.pointerId); } catch (_) { /* nada */ }
        // "ímã": se os quatro pontos ficaram bem perto, vira equilátero exato
        if (this.espalhamento() < 16) this.virarEquilatero();
        this.mudou();
      };
      this.svg.addEventListener('pointerup', fim); this.svg.addEventListener('pointercancel', fim);
      this.render();
    }

    pontos() {
      const P = this.estado.P;
      return { G: centroid(P), I: incenter(P), O: circumcenter(P), H: orthocenter(P) };
    }
    espalhamento() {
      const q = Object.values(this.pontos()); let m = 0;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) m = Math.max(m, V.dist(q[i], q[j]));
      return m;
    }
    ladosIguais() {
      const P = this.estado.P;
      const l = [V.dist(P[1], P[2]), V.dist(P[0], P[2]), V.dist(P[0], P[1])];
      const igual = (a, b) => Math.abs(a - b) <= 0.015 * Math.max(a, b);
      return [igual(l[1], l[2]), igual(l[0], l[2]), igual(l[0], l[1])]; // [vértice 0 é o "topo", vértice 1, vértice 2]
    }
    tipoLados() {
      const iguais = this.ladosIguais().filter(Boolean).length;
      if (iguais >= 2 || this.espalhamento() < 0.5) return 'equilatero';
      if (iguais === 1) return 'isosceles';
      return 'escaleno';
    }
    virarEquilatero() {
      const P = this.estado.P; const G = centroid(P);
      const sentido = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])) > 0 ? 1 : -1;
      const v0 = V.sub(P[0], G);
      const r = (V.dist(G, P[0]) + V.dist(G, P[1]) + V.dist(G, P[2])) / 3;
      const u = V.mul(V.norm(v0), r);
      this.estado.P = [0, 1, 2].map((k) => V.add(G, V.rot(u, sentido * k * 2 * Math.PI / 3)));
    }
    mudou() {
      const t = this.tipoLados();
      if (t === 'equilatero') this.estado.achou = true;
      if (t === 'isosceles') this.estado.viuIsosceles = true;
      this.render(); this.aoMudar(this.estado);
    }
    ajustarVisao(pts) {
      if (this.arrasto) return;
      let x0 = 0, y0 = 0, x1 = W, y1 = H;
      pts.forEach((p, k) => { const m = k < 3 ? 12 : 40; x0 = Math.min(x0, p.x - m); y0 = Math.min(y0, p.y - m); x1 = Math.max(x1, p.x + m); y1 = Math.max(y1, p.y + m); });
      let w = x1 - x0, h = y1 - y0;
      if (w / h > W / H) { const nh = w * H / W; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * W / H; x0 -= (nw - w) / 2; w = nw; }
      if (w > 3 * W) { const k = 3 * W / w; const cx = x0 + w / 2, cy = y0 + h / 2; w *= k; h *= k; x0 = cx - w / 2; y0 = cy - h / 2; }
      this.vb = { x: x0, y: y0, w, h };
      this.svg.setAttribute('viewBox', `${f(x0)} ${f(y0)} ${f(w)} ${f(h)}`);
    }
    render() {
      const est = this.estado, P = est.P, pts = this.pontos();
      this.ajustarVisao(P.concat([pts.G, pts.I, pts.O, pts.H]));
      const vb = this.vb;
      const esc = Math.max(1, Math.min(2.2, (vb.w / (this.svg.clientWidth || W)) * 0.9));
      const tipo = this.tipoLados(); const juntos = tipo === 'equilatero';
      let s = `<defs><pattern id="grade-bico" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--grade)" stroke-width="1"/></pattern></defs>
        <rect x="${f(vb.x)}" y="${f(vb.y)}" width="${f(vb.w)}" height="${f(vb.h)}" fill="url(#grade-bico)"/>`;
      // eixo de simetria (isósceles)
      if (tipo === 'isosceles') {
        const k = this.ladosIguais().indexOf(true);
        const topo = P[k], mb = V.lerp(P[(k + 1) % 3], P[(k + 2) % 3], 0.5);
        const seg = clipLine(topo, V.sub(mb, topo), vb.x, vb.y, vb.w, vb.h);
        if (seg) s += `<line x1="${f(seg[0].x)}" y1="${f(seg[0].y)}" x2="${f(seg[1].x)}" y2="${f(seg[1].y)}" class="eixo"/>`;
      }
      s += `<polygon points="${P.map((p) => f(p.x) + ',' + f(p.y)).join(' ')}" class="triangulo"/>`;
      // famílias de linhas
      const L = est.linhas;
      for (let i = 0; i < 3; i++) {
        const A = P[i], B = P[(i + 1) % 3], C = P[(i + 2) % 3];
        if (L.medianas) { const M = V.lerp(B, C, 0.5); s += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(M.x)}" y2="${f(M.y)}" class="linha-bico" style="stroke:var(--c-baricentro)"/>`; }
        if (L.bissetrizes) { const b = V.dist(A, B), c = V.dist(A, C); const D = V.lerp(B, C, b / (b + c)); s += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="linha-bico" style="stroke:var(--c-incentro)"/>`; }
        if (L.mediatrizes) {
          const M = V.lerp(B, C, 0.5); const seg = clipLine(M, V.perp(V.sub(C, B)), vb.x, vb.y, vb.w, vb.h);
          if (seg) s += `<line x1="${f(seg[0].x)}" y1="${f(seg[0].y)}" x2="${f(seg[1].x)}" y2="${f(seg[1].y)}" class="linha-bico fina" style="stroke:var(--c-circuncentro)"/>`;
        }
        if (L.alturas) {
          const t = projT(A, B, C); const Ft = V.lerp(B, C, t);
          if (t < 0 || t > 1) { const ini = t < 0 ? B : C; s += `<line x1="${f(ini.x)}" y1="${f(ini.y)}" x2="${f(Ft.x)}" y2="${f(Ft.y)}" class="extensao"/>`; }
          s += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(Ft.x)}" y2="${f(Ft.y)}" class="linha-bico" style="stroke:var(--c-ortocentro)"/>`;
          const Hh = pts.H; const tH = projT(Hh, A, Ft);
          if (V.dist(A, Ft) > 1 && (tH > 1.001 || tH < -0.001)) { const de = tH > 1 ? Ft : A; s += `<line x1="${f(de.x)}" y1="${f(de.y)}" x2="${f(Hh.x)}" y2="${f(Hh.y)}" class="prolongamento" style="stroke:var(--c-ortocentro)"/>`; }
        }
      }
      // reta de Euler
      if (est.euler && !juntos && V.dist(pts.G, pts.O) > 2) {
        const seg = clipLine(pts.O, V.sub(pts.H, pts.O), vb.x, vb.y, vb.w, vb.h);
        if (seg) s += `<line x1="${f(seg[0].x)}" y1="${f(seg[0].y)}" x2="${f(seg[1].x)}" y2="${f(seg[1].y)}" class="euler"/>`;
      }
      // pontos
      if (juntos) {
        const G = pts.G;
        s += `<circle cx="${f(G.x)}" cy="${f(G.y)}" r="${f(14 * esc)}" class="bico-junto"/>`;
        BICO_PONTOS.forEach((q, k) => {
          const a = -Math.PI / 2 + k * Math.PI / 2;
          s += `<circle cx="${f(G.x + Math.cos(a) * 5 * esc)}" cy="${f(G.y + Math.sin(a) * 5 * esc)}" r="${f(4.5 * esc)}" style="fill:${q.cor}"/>`;
        });
        s += `<text x="${f(G.x)}" y="${f(G.y + 42 * esc)}" text-anchor="middle" class="rotulo-junto">G = I = O = H</text>`;
      } else {
        BICO_PONTOS.forEach((q) => {
          const p = pts[q.chave];
          s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(6.5 * esc)}" class="ponto-bico" style="fill:${q.cor}"/>`;
          s += `<text x="${f(p.x + q.off[0] * esc)}" y="${f(p.y + q.off[1] * esc)}" text-anchor="middle" class="rotulo-notavel" style="fill:${q.cor}">${q.chave}</text>`;
        });
      }
      // vértices
      const G = centroid(P);
      for (let i = 0; i < 3; i++) {
        const dir = V.norm(V.sub(P[i], G)); const lbl = V.add(P[i], V.mul(dir, 22 * Math.min(esc, 1.4)));
        s += `<g data-drag="v${i}" class="vertice"><circle cx="${f(P[i].x)}" cy="${f(P[i].y)}" r="${f(22 * esc)}" class="alvo"/><circle cx="${f(P[i].x)}" cy="${f(P[i].y)}" r="${f(8 * esc)}" class="ponto-vertice"/></g>
          <text x="${f(lbl.x)}" y="${f(lbl.y + 7)}" class="rotulo-vertice" text-anchor="middle">${NOMES[i]}</text>`;
      }
      this.svg.innerHTML = s;

      // placar
      const esp = this.espalhamento();
      this.placar.innerHTML = BICO_PONTOS.map((q) => `<span class="placar-item"><span class="bolinha" style="background:${q.cor}"></span>${q.chave} = ${q.nome}</span>`).join('') +
        `<span class="placar-distancia">Distância entre os pontos mais afastados: <b>${juntos ? '0' : cm(esp)} cm</b></span>`;
      this.host.querySelector('[data-so-achou]').hidden = !est.achou;
      let msg;
      if (juntos) msg = 'Os quatro pontos se juntaram em um só! O triângulo é equilátero: os três lados são iguais.';
      else if (tipo === 'isosceles') msg = 'Triângulo isósceles: repare que os quatro pontos ficam em cima da mesma reta, o eixo de simetria (tracejado).';
      else if (esp < 60) msg = 'Está quase! Continue ajustando os vértices para juntar os quatro pontos.';
      else msg = est.achou ? 'Arraste os vértices e observe os quatro pontos.' : 'Arraste os vértices A, B e C até os quatro pontos ficarem no mesmo lugar.';
      this.status.textContent = msg;
    }
  }

  window.Geo = { Quadro, QuadroMapa, QuadroBico, MODOS, classify, TIPO_NOME };
})();
