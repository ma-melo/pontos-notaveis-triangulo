# Caderno de Investigação: Pontos Notáveis do Triângulo

Um caderno interativo para o 8º ano em que o aluno **descobre** os pontos notáveis de um triângulo (baricentro, incentro, circuncentro e ortocentro) construindo, arrastando e testando, em vez de decorar fórmulas. No fim, envia as respostas para uma planilha do professor e pode baixar um PDF como comprovante.

## A ideia do trabalho

Em geral, os pontos notáveis são apresentados como definições prontas: "a mediana é...", "o baricentro é...". O aluno memoriza, mas raramente entende por que os três pontos de cada tipo se encontram num único lugar, nem por que isso muda quando o triângulo é obtuso.

O caderno inverte essa ordem. Em cada investigação, o aluno passa por um ciclo fixo:

1. **Construir** as linhas no quadro, arrastando o ponto vermelho até a construção ficar correta.
2. **Observar** o que acontece quando arrasta os vértices A, B e C.
3. **Conjecturar**: escrever o que acha que está acontecendo.
4. **Justificar** com as próprias palavras.

Três decisões de desenho sustentam o caderno:

- **Teste nos três tipos de triângulo.** Toda investigação exige testar acutângulo, retângulo e obtusângulo. Muitos alunos acham que a propriedade só vale para o triângulo "bonito" que apareceu no livro.
- **Construção só fixa quando está certa.** Medidas aparecem ao vivo, e a altura só se fixa com 90°. Isso obriga a usar a ideia de perpendicularidade, em vez de estimar "de olho".
- **Seção BICO.** Os quatro pontos são colocados no mesmo triângulo. O aluno arrasta os vértices até os quatro coincidirem (triângulo equilátero) e observa o caso isósceles, em que eles ficam alinhados no eixo de simetria. Isso junta as quatro ideias numa única figura.

## Sequência do caderno

| Aba | O que acontece |
|---|---|
| Início | O aluno informa nome, turma e número. Explica-se como o caderno funciona |
| Conceitos | Organizador prévio: ponto notável, as quatro linhas, tipos de triângulo e a ideia de lugar geométrico, com figuras |
| Aquecimento | 5 perguntas para ativar o que o aluno já sabe, com retorno imediato |
| Baricentro, Incentro, Circuncentro, Ortocentro | Uma investigação por ponto: construir, testar nos três tipos, conjecturar e justificar |
| BICO | Os quatro pontos juntos, com as curiosidades do isósceles e da reta de Euler |
| Juntando tudo | Tabela-resumo, o desafio do posto de saúde e uma atividade opcional com papelão |
| Fixação | 8 exercícios (★ a ★★★) com correção automática, dica, resolução após 2 tentativas e o campo “Como você pensou?” |
| Enviar | Autoavaliação, progresso, envio ao professor e PDF |

As perguntas ficam **bloqueadas** até o aluno construir e testar, para que ele não responda antes de observar.

## Como o aluno usa

1. Abre o link e preenche nome e turma na página **Início**.
2. Segue as abas na ordem sugerida.
3. Em cada investigação, constrói, testa e responde.
4. Na aba **Enviar**, confere o progresso, clica em **Enviar para o professor** e, se quiser, em **Baixar PDF** (na janela de impressão, escolha “Salvar como PDF”).

O trabalho fica salvo **no navegador** do aluno. Se ele trocar de computador ou celular, começa do zero, então o ideal é fazer tudo no mesmo aparelho.

## Replicabilidade: como montar a sua própria cópia

Tudo o que é necessário é uma conta no GitHub, uma conta Google e um navegador. Não há servidor próprio nem instalação de programas.

**O que você precisa adaptar:**

| Se você quer… | Onde mexer |
|---|---|
| Só colocar o caderno no ar para a sua turma | Passos 1 e 2 abaixo |
| Receber as respostas numa planilha sua | Passo 2 (planilha e Apps Script próprios) |
| Colocar o nome da escola e do professor no PDF | `js/config.js` (`ESCOLA` e `PROFESSOR`) |
| Mudar textos, perguntas ou exercícios | `index.html` (ver “Como editar perguntas”) |
| Trocar um gabarito | `data-gabarito` do campo, em `index.html` |
| Usar o caderno para outro conteúdo | Crie novas seções em `index.html` seguindo as existentes e adapte os quadros em `js/geo.js` |

**Passos para replicar:**

1. **Publique sua cópia** (Passo 1).
2. **Crie sua própria planilha e seu Apps Script** (Passo 2). Não reaproveite o endereço de outra pessoa: cada professor deve ter a sua planilha.
3. **Teste antes de liberar para os alunos.** Faça um envio de teste, confira a linha na planilha e baixe um PDF.
4. **Revise os gabaritos com um colega** antes de usar em aula, principalmente se mudar os exercícios.

> Ao copiar o repositório, troque o `URL_ENVIO` de `js/config.js` pelo endereço da sua planilha. O endereço atual pertence à planilha do autor original.

## Passo 1: colocar o site no ar (GitHub Pages)

1. Entre em [github.com](https://github.com) (crie uma conta, se precisar).
2. Clique em **New repository**. Dê um nome, por exemplo `pontos-notaveis`, deixe **Public** e clique em **Create repository**.
3. Na página do repositório, clique em **uploading an existing file** e arraste **só o necessário**: o `index.html`, o `README.md` e as pastas `css`, `js` e `apps-script`. Não envie `.DS_Store` nem `oi.tex`. Clique em **Commit changes**.
4. Vá em **Settings → Pages**. Em *Branch*, escolha `main` e a pasta `/ (root)`. Clique em **Save**.
5. Em 1 ou 2 minutos aparece o endereço do site, algo como `https://seu-usuario.github.io/pontos-notaveis/`. Esse é o link para os alunos.

## Passo 2: receber as respostas numa planilha (Google Apps Script)

1. Crie uma **planilha nova** no Google Planilhas (ex.: “Respostas – Pontos Notáveis”).
2. No menu, vá em **Extensões → Apps Script**.
3. Apague o que estiver no editor, cole todo o conteúdo de `apps-script/Codigo.gs` e salve (ícone de disquete).
4. Clique em **Implantar → Nova implantação**. No ícone de engrenagem, escolha **App da Web**.
   - *Executar como*: **Eu**
   - *Quem pode acessar*: **Qualquer pessoa**
5. Clique em **Implantar**, autorize com a sua conta Google (vai aparecer um aviso de “app não verificado”: clique em *Avançado → Acessar*). Isso é normal para scripts próprios.
6. Copie o **URL do app da Web** (termina em `/exec`).
7. No GitHub, abra `js/config.js`, clique no lápis (editar) e cole o endereço entre as aspas:
   ```js
   URL_ENVIO: 'https://script.google.com/macros/s/AKfy.../exec',
   ```
   Lembre-se da vírgula no fim da linha. Clique em **Commit changes**. Em 1 minuto o site já envia para a planilha.

**Para testar:** abra o endereço `/exec` no navegador. Deve aparecer a mensagem *“O recebimento do Caderno de Pontos Notáveis está funcionando.”* Depois faça um envio de teste pelo site e veja a linha nova na aba **Respostas** da planilha.

Cada envio vira uma linha, com nome, turma, número (Nº), progresso, se o desafio do posto foi resolvido, se cada construção foi concluída, quais tipos de triângulo o aluno testou e uma coluna para cada pergunta. As múltiplas escolhas com gabarito chegam marcadas como `[correta]` ou `[incorreta]`. Se o aluno enviar de novo, entra uma linha nova (vale a mais recente).

> **Se mudar o código do Apps Script depois**, use *Implantar → Gerenciar implantações → editar → Nova versão*, para manter o mesmo endereço.

## Passo 3 (opcional): nome da escola e do professor no PDF

Em `js/config.js`, preencha `ESCOLA` e `PROFESSOR`. Eles aparecem no cabeçalho do PDF.

## Como editar perguntas

Tudo está em `index.html`, em português e em blocos com `class="q"`.

- Para mudar um enunciado, edite o texto.
- O `data-rotulo` é o nome da coluna na planilha.
- Nos exercícios de fixação, `data-gabarito` é a resposta certa (aceita vírgula, “cm” e “°”).
- Para uma questão de múltipla escolha com gabarito, use `data-correta="letra"` e os textos `data-certo` e `data-errado` de retorno.
- Cada campo precisa de um `name` diferente.

Se você adicionar colunas novas, a planilha ganha as colunas automaticamente. Há um limite de 250 colunas por planilha.

## Exercícios de fixação: origem e gabarito

Adaptados de CEDERJ, *Geometria Básica*, Módulo 1, Aula 6 (Pontos Notáveis de um Triângulo), com enunciados simplificados para o 8º ano e figuras redesenhadas. Os exercícios de demonstração formal do material original não foram incluídos.

| Nº | Origem no material | Resposta |
|---|---|---|
| 1 | Proposto 9 | a) circuncentro e ortocentro; b) circuncentro; c) ortocentro |
| 2 | Novo (baricentro 2:1) | AG = 12 cm |
| 3 | Proposto 10a | BM = 10 cm |
| 4 | Resolvido 2 (com AC = 60 cm e o ângulo reto em B explícito) | TS = 10 cm |
| 5 | Resolvido 4 | 135° |
| 6 | Proposto 7 (pergunta adaptada: pede Â) | 52° |
| 7 | Resolvido 8 | 100° |
| 8 | Proposto 3 | 36 |

Na planilha, cada resposta numérica chega como `135  [correta]  (2 tentativas)`, junto com o texto do aluno em “Como você pensou?”.

## Fundamentação

A proposta é inspirada em Silva (2021), *Aprendizagem significativa de geometria no 8º ano do Ensino Fundamental: uma experiência além do material instrucional* (PEMAT/UFRJ). A tabela mostra o que a pesquisa observou e como o caderno responde:

| O que a pesquisa observou | Como o caderno responde |
|---|---|
| Figuras estáticas: alunos não giravam a folha e traçavam a altura sem 90° | Triângulo arrastável, botão **Girar** e altura que só fixa com 90° |
| Alunos faziam “de olho” e evitavam régua e transferidor | Medidas aparecem ao vivo; a construção só fixa quando está correta |
| Dificuldade em aceitar que a propriedade vale para **qualquer** triângulo | Teste obrigatório nos três tipos (acutângulo, retângulo, obtusângulo) |
| Necessidade de cobrar justificativa escrita em cada etapa | Ciclo *construir → observar → conjecturar → justificar* em todas as páginas |
| Material concreto favorece a aprendizagem | Atividade “Mão na massa” com triângulo de papelão (baricentro) |
| Conhecimentos prévios como âncora (Ausubel) | Página de Conceitos como organizador prévio e Aquecimento com retorno imediato |
| Integrar os conteúdos (reconciliação integrativa) | Seção BICO: os quatro pontos juntos, isósceles e equilátero |

Alinhamento com a BNCC: EF08MA14 (mediatriz e bissetriz como lugares geométricos), retomando EF06MA18 e EF07MA20.

## Uso de inteligência artificial

Este caderno foi desenvolvido com apoio de ferramentas de IA. Deixo registrado o que foi feito com ajuda do Claude (Anthropic), via Claude Code:

- **Documentação:** revisão e reorganização deste README, incluindo a seção de replicabilidade.
- **Apps Script (`apps-script/Codigo.gs`):** revisão de segurança, com proteção contra injeção de fórmulas na planilha, limite de tamanho dos envios e mensagens de erro genéricas.
- **Depuração:** diagnóstico de um erro de sintaxe em `js/config.js` que impedia o envio.

As decisões pedagógicas, a escolha dos conceitos, a seleção dos exercícios e a revisão final dos conteúdos são do autor. [Completar aqui quais outras partes (textos, figuras, código de `geo.js` e `app.js`) tiveram apoio de IA.]

Recomenda-se que qualquer conteúdo gerado por IA seja **conferido por um professor** antes de ser usado com alunos. Gabaritos, enunciados e explicações precisam ser verificados, porque modelos de linguagem podem errar com segurança.

## Privacidade

O caderno coleta apenas nome, turma e número do aluno, além das respostas. Os dados vão só para a planilha do professor. Não use o envio para dados sensíveis.

Por ser um site estático, o caderno não tem conta de usuário nem banco de dados próprio. Quem tem acesso à planilha tem acesso aos envios, então compartilhe a planilha apenas com quem precisa ver as respostas.

## Limitações conhecidas

- O progresso do aluno fica no navegador. Trocar de aparelho apaga o rascunho, mas o envio já feito permanece na planilha.
- O endereço de envio é público (ele fica no código do site). Qualquer pessoa que o conheça pode enviar linhas à planilha. O código limita tamanho e formato, mas não há autenticação.
- O funcionamento depende da configuração do Apps Script e do GitHub Pages. Se algo falhar, veja a seção de testes dos Passos 1 e 2.
