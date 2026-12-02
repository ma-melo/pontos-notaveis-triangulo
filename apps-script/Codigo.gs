/**
 * Recebe os envios do "Caderno de Investigação: Pontos Notáveis do Triângulo"
 * e grava cada envio como uma linha na planilha onde este script está.
 *
 * Como instalar: veja o LEIAME.md (passo 2).
 */

const NOME_ABA = 'Respostas';

function doPost(e) {
  const trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    const dados = JSON.parse(e.postData.contents);
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const aba = planilha.getSheetByName(NOME_ABA) || planilha.insertSheet(NOME_ABA);

    // monta a linha: colunas fixas + uma coluna por pergunta
    const linha = {
      'Recebido em': new Date(),
      'Enviado pelo aluno em': dados.enviadoEm || '',
      'Nome': dados.nome || '',
      'Turma': dados.turma || '',
      'Nº': dados.numero || '',
      'Progresso': dados.progresso || '',
      'Desafio do posto resolvido': dados.desafioPosto ? 'sim' : 'não'
    };
    const construcoes = dados.construcoes || {};
    Object.keys(construcoes).forEach(function (ponto) {
      const c = construcoes[ponto];
      const nome = ponto.charAt(0).toUpperCase() + ponto.slice(1);
      linha[nome + ': construção concluída'] = c.concluida ? 'sim' : 'não';
      linha[nome + ': tipos testados'] = (c.testados || []).join(', ');
    });
    (dados.respostas || []).forEach(function (r) {
      linha[r.rotulo || r.id] = r.valor || '';
    });

    // cabeçalho: cria na primeira vez e acrescenta colunas novas se aparecerem
    let cabecalho = [];
    if (aba.getLastRow() > 0) {
      cabecalho = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    }
    Object.keys(linha).forEach(function (k) {
      if (cabecalho.indexOf(k) === -1) cabecalho.push(k);
    });
    aba.getRange(1, 1, 1, cabecalho.length).setValues([cabecalho])
      .setFontWeight('bold').setBackground('#FFF0A3').setWrap(true);
    aba.setFrozenRows(1);
    aba.setFrozenColumns(3);

    const valores = cabecalho.map(function (k) { return linha[k] !== undefined ? linha[k] : ''; });
    aba.appendRow(valores);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (erro) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: String(erro) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    trava.releaseLock();
  }
}

// Abrir o endereço /exec no navegador mostra esta mensagem: serve para testar se está publicado.
function doGet() {
  return ContentService.createTextOutput('O recebimento do Caderno de Pontos Notáveis está funcionando.');
}
