# Caderno de Investigação: Pontos Notáveis do Triângulo

Ambiente virtual de aprendizagem para o 8º ano. O aluno estuda os conceitos, constrói medianas, bissetrizes, mediatrizes e alturas, observa os quatro pontos notáveis (e o caso especial BICO), responde, justifica e faz exercícios de fixação. No fim, envia tudo para uma planilha do professor e pode baixar um PDF como comprovante.

## O que tem na pasta

| Arquivo | Para que serve |
|---|---|
| `index.html` | Todas as páginas e perguntas do caderno (dá para editar os textos aqui) |
| `css/caderno.css` | Visual de caderno |
| `js/geo.js` | Quadros interativos (geometria) |
| `js/app.js` | Navegação, salvamento automático, envio e PDF |
| `js/config.js` | **O único arquivo que o professor precisa mexer**: o endereço de envio |
| `apps-script/Codigo.gs` | Código que recebe os envios na planilha Google |

---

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
   Clique em **Commit changes**. Em 1 minuto o site já envia para a planilha.
   
   > O `js/config.js` que está no repositório já traz um endereço de envio. Só faça este passo se criar uma planilha nova; caso contrário, mantenha o endereço atual.

**Para testar:** abra o endereço `/exec` no navegador. Deve aparecer a mensagem *“O recebimento do Caderno de Pontos Notáveis está funcionando.”* Depois faça um envio de teste pelo site e veja a linha nova na aba **Respostas** da planilha.

Cada envio vira uma linha, com nome, turma, número (Nº), progresso, se o desafio do posto foi resolvido, se cada construção foi concluída, quais tipos de triângulo o aluno testou e uma coluna para cada pergunta. As múltiplas escolhas com gabarito chegam marcadas como `[correta]` ou `[incorreta]`. Se o aluno enviar de novo, entra uma linha nova (vale a mais recente).

> **Se mudar o código do Apps Script depois**, use *Implantar → Gerenciar implantações → editar → Nova versão*, para manter o mesmo endereço.

## Passo 3 (opcional): nome da escola e do professor no PDF

Em `js/config.js`, preencha `ESCOLA` e `PROFESSOR`. Eles aparecem no cabeçalho do PDF.

---

## As páginas do caderno

| Aba | O que tem |
|---|---|
| Início | Nome, turma e como o caderno funciona |
| Conceitos | Ponto notável, as quatro linhas (mediana, bissetriz, mediatriz, altura), tipos de triângulo e lugar geométrico, tudo com figuras |
| Aquecimento | 5 perguntas para conferir os conceitos, com retorno imediato |
| Baricentro, Incentro, Circuncentro, Ortocentro | Uma investigação por ponto: construir, testar nos 3 tipos de triângulo, conjecturar e justificar |
| BICO | Os quatro pontos no mesmo triângulo. O aluno arrasta os vértices até os quatro coincidirem (triângulo equilátero) e observa o isósceles (pontos alinhados no eixo de simetria). Tem uma curiosidade sobre a reta de Euler |
| Juntando tudo | Tabela-resumo, desafio do posto de saúde e atividade com papelão |
| Fixação | 8 exercícios (★ a ★★★) com correção automática, dica, resolução após 2 tentativas e campo “Como você pensou?” |
| Enviar | Autoavaliação, progresso, envio e PDF |

### Exercícios de fixação: origem e gabarito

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

Para trocar um gabarito, mude o `data-gabarito` do campo no `index.html`.

## Como o aluno usa

1. Abre o link, preenche nome e turma na página **Início**.
2. Segue as abas: Conceitos → Aquecimento → Baricentro → Incentro → Circuncentro → Ortocentro → BICO → Juntando tudo → Fixação.
3. Em cada investigação: **constrói** as três linhas no quadro (arrastando o ponto vermelho até ficar certo), **testa** os três tipos de triângulo e **responde**. As perguntas ficam bloqueadas até ele construir e testar.
4. Na aba **Enviar**, revisa o progresso, clica em **Enviar para o professor** e, se quiser, **Baixar PDF** (escolher “Salvar como PDF” na janela de impressão).

O trabalho fica salvo automaticamente **no navegador** do aluno. Se ele trocar de computador ou celular, começa do zero, então é melhor fazer tudo no mesmo aparelho.

## Como editar perguntas

Tudo está em `index.html`, em português e em blocos com `class="q"`.
- Para mudar um enunciado, edite o texto.
- O `data-rotulo` é o nome da coluna na planilha.
- Nos exercícios de fixação, `data-gabarito` é a resposta certa (aceita vírgula, “cm” e “°”).
- Para uma questão de múltipla escolha com gabarito, use `data-correta="letra"` e os textos `data-certo` e `data-errado` de retorno.
- Cada campo precisa de um `name` diferente.

## Relação com a dissertação de base

Proposta inspirada em Silva (2021), *Aprendizagem significativa de geometria no 8º ano do Ensino Fundamental: uma experiência além do material instrucional* (PEMAT/UFRJ):

| O que a pesquisa observou | Como o caderno responde |
|---|---|
| Figuras estáticas: alunos não giravam a folha e traçavam a altura sem 90° | Triângulo arrastável, botão **Girar** e altura que só fixa com 90° |
| Alunos faziam “de olho” e evitavam régua e transferidor | Medidas aparecem ao vivo; a construção só fixa quando está correta |
| Dificuldade em aceitar que a propriedade vale para **qualquer** triângulo | Teste obrigatório nos três tipos (acutângulo, retângulo, obtusângulo) |
| Necessidade de cobrar justificativa escrita em cada etapa | Ciclo *construir → observar → conjecturar → justificar* em todas as páginas |
| Material concreto favorece a aprendizagem | Atividade “Mão na massa” com triângulo de papelão (baricentro) |
| Conhecimentos prévios como âncora (Ausubel) | Página de Conceitos como organizador prévio e Aquecimento com retorno imediato |
| Integrar os conteúdos (reconciliação integrativa) | Seção BICO: os quatro pontos juntos, isósceles e equilátero |

BNCC: EF08MA14 (mediatriz e bissetriz como lugares geométricos), retomando EF06MA18 e EF07MA20.

## Privacidade

O caderno coleta apenas nome, turma e número do aluno, além das respostas. Os dados vão só para a planilha do professor. Não use o envio para dados sensíveis.
