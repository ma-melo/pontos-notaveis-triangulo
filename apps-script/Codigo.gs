/**
 * Recebe os envios do "Caderno de Investigação: Pontos Notáveis do Triângulo"
 * e grava cada envio como uma linha na planilha onde este script está.
 *
 * Como instalar: veja o README.md (passo 2).
 */

const NOME_ABA = 'Respostas';
const LIMITE_BYTES = 100000;   // envio maior que isso é recusado
const MAX_RESPOSTAS = 150;     // o caderno tem bem menos perguntas que isso
const MAX_COLUNAS = 250;       // impede que envios falsos criem colunas sem fim
const PONTOS_VALIDOS = ['baricentro', 'incentro', 'circuncentro', 'ortocentro', 'bico'];

function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    trava.waitLock(20000);

    const bruto = (e && e.postData && e.postData.contents) || '';
    if (bruto.length > LIMITE_BYTES) {
      return responder({ ok: false, erro: 'Envio grande demais.' });
    }
    const dados = JSON.parse(bruto);
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const aba = planilha.getSheetByName(NOME_ABA) || planilha.insertSheet(NOME_ABA);

    // monta a linha: colunas fixas + uma coluna por pergunta
    const linha = {
      'Recebido em': new Date(),
      'Enviado pelo aluno em': limpar(dados.enviadoEm, 40),
      'Nome': limpar(dados.nome, 120),
      'Turma': limpar(dados.turma, 30),
      'Nº': limpar(dados.numero, 20),
      'Progresso': limpar(dados.progresso, 30),
      'Desafio do posto resolvido': dados.desafioPosto ? 'sim' : 'não'
    };

    const construcoes = (dados.construcoes && typeof dados.construcoes === 'object') ? dados.construcoes : {};
    Object.keys(construcoes).forEach(function (ponto) {
      if (PONTOS_VALIDOS.indexOf(String(ponto).toLowerCase()) === -1) return; // ignora chaves desconhecidas
      const c = construcoes[ponto] || {};
      const nome = ponto.charAt(0).toUpperCase() + ponto.slice(1);
      linha[nome + ': construção concluída'] = c.concluida ? 'sim' : 'não';
      linha[nome + ': tipos testados'] = limpar((Array.isArray(c.testados) ? c.testados : []).join(', '), 200);
    });

    const respostas = Array.isArray(dados.respostas) ? dados.respostas.slice(0, MAX_RESPOSTAS) : [];
    respostas.forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      const titulo = limpar(r.rotulo || r.id, 200);
      linha[titulo] = limpar(r.valor, 2000);
    });

    // cabeçalho: cria na primeira vez e acrescenta colunas novas se aparecerem
    let cabecalho = [];
    if (aba.getLastRow() > 0) {
      cabecalho = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    }
    Object.keys(linha).forEach(function (k) {
      if (cabecalho.indexOf(k) !== -1) return;
      if (cabecalho.length >= MAX_COLUNAS) return; // coluna extra não cabe: ignorada
      cabecalho.push(k);
    });
    aba.getRange(1, 1, 1, cabecalho.length).setValues([cabecalho])
      .setFontWeight('bold').setBackground('#FFF0A3').setWrap(true);
    aba.setFrozenRows(1);
    aba.setFrozenColumns(3);

    const valores = cabecalho.map(function (k) { return linha[k] !== undefined ? linha[k] : ''; });
    aba.appendRow(valores);

    return responder({ ok: true });
  } catch (erro) {
    // mensagem genérica: não devolve detalhes internos para quem envia
    console.error(erro);
    return responder({ ok: false, erro: 'Não foi possível gravar o envio.' });
  } finally {
    trava.releaseLock();
  }
}

/**
 * Deixa o texto como texto puro na planilha.
 * Sem isso, um valor começando com "=" vira fórmula (ex.: =IMAGE(...)),
 * que pode carregar imagens ou links de terceiros ao abrir a planilha.
 */
function limpar(valor, max) {
  let t = (valor === null || valor === undefined) ? '' : String(valor);
  t = t.slice(0, max || 500);
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
  return t;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Abrir o endereço /exec no navegador mostra esta mensagem: serve para testar se está publicado.
function doGet() {
  return ContentService.createTextOutput('O recebimento do Caderno de Pontos Notáveis está funcionando.');
}
