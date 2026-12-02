/* =========================================================
   app.js — navegação, salvamento, perguntas, envio e PDF
   ========================================================= */
(function () {
  'use strict';

  const CHAVE = 'caderno-pontos-notaveis-v1';
  const VERSAO = '1.1';
  const CONFIG = window.CONFIG || {};
  const { Quadro, QuadroMapa, QuadroBico, TIPO_NOME } = window.Geo;

  const MODO_PAGINA = { mediana: 'baricentro', bissetriz: 'incentro', mediatriz: 'circuncentro', altura: 'ortocentro' };
  const PAGINA_MODO = Object.fromEntries(Object.entries(MODO_PAGINA).map(([m, p]) => [p, m]));
  const TIPOS = ['acutangulo', 'retangulo', 'obtusangulo'];

  // ---------- Estado ----------
  let estado = carregar();
  function carregar() {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (bruto) return JSON.parse(bruto);
    } catch (_) { /* navegador sem armazenamento: segue sem salvar */ }
    return { campos: {}, quadros: {}, mapa: null, bico: null, fix: {}, visitadas: [], pagina: 'inicio', enviadoEm: null };
  }
  if (!estado.fix) estado.fix = {};
  if (!estado.visitadas) estado.visitadas = [];
  let timerSalvar = null;
  function salvar() {
    clearTimeout(timerSalvar);
    timerSalvar = setTimeout(() => {
      try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (_) { /* sem armazenamento */ }
    }, 250);
  }

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // ---------- Campos (texto, escolha, seleção) ----------
  const campos = $$('input[name], textarea[name], select[name]');

  function rotuloDe(el) {
    return el.dataset.rotulo || (el.closest('[data-rotulo]') && el.closest('[data-rotulo]').dataset.rotulo) || el.name;
  }

  function restaurarCampos() {
    campos.forEach((el) => {
      const v = estado.campos[el.name];
      if (v === undefined) return;
      if (el.type === 'radio') el.checked = el.value === v;
      else el.value = v;
    });
  }

  function valorCampo(nome) {
    const v = estado.campos[nome];
    return typeof v === 'string' ? v.trim() : '';
  }

  // cópia do texto para o PDF (textarea não imprime bem textos longos)
  function espelhoImpressao(ta) {
    let d = ta.nextElementSibling;
    if (!d || !d.classList.contains('so-impressao')) {
      d = document.createElement('div');
      d.className = 'so-impressao resposta-impressa';
      ta.after(d);
    }
    d.textContent = ta.value.trim() || '(sem resposta)';
  }

  function retornoEscolha(grupo) {
    const box = grupo.closest('.q');
    const correta = grupo.dataset.correta;
    const ret = box && $('.q-retorno', box);
    if (!correta || !ret) return;
    const marcado = $('input:checked', grupo);
    if (!marcado) { ret.textContent = ''; ret.className = 'q-retorno'; return; }
    const ok = marcado.value === correta;
    ret.textContent = ok ? ret.dataset.certo : ret.dataset.errado;
    ret.className = 'q-retorno ' + (ok ? 'certo' : 'errado');
  }

  campos.forEach((el) => {
    const evento = (el.tagName === 'SELECT' || el.type === 'radio') ? 'change' : 'input';
    el.addEventListener(evento, () => {
      estado.campos[el.name] = el.value;
      if (el.type === 'radio') retornoEscolha(el.closest('.q-opcoes'));
      if (el.tagName === 'TEXTAREA') espelhoImpressao(el);
      if (el.tagName === 'SELECT') el.closest('td') && el.closest('td').classList.remove('certo', 'errado');
      if (el.name.startsWith('aluno_')) atualizarAluno();
      salvar();
      atualizarProgresso();
    });
  });

  // ---------- Quadros interativos ----------
  const quadros = {};
  $$('.quadro-host').forEach((host) => {
    const modo = host.dataset.modo;
    quadros[modo] = new Quadro(host, modo, estado.quadros[modo], (est, ev) => {
      estado.quadros[modo] = est;
      salvar();
      atualizarCondicoes();
      atualizarProgresso();
      if (ev && ev.tipo === 'travou') pulsar(host);
    });
    estado.quadros[modo] = quadros[modo].estado;
  });

  const hostMapa = $('.quadro-host-mapa');
  let mapa = null;
  if (hostMapa) {
    mapa = new QuadroMapa(hostMapa, estado.mapa, (est) => {
      estado.mapa = est; salvar(); atualizarCondicoes(); atualizarProgresso();
    });
    estado.mapa = mapa.estado;
  }

  const hostBico = $('.quadro-host-bico');
  let bico = null;
  if (hostBico) {
    bico = new QuadroBico(hostBico, estado.bico, (est) => {
      estado.bico = est; salvar(); atualizarCondicoes(); atualizarProgresso();
    });
    estado.bico = bico.estado;
  }

  function pulsar(el) {
    el.classList.remove('pulso'); void el.offsetWidth; el.classList.add('pulso');
  }

  function infoQuadro(pagina) {
    const q = quadros[PAGINA_MODO[pagina]];
    if (!q) return { concluida: false, testados: [] };
    return { concluida: q.concluida(), testados: q.estado.testados || [] };
  }

  // ---------- Condições (checklists e blocos liberados) ----------
  function condicaoOk(req) {
    const [onde, oque] = req.split(':');
    if (onde === 'mapa') return !!(mapa && mapa.estado.achou);
    if (onde === 'bico') return !!(bico && (oque === 'achou' ? bico.estado.achou : bico.estado.viuIsosceles));
    const info = infoQuadro(onde);
    if (oque === 'concluida') return info.concluida;
    if (oque === 'testados') return info.concluida && TIPOS.every((t) => info.testados.includes(t));
    return false;
  }

  function atualizarCondicoes() {
    $$('[data-checklist]').forEach((ul) => {
      const info = infoQuadro(ul.dataset.checklist);
      $$('li', ul).forEach((li) => {
        const item = li.dataset.item;
        const ok = item === 'concluida' ? info.concluida : (info.concluida && info.testados.includes(item));
        if (ok && !li.classList.contains('feito')) li.classList.add('acabou-de-fazer');
        li.classList.toggle('feito', ok);
      });
    });
    $$('[data-checklist-bico] li').forEach((li) => {
      const ok = condicaoOk('bico:' + li.dataset.item);
      if (ok && !li.classList.contains('feito')) li.classList.add('acabou-de-fazer');
      li.classList.toggle('feito', ok);
    });
    $$('.bloco-condicional').forEach((bl) => {
      const ok = condicaoOk(bl.dataset.requer);
      bl.classList.toggle('bloqueado', !ok);
      let aviso = $('.aviso-bloqueio', bl);
      if (!aviso) {
        aviso = document.createElement('p');
        aviso.className = 'aviso-bloqueio';
        aviso.innerHTML = '<span aria-hidden="true">🔒</span> ' + bl.dataset.aviso;
        bl.prepend(aviso);
      }
      aviso.hidden = ok;
      $$('input, textarea, select', bl).forEach((el) => { el.disabled = !ok; });
    });
  }

  // ---------- Progresso por página ----------
  function questaoRespondida(q) {
    const tas = $$('textarea', q), radios = $$('input[type=radio]', q), sels = $$('select', q);
    if (tas.length && tas.some((t) => valorCampo(t.name).length < 3)) return false;
    const gruposRadio = [...new Set(radios.map((r) => r.name))];
    if (gruposRadio.some((n) => !valorCampo(n))) return false;
    if ($$('input[data-gabarito]', q).some((i) => !valorCampo(i.name))) return false;
    if (sels.length && sels.some((s) => !valorCampo(s.name))) return false;
    return true;
  }

  function progressoPagina(id) {
    const pag = document.getElementById(id);
    let feito = 0, total = 0;
    if (id === 'inicio') {
      total = 2; feito = (valorCampo('aluno_nome') ? 1 : 0) + (valorCampo('aluno_turma') ? 1 : 0);
      return { feito, total };
    }
    if (id === 'conceitos') return { feito: estado.visitadas.includes('conceitos') ? 1 : 0, total: 1 };
    if (id === 'bico') {
      total += 2;
      if (condicaoOk('bico:isosceles')) feito++;
      if (condicaoOk('bico:achou')) feito++;
    }
    if (PAGINA_MODO[id]) {
      const info = infoQuadro(id);
      total += 2;
      if (info.concluida) feito++;
      if (info.concluida && TIPOS.every((t) => info.testados.includes(t))) feito++;
    }
    if (id === 'juntando') {
      const sels = $$('.tabela-resumo select', pag);
      total += 1; if (sels.every((s) => valorCampo(s.name))) feito++;
      total += 1; if (mapa && mapa.estado.achou) feito++;
    }
    $$('.q', pag).forEach((q) => {
      if (q.hasAttribute('data-opcional') || q.closest('[data-opcional]')) return;
      if (q.querySelector('#mao_1')) return; // "Mão na massa" é opcional
      total++; if (questaoRespondida(q)) feito++;
    });
    return { feito, total };
  }

  const PAGINAS = $$('.pagina').map((p) => p.id);

  function atualizarProgresso() {
    let tf = 0, tt = 0;
    const lista = $('#lista-progresso');
    if (lista) lista.innerHTML = '';
    PAGINAS.forEach((id) => {
      if (id === 'enviar') return;
      const { feito, total } = progressoPagina(id);
      tf += feito; tt += total;
      const aba = $(`.aba[data-ir="${id}"]`);
      if (aba) aba.classList.toggle('completa', total > 0 && feito === total);
      if (lista) {
        const li = document.createElement('li');
        const ok = feito === total;
        li.className = ok ? 'ok' : '';
        li.innerHTML = `<button type="button" class="link" data-ir="${id}">${document.getElementById(id).dataset.titulo}</button>
          <span class="barra"><span style="width:${total ? Math.round(100 * feito / total) : 0}%"></span></span>
          <span class="contagem">${ok ? '✓ completo' : feito + ' de ' + total}</span>`;
        lista.appendChild(li);
      }
    });
    estado.progresso = { feito: tf, total: tt };
    const abaEnv = $('.aba[data-ir="enviar"]');
    if (abaEnv) abaEnv.classList.toggle('completa', !!estado.enviadoEm);
    atualizarIdentificacao();
  }

  // ---------- Aluno ----------
  function atualizarAluno() {
    const n = valorCampo('aluno_nome'), t = valorCampo('aluno_turma');
    $('#topo-aluno').textContent = n ? `${n}${t ? ' · Turma ' + t : ''}` : '';
    atualizarIdentificacao();
  }
  function atualizarIdentificacao() {
    const el = $('#envio-identificacao'); if (!el) return;
    const n = valorCampo('aluno_nome'), t = valorCampo('aluno_turma');
    if (!n || !t) {
      el.innerHTML = '⚠️ Preencha seu <b>nome</b> e sua <b>turma</b> na página <button type="button" class="link" data-ir="inicio">Início</button> antes de enviar.';
    } else {
      const p = estado.progresso || { feito: 0, total: 0 };
      el.innerHTML = `Enviando como <b>${escapar(n)}</b>, turma <b>${escapar(t)}</b>. Progresso: <b>${p.feito} de ${p.total}</b> itens.` +
        (estado.enviadoEm ? `<br>Último envio: <b>${estado.enviadoEm}</b>. Se mudar alguma resposta, pode enviar de novo.` : '');
    }
  }
  function escapar(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  // ---------- Navegação ----------
  function irPara(id, rolar = true) {
    if (!document.getElementById(id)) id = 'inicio';
    $$('.pagina').forEach((p) => p.classList.toggle('ativa', p.id === id));
    $$('.aba').forEach((a) => {
      const ativa = a.dataset.ir === id;
      a.classList.toggle('ativa', ativa);
      if (ativa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    estado.pagina = id;
    if (!estado.visitadas.includes(id)) { estado.visitadas.push(id); setTimeout(atualizarProgresso, 0); }
    salvar();
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    if (rolar) window.scrollTo({ top: 0, behavior: 'smooth' });
    // quadros escondidos precisam redesenhar ao aparecer (medidas de tela)
    const modo = PAGINA_MODO[id];
    if (modo && quadros[modo]) quadros[modo].render();
    if (id === 'bico' && bico) bico.render();
    const ativa = $('.aba.ativa');
    if (ativa && ativa.scrollIntoView) ativa.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]');
    if (b) { e.preventDefault(); irPara(b.dataset.ir); }
  });
  window.addEventListener('hashchange', () => irPara(location.hash.slice(1), false));

  // ---------- Exercícios de fixação ----------
  const numero = (t) => {
    const limpo = String(t || '').replace(/\s|cm|°|º|graus?/gi, '').replace(',', '.');
    return limpo === '' ? NaN : Number(limpo);
  };
  function estaCerto(inp) { return Math.abs(numero(valorCampo(inp.name)) - Number(inp.dataset.gabarito)) < 0.01; }

  function mostrarExercicio(nome, apos) {
    const inp = $(`input[name="${nome}"]`); if (!inp) return;
    const reg = estado.fix[nome] || { tentativas: 0 };
    const ret = $(`.ex-retorno[data-para="${nome}"]`);
    const res = $(`.resolucao[data-para="${nome}"]`);
    if (!reg.conferido) { ret.textContent = ''; ret.className = 'ex-retorno'; }
    else if (reg.acertou) { ret.textContent = 'Resposta correta! Muito bem. Agora conte como você pensou.'; ret.className = 'ex-retorno certo'; }
    else if (reg.tentativas >= 2) { ret.textContent = 'Ainda não. A resolução apareceu logo abaixo: leia com calma, corrija e conte o que entendeu.'; ret.className = 'ex-retorno errado'; }
    else { ret.textContent = 'Ainda não. Tente de novo ou peça uma dica.'; ret.className = 'ex-retorno errado'; }
    const abrir = reg.acertou || reg.tentativas >= 2;
    if (res) { res.hidden = !abrir; if (abrir && apos) res.classList.add('aparecendo'); }
  }

  $$('[data-conferir]').forEach((btn) => btn.addEventListener('click', () => {
    const nome = btn.dataset.conferir; const inp = $(`input[name="${nome}"]`);
    if (!valorCampo(nome) || isNaN(numero(valorCampo(nome)))) {
      const ret = $(`.ex-retorno[data-para="${nome}"]`);
      ret.textContent = 'Escreva um número antes de conferir.'; ret.className = 'ex-retorno errado';
      inp.focus(); return;
    }
    const reg = estado.fix[nome] || { tentativas: 0 };
    const ok = estaCerto(inp);
    if (!reg.acertou) reg.tentativas += 1;
    reg.acertou = reg.acertou || ok; reg.conferido = true; reg.ultimoOk = ok;
    estado.fix[nome] = reg; salvar();
    mostrarExercicio(nome, true);
    if (ok) pulsar(btn.closest('.exercicio'));
  }));
  $$('input[data-gabarito]').forEach((inp) => {
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $(`[data-conferir="${inp.name}"]`).click(); } });
    inp.addEventListener('input', () => {
      const reg = estado.fix[inp.name];
      if (reg && reg.conferido) { reg.conferido = false; salvar(); mostrarExercicio(inp.name, false); }
    });
  });

  // ---------- Conferir tabela ----------
  const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const btnConf = $('#btn-conferir');
  if (btnConf) btnConf.addEventListener('click', () => {
    const sels = $$('.tabela-resumo select');
    let certos = 0, vazios = 0;
    sels.forEach((s) => {
      const td = s.closest('td');
      td.classList.remove('certo', 'errado');
      if (!s.value) { vazios++; return; }
      const ok = norm(s.value) === norm(s.dataset.certa);
      td.classList.add(ok ? 'certo' : 'errado');
      if (ok) certos++;
    });
    const ret = $('#retorno-tabela');
    if (vazios) ret.textContent = `Ainda faltam ${vazios} espaço(s) para preencher.`;
    else if (certos === sels.length) ret.textContent = 'Tudo certo! Você organizou muito bem as suas descobertas.';
    else ret.textContent = `${certos} de ${sels.length} corretos. Volte às investigações e reveja as células marcadas em vermelho.`;
  });

  // ---------- Envio ----------
  function montarEnvio() {
    const respostas = [];
    const vistos = new Set();
    campos.forEach((el) => {
      if (el.name.startsWith('aluno_') || vistos.has(el.name)) return;
      vistos.add(el.name);
      let valor = valorCampo(el.name);
      if (el.type === 'radio' && valor) {
        const marcado = document.querySelector(`input[type=radio][name="${el.name}"][value="${CSS.escape(valor)}"]`);
        const grupo = marcado && marcado.closest('.q-opcoes');
        if (marcado) valor = marcado.parentElement.textContent.trim();
        if (grupo && grupo.dataset.correta) valor += marcado.value === grupo.dataset.correta ? '  [correta]' : '  [incorreta]';
      }
      if (el.dataset.gabarito && valor) {
        const reg = estado.fix[el.name] || { tentativas: 0 };
        valor += (estaCerto(el) ? '  [correta]' : '  [incorreta]') + `  (${reg.tentativas} tentativa${reg.tentativas === 1 ? '' : 's'})`;
      }
      respostas.push({ id: el.name, rotulo: rotuloDe(el), valor });
    });
    const construcoes = {};
    Object.entries(quadros).forEach(([modo, q]) => {
      const pag = MODO_PAGINA[modo];
      construcoes[pag] = {
        concluida: q.concluida(),
        testados: (q.estado.testados || []).map((t) => TIPO_NOME[t])
      };
    });
    if (bico) construcoes.BICO = { concluida: !!bico.estado.achou, testados: bico.estado.viuIsosceles ? ['isósceles'] : [] };
    return {
      versao: VERSAO,
      enviadoEm: new Date().toLocaleString('pt-BR'),
      nome: valorCampo('aluno_nome'),
      turma: valorCampo('aluno_turma'),
      numero: valorCampo('aluno_numero'),
      progresso: `${estado.progresso.feito} de ${estado.progresso.total}`,
      desafioPosto: !!(mapa && mapa.estado.achou),
      construcoes,
      respostas
    };
  }

  const msg = $('#envio-msg');
  function mostrarMsg(texto, tipo) { msg.textContent = texto; msg.className = 'envio-msg ' + (tipo || ''); }

  $('#btn-enviar').addEventListener('click', async () => {
    atualizarProgresso();
    if (!valorCampo('aluno_nome') || !valorCampo('aluno_turma')) {
      mostrarMsg('Antes de enviar, preencha seu nome e sua turma na página Início.', 'erro');
      return;
    }
    const p = estado.progresso;
    if (p.feito < p.total && !window.confirm(`Você completou ${p.feito} de ${p.total} itens. Quer enviar mesmo assim?`)) return;
    if (!CONFIG.URL_ENVIO) {
      mostrarMsg('O envio online ainda não foi configurado pelo professor. Clique em “Baixar PDF” e entregue o arquivo.', 'erro');
      return;
    }
    const btn = $('#btn-enviar');
    btn.disabled = true; mostrarMsg('Enviando…');
    try {
      await fetch(CONFIG.URL_ENVIO, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(montarEnvio())
      });
      estado.enviadoEm = new Date().toLocaleString('pt-BR');
      salvar();
      mostrarMsg(`Enviado! (${estado.enviadoEm}) Seu professor vai receber suas respostas. Se quiser, baixe também o PDF como comprovante.`, 'ok');
      atualizarProgresso();
    } catch (err) {
      mostrarMsg('Não foi possível enviar agora (verifique a internet). Tente de novo ou baixe o PDF e entregue o arquivo.', 'erro');
    } finally {
      btn.disabled = false;
    }
  });

  // ---------- PDF ----------
  function prepararImpressao() {
    $$('textarea').forEach(espelhoImpressao);
    const cab = $('#cabecalho-impressao') || (() => {
      const d = document.createElement('div'); d.id = 'cabecalho-impressao'; d.className = 'so-impressao';
      $('#folha').prepend(d); return d;
    })();
    const p = estado.progresso || { feito: 0, total: 0 };
    cab.innerHTML = `<p><b>Caderno de Investigação: Pontos Notáveis do Triângulo</b></p>
      <p>Aluno(a): <b>${escapar(valorCampo('aluno_nome') || '—')}</b> · Turma: <b>${escapar(valorCampo('aluno_turma') || '—')}</b> · Nº ${escapar(valorCampo('aluno_numero') || '—')}</p>
      <p>Gerado em ${new Date().toLocaleString('pt-BR')} · Progresso: ${p.feito} de ${p.total} itens${CONFIG.ESCOLA ? ' · ' + escapar(CONFIG.ESCOLA) : ''}${CONFIG.PROFESSOR ? ' · Prof. ' + escapar(CONFIG.PROFESSOR) : ''}</p>`;
    Object.values(quadros).forEach((q) => q.render());
    if (bico) bico.render();
  }
  window.addEventListener('beforeprint', prepararImpressao);
  $('#btn-pdf').addEventListener('click', () => { prepararImpressao(); window.print(); });

  // ---------- Recomeçar ----------
  $('#btn-recomecar').addEventListener('click', () => {
    if (!window.confirm('Isso apaga todas as suas respostas e construções deste navegador. Tem certeza?')) return;
    try { localStorage.removeItem(CHAVE); } catch (_) { /* nada */ }
    location.hash = '';
    location.reload();
  });

  // ---------- Início ----------
  restaurarCampos();
  $$('.q-opcoes[data-correta]').forEach(retornoEscolha);
  $$('input[data-gabarito]').forEach((i) => mostrarExercicio(i.name, false));
  $$('textarea').forEach(espelhoImpressao);
  atualizarAluno();
  atualizarCondicoes();
  atualizarProgresso();
  irPara(location.hash.slice(1) || estado.pagina || 'inicio', false);
})();
