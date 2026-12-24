# Da landing ao site completo

Lições de um projeto em que a landing virou o site principal de uma empresa: três páginas, funções que já existiam (simulador com preço, envio de lead, pixel, aviso de cookies) e publicação por cima de um WordPress em hospedagem compartilhada. Depois veio um segundo site da mesma marca, em uma subpasta. Nada aqui é preciso para uma landing de uma página publicada na Cloudflare: leia a seção do que for fazer.

## Índice

1. Descoberta a mais
2. Estrutura do projeto e o `montar.mjs`
3. O que o cliente pediu para mudar
4. Receitas de desenho
5. Reaproveitar o que já funciona
6. Rastreamento e aviso de cookies
7. Cache e versão dos arquivos
8. Publicar ao lado de um WordPress
9. Conferências que pegaram defeito
10. Git do projeto
11. Segundo site da marca, em uma subpasta

---

## 1. Descoberta a mais

Além das perguntas do `SKILL.md`, quando já existe um site no domínio:

- **O que está no ar hoje.** Plataforma (WordPress, construtor), páginas que recebem anúncio ou têm o endereço divulgado (não podem mudar de endereço) e subdomínios. Abra o código-fonte da página atual: ele mostra o que ninguém lembra de contar.
- **O que continua funcionando.** Formulários, simuladores, integrações com o sistema da empresa. A regra é chamar o que existe, sem refazer o servidor.
- **Rastreamento.** Pixel, Tag Manager, aviso de cookies. Muitas vezes pertencem a outro prestador (o gestor de tráfego) e precisam continuar iguais.
- **Referência visual.** O que aproveitar dela e o que não pode lembrar. Se a referência for um concorrente, a primeira tela não pode parecer com a dele (seção 3).
- **Para onde vai cada produto.** Um deles pode ter site próprio, e o botão sai para lá.
- **O que o cliente não quer.** Uma forma de contato, um tipo de formulário. Pergunte antes de desenhar a seção.
- **Mídia própria.** Vídeos e fotos da empresa, o tom esperado (sério, descontraído) e se quem aparece autorizou o uso.

---

## 2. Estrutura do projeto e o `montar.mjs`

O gerador cobre uma página. Para ir além sem perder a chance de gerar de novo, as fontes ficam fora de `site/` e um passo próprio monta o resto:

```
projeto/
├── config.json     head, SEO, dados estruturados, cores e fontes
├── corpo.html      corpo da home escrito à mão, de <body> a </body>
├── paginas/        miolo das páginas internas
├── montar.mjs      roda depois do gerar.mjs
└── site/           saída; marca.css e marca.js moram aqui e o gerador não mexe neles
```

Ordem: `gerar.mjs`, `node montar.mjs`, `check.mjs`. O `check.mjs` confere todas as páginas `.html` de `site/`, inclusive as que o montar criou em pastas.

O que o montar faz, e por quê:

- **Home = `<head>` do gerador + extras + `corpo.html`.** O desenho da home fica livre e o SEO continua saindo do `config.json`.
- **Estilo e script próprios em arquivos próprios** (`marca.css`, `marca.js`), carregados depois dos da skill. Editar o `styles.css` ou o `main.js` gerados impede gerar de novo.
- **Rodar duas vezes dá o mesmo resultado.** Ele tira o que pôs antes de pôr de novo.
- **Troca de trecho do `main.js` gerado para com erro se o trecho sumiu.** Troca que não acha o alvo e segue calada vira defeito no ar depois de uma atualização da skill.
- **Páginas internas com uma função só** (`pagina()`): cabeçalho simples com "Voltar ao início" e o rodapé recortado do `corpo.html` por dois comentários. Página sem `canonical` sai com `noindex`.
- **`sitemap.xml` e `llms.txt` atualizados** com as páginas novas.
- **Textos em dois lugares.** Dúvidas e Como funciona existem no `config.json` (dados estruturados) e no `corpo.html` (a página). Deixe isso escrito no topo do montar: mudou um, muda o outro.

Esqueleto:

```js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = (f) => fileURLToPath(new URL(f, import.meta.url));
const ler = (f) => readFileSync(aqui(f), 'utf8');
// versão nos arquivos que levam ?v= (seção 7): sai a antiga, entra a desta montagem
const V = new Date().toISOString().slice(0, 16).replace(/\D/g, '');
const ARQ = /((?:styles|marca)\.css|(?:main|marca)\.js)(?:\?v=\d+)?(?=")/g;
const gravar = (f, t) => { mkdirSync(dirname(aqui(f)), { recursive: true }); writeFileSync(aqui(f), f.endsWith('.html') ? t.replace(ARQ, `$1?v=${V}`) : t); };
const c = JSON.parse(ler('config.json'));
const preencher = (t) => t
  .replace(/\{\{wa:([^}]+)\}\}/g, (_, m) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(m)}`)
  .replaceAll('{{ano}}', new Date().getFullYear());

const extras = '<link rel="stylesheet" href="/marca.css">\n<script src="/marca.js" defer></script>\n';
const corpo = preencher(ler('corpo.html'));
const rodape = corpo.match(/<!-- rodape -->[\s\S]*<!-- \/rodape -->/)[0];
const gerado = ler('site/index.html').replace(ARQ, '$1');
const head = gerado.slice(0, gerado.indexOf('</head>')).replace(extras, '');
gravar('site/index.html', `${head}${extras}</head>\n${corpo}`);

// troca exata em arquivo gerado: não repete e não falha calada
const troca = (t, de, para) => {
  if (t.includes(para)) return t;
  if (!t.includes(de)) throw new Error(`o main.js da skill mudou, não achei: ${de}`);
  return t.replace(de, para);
};
```

Dois cuidados com as páginas do gerador:

- **Privacidade.** O aviso que o gerador escreve afirma que o site não usa cookies nem formulários. Com pixel, Tag Manager, formulário ou simulador isso deixa de ser verdade: a página passa a ser a política real da empresa. Se já existe uma publicada, use o mesmo texto no mesmo endereço.
- **Endereço sem `.html`.** Só a Cloudflare Pages tira o `.html`. Em outro servidor, página interna é uma pasta com `index.html` (`site/politica-de-privacidade/index.html`).

A regra de texto da skill (sem hífen entre letras, sem travessão) vale para o texto legal também. Reescreva em vez de liberar: "Cidade – UF" vira "Cidade, UF", "impedi-lo" vira "impedir o código". `permitirHifen` fica para nome próprio.

---

## 3. O que o cliente pediu para mudar

Retornos reais, quase na ordem em que vieram. Servem de lista do que perguntar ou conferir antes de mostrar.

1. **"A primeira tela ficou parecida com a referência."** Quem conhece o concorrente percebe na hora. Da referência saem técnicas (ritmo, tipos de seção, rolagem). Composição da primeira tela, paleta e ordem dos elementos são da marca. Antes de mostrar, ponha as duas primeiras telas lado a lado.
2. **Tirar uma forma de contato** que a empresa não quer atender (um formulário de cotação por WhatsApp). Pergunte na descoberta.
3. **Um produto leva a outro site da empresa.** Guarde o endereço em uma constante do montar, porque esse site também pode mudar.
4. **Hero enxuto.** Saíram o selo, o parágrafo e a linha de prova. Ficaram título, dois botões e três números. Com menos texto, o cliente pediu para "aproveitar mais o espaço": elementos maiores e mais respiro entre eles (receita 4.1).
5. **Ícones dos cartões com movimento** (4.5) e **trechos de vídeos da empresa atrás da frase** (4.7).
6. **A tela de uma função que já existe fica como é.** No simulador, só a moldura da página mudou.
7. **"O alinhamento no celular está bugado."** O cliente testa no inspecionar do navegador, em 400 px. Confira essa largura também.
8. **Um vídeo engraçado quebrou a seriedade.** Para empresa que vende confiança, prefira atendimento, visita, bastidor de trabalho e fachada. Pergunte o tom antes de escolher os trechos.
9. **A logo com o mesmo efeito dos números** (4.2), **mais itens no trilho** e **o trilho andando com a rolagem da página** também no celular (4.6).
10. **Só o nome da empresa na aba do navegador.** O cliente viu a frase de venda na aba e pediu para ficar só a marca. O `seo.title` passa a ser a marca, e o `check.mjs` aceita esse caso.
11. **Página interna colada na borda do celular.** O modelo foi corrigido, mas toda página nova passa pela conferência em largura de celular, não só a home.
12. **Tirar o botão flutuante do WhatsApp.** O gerador aceita `"botaoFlutuante": false`. O WhatsApp continua no rodapé e nos botões de cada seção.
13. **Uma cor só para agir.** O cliente gostou do verde dos botões de um site e pediu o mesmo no outro. Botão de simular ou contratar em cor que contrasta com a da marca chama mais do que na própria cor dela (4.12).
14. **Cartões flutuantes que dá para arrastar** (4.9), **desenho do fundo que não para de se desenhar** (4.10) e **fotos de clientes em esteira** (4.11).
15. **Seção vazia no computador** ganhou um recorte do produto entrando de lado. Texto de um lado só em tela larga pede uma imagem do outro.
16. **A foto que o cliente mandou era de revista**, com o logo dela na imagem. Foto de imprensa não vai para o site. Saída: recorte oficial do fabricante, repintado na cor pedida (meça a cor na foto e mude só o matiz da parte pintada). Mostre e pergunte se fica.

---

## 4. Receitas de desenho

Tudo abaixo vai em `marca.css` e `marca.js`. Cada recurso do script roda em um `try` próprio, como no `main.js`, e nada depende de JS para o conteúdo aparecer.

### 4.1 Hero que ocupa a tela

```css
@media (min-width: 960px) {
  .hero-centro { gap: clamp(40px, 10vh, 120px); }
  .hero-centro h1 { font-size: clamp(52px, min(5.6vw, 11.5vh), 96px); }
  .hero-centro .hero-acoes { margin-top: clamp(32px, 6.5vh, 72px); }
}
```

O `min(vw, vh)` deixa o título crescer com a largura sem estourar em tela baixa. Confira em uma tela larga e baixa (2000×700), além das larguras de sempre.

### 4.2 Números que contam, e a onda na logo

- No HTML vai o valor final (`<h2 class="onda" data-ate="1.5" data-casas="1" data-pre="+R$ " data-suf=" bi">+R$ 1,5 bi</h2>`). O script conta de zero até ele quando o número aparece (`IntersectionObserver`, 1,4 s, desaceleração cúbica, `toLocaleString('pt-BR')`). Sem JS ou com movimento reduzido fica o valor final.
- `font-variant-numeric: tabular-nums` e `white-space: nowrap`, para a linha não tremer durante a contagem.
- A onda dos números é a da frase (seção 4.5 do `padrao.md`) em uma classe solta (`.onda`).
- Na logo, a própria imagem serve de máscara, então a faixa clara atravessa só o desenho:

```css
.marca::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(100deg, transparent 38%, var(--detalhe) 46%, #D8F8FF 50%, var(--detalhe) 54%, transparent 62%) 100% 0 / 250% 100%;
  -webkit-mask: url(/img/logo.png) center / 100% 100% no-repeat; mask: url(/img/logo.png) center / 100% 100% no-repeat;
  animation: onda 3s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) { .marca::after { display: none; } }
```

### 4.3 Cena sem vídeo

Sem as três tomadas, duas manchas da cor da marca derivando devagar ocupam o lugar do vídeo, e o véu fica mais leve (troque os dois `rgba` pelas cores da marca):

```css
.aurora { position: absolute; inset: 0; z-index: -2; overflow: hidden; pointer-events: none; }
.aurora::before, .aurora::after { content: ""; position: absolute; border-radius: 50%; will-change: transform; }
.aurora::before { width: 70vmax; height: 70vmax; right: -20vmax; top: -30vmax; background: radial-gradient(closest-side, rgba(139, 123, 255, 0.5), transparent); animation: deriva 18s ease-in-out infinite alternate; }
.aurora::after { width: 60vmax; height: 60vmax; left: -22vmax; bottom: -32vmax; background: radial-gradient(closest-side, rgba(92, 225, 255, 0.26), transparent); animation: deriva 24s ease-in-out infinite alternate-reverse; }
@keyframes deriva { to { transform: translate3d(-6vmax, 5vmax, 0) scale(1.15); } }
.cena.sem-video::before { opacity: 0.45; }
```

### 4.4 Muro de marcas parceiras em laço

- A lista vem uma vez no HTML. O script repete os itens (cópias com `aria-hidden` e `alt` vazio) e liga a animação. Sem movimento, a lista fica parada e centrada.
- O trilho tem `width: max-content` e anda `translateX(-50%)`. O espaço depois do último item entra na conta (`padding-right` igual ao `gap`): metade da lista precisa ser um número inteiro de voltas, senão o laço dá um tranco.
- Logo que não carrega vira o nome da marca em texto (`img.addEventListener('error', ...)`).
- No computador as duas listas viram colunas inclinadas nas laterais do hero (`perspective` e `rotateY`), uma subindo e a outra descendo. No celular, duas faixas em sentidos opostos.

### 4.5 Ícones animados nos cartões

- SVG inline, com um grupo por parte que se move e uma classe por movimento (`.a-roda`, `.a-coracao`).
- `transform-box: fill-box; transform-origin: center` em tudo que gira ou cresce: a conta passa a usar a caixa do próprio elemento, não a do SVG.
- Linha que se desenha: `pathLength="1"` no elemento e `stroke-dasharray: 1` com `stroke-dashoffset` animado.
- Um movimento diferente por ícone, lento e pequeno. Com movimento reduzido fica o ícone inteiro e parado, sem código a mais: a regra geral da skill já zera as animações.

### 4.6 Trilho preso também no celular

O modelo só prende o trilho a partir de 960 px; abaixo disso o cliente arrasta. Para a rolagem da página passar os cartões também no celular, o montar troca duas linhas do `main.js` gerado, com a função `troca` da seção 2:

```js
gravar('site/main.js', troca(troca(ler('site/main.js'),
  "var largo = window.matchMedia('(min-width: 960px)');",
  "var largo = window.matchMedia('(min-width: 960px), (min-height: 520px)');"),
  "secao.style.height = (window.innerHeight + distancia) + 'px';",
  "secao.style.height = 'calc(' + (window.CSS && CSS.supports('height', '100svh') ? '100svh' : window.innerHeight + 'px') + ' + ' + distancia + 'px)';"));
```

- A segunda condição prende em qualquer tela com 520 px ou mais de altura. Celular deitado (estreito e baixo) continua de arrastar, porque os cartões não cabem na altura.
- A altura em `svh` impede que a barra do navegador do celular, que aparece e some durante a rolagem, mude a altura da página.
- O palco inteiro (título, cartões, barra de progresso) precisa caber em uma tela. No celular: `flex-basis: min(82vw, 340px)` nos cartões, título e ícones menores, `padding-left: 16px` no trilho. Acrescente regras por altura: `@media (max-width: 959px) and (max-height: 600px)` para celular baixo e `@media (min-width: 960px) and (max-height: 820px)` para notebook.
- Custo: no celular, arrastar de lado deixa de mover os cartões. Diga isso ao cliente.

### 4.7 Vídeos da empresa atrás da frase

Trechos curtos passando com opacidade baixa: cada um aparece, fica um segundo, some, e há uma pausa antes do próximo.

1. Peça os arquivos originais ao cliente. Se só existirem na rede social da própria empresa, baixe só com o pedido dele. Confirme a autorização de quem aparece e escolha trechos no tom da marca.
2. `sh <skill>/scripts/video-frase.sh <pasta-dos-clipes> . visita.mp4,10,810 equipe.mp4,6.5 ...` grava `site/video/frase-paisagem.mp4` e `frase-retrato.mp4`. O esmaecimento vai gravado no arquivo, até o preto: um vídeo só, sem JS de troca. Seis trechos dão 15 s e menos de 1 MB por arquivo.
3. Na página o preto some com `mix-blend-mode: screen`:

```html
<section class="cena painel frase-secao sem-video" aria-label="O que fazemos">
  <div class="cena-midia aurora" aria-hidden="true"></div>
  <video class="cena-midia frase-video" muted loop playsinline preload="none" aria-hidden="true"
         data-paisagem="/video/frase-paisagem.mp4" data-retrato="/video/frase-retrato.mp4"></video>
  <canvas class="rede" aria-hidden="true"></canvas>
  <div class="wrap"><p id="frase" class="frase">Frase da marca.</p></div>
</section>
```

```css
.frase-secao { background: var(--fundo); }
.frase-video { opacity: 0.3; mix-blend-mode: screen; pointer-events: none; }
```

```js
function fundo_frase() {
  var video = document.querySelector('.frase-video');
  if (!video || reduzir || (navigator.connection && navigator.connection.saveData) || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entradas) {
    if (!entradas[entradas.length - 1].isIntersecting) return video.pause();
    if (!video.src) video.src = video.getAttribute(window.matchMedia('(orientation: portrait)').matches ? 'data-retrato' : 'data-paisagem');
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }, { rootMargin: '200px 0px' }).observe(video);
}
```

O vídeo só é baixado perto da tela, e nem isso com movimento reduzido ou economia de dados. Trocou os trechos: ponha `?v=2` no endereço (seção 7).

### 4.8 Tabela no celular sem estourar a largura

- Coluna do grid com `minmax(0, 1fr)`: com `1fr` puro a coluna cresce para caber a tabela e a página ganha rolagem lateral.
- `table-layout: fixed` com larguras nas colunas do cabeçalho, letra e respiro menores e `overflow-wrap: anywhere` como último recurso.

### 4.9 Cartões do hero que dá para arrastar

No computador, cartões de vidro flutuam nas laterais do título. A pessoa pega um com o mouse, empurra os outros com ele e solta: cada um volta ao lugar numa mola. No celular viram etiquetas paradas, porque ali arrastar é rolar a página.

O script está pronto em `<skill>/receitas/cartoes-arrastaveis.js`: copie para o `marca.js`. Ele espera este HTML dentro do `.hero` (só enfeite, por isso o `aria-hidden`):

```html
<div class="soltos" aria-hidden="true">
  <div class="soltos-lado soltos-e"><div class="solto">Casa</div><div class="solto">Carro</div></div>
  <div class="soltos-lado soltos-d"><div class="solto">Moto</div><div class="solto">Viagem</div></div>
</div>
```

```css
.soltos { display: grid; gap: 8px; }
.soltos-lado { display: flex; justify-content: center; gap: 8px; }
.solto { padding: 6px 14px; border: 1px solid var(--borda); border-radius: 9999px; background: rgba(255, 255, 255, 0.05); font: 600 13px/20px var(--titulo); }
@keyframes flutua { 50% { translate: 0 -14px; } }
/* registradas para a inclinação e o tamanho mudarem aos poucos quando o cartão é pego */
@property --giro { syntax: "<angle>"; inherits: true; initial-value: 0deg; }
@property --zoom { syntax: "<number>"; inherits: true; initial-value: 1; }
@media (min-width: 960px) {
  .soltos { display: contents; }   /* a coluna passa a se medir pelo hero, que é o que o script supõe */
  .soltos-lado { display: block; position: absolute; top: 0; bottom: 0; z-index: 1; width: 200px; pointer-events: none; }
  .soltos-lado:has(.pega) { z-index: 2; }
  .soltos-e { left: max(16px, calc(50% - 744px)); --giro: 22deg; --eixo: left; }
  .soltos-d { right: max(16px, calc(50% - 744px)); --giro: -22deg; --eixo: right; }
  .solto {
    position: absolute; left: 0; right: 0; padding: 24px; border-radius: 24px; font-size: 18px; line-height: 28px;
    background: linear-gradient(160deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.03));
    -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
    animation: flutua 7s ease-in-out infinite;
    transform: translate3d(var(--dx, 0px), var(--dy, 0px), 0) perspective(1000px) rotateY(var(--giro, 0deg)) scale(var(--zoom, 1));
    transform-origin: var(--eixo) center; transition: --giro 400ms var(--ease), --zoom 400ms var(--ease), box-shadow 300ms var(--ease);
    pointer-events: auto; cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none;
  }
  .solto.pega { z-index: 1; --giro: 0deg; --zoom: 1.05; box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55); animation-play-state: paused; cursor: grabbing; }
  .solto:nth-child(1) { top: 20%; }
  .solto:nth-child(2) { top: 54%; animation-delay: -3.5s; }
}
```

- Três movimentos no mesmo cartão sem brigar: o arrasto entra no `transform` por `--dx` e `--dy`, antes da inclinação (assim o cartão segue o mouse sem distorcer), e a flutuação usa a propriedade `translate`, que é à parte.
- A coluna tem a altura do hero e fica na frente do título: sem `pointer-events: none` nela, os botões de baixo param de receber o clique.
- Serve para o hero centralizado e sem os pilares. No hero padrão da skill (texto à esquerda, três cartões de vidro no pé) os flutuantes passam por cima do título em 960 px e dos pilares em qualquer largura: tire os pilares e centralize o texto, ou não use.
- Em repouso os cartões não podem encostar no título nem uns nos outros. Confira em 960, 1280 e na tela larga e baixa.

### 4.10 Desenho de fundo que não para

Um símbolo do negócio (chave, escudo, casa) em linha, grande e apagado atrás do título, que se desenha, fica um instante e se apaga pela outra ponta, sem fim. `pathLength="1"` em cada `path`:

```css
.desenho { position: absolute; left: 50%; top: 46%; z-index: -1; width: min(150vw, 660px); translate: -50% -50%; fill: none; stroke: var(--acao); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; opacity: 0.22; pointer-events: none; }
.js .desenho path { stroke-dasharray: 1; animation: traco 8s var(--ease) 0.3s infinite backwards; }
.js .desenho path + path { animation-name: traco-detalhe; }
@keyframes traco { 0% { stroke-dashoffset: 1; } 30%, 62% { stroke-dashoffset: 0; } 92%, 100% { stroke-dashoffset: -1; } }
@keyframes traco-detalhe { 0%, 16% { stroke-dashoffset: 1; } 32%, 58% { stroke-dashoffset: 0; } 72%, 100% { stroke-dashoffset: -1; } }
```

O contorno principal entra primeiro e sai por último; os detalhes entram depois e saem antes. Com movimento reduzido fica o desenho inteiro e parado, sem código a mais: não ponha `stroke-dashoffset: 1` fora da animação, senão ele some.

### 4.11 Esteira de fotos de clientes

Fotos de entrega e de clientes chegam aos poucos: a esteira aceita foto nova com um `<li>` a mais. É o laço da 4.4 com três diferenças: altura fixa e largura livre (retrato e paisagem convivem), pausa com o mouse em cima e tempo proporcional à quantidade.

```html
<div class="esteira"><ul class="esteira-trilho">
  <li><img src="img/cliente-chaves.webp" alt="Cliente recebendo as chaves" width="630" height="840" loading="lazy"></li>
</ul></div>
```

```css
.esteira { overflow-x: auto; scrollbar-width: none; mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); }
.esteira-trilho { display: flex; gap: 16px; width: max-content; margin: 0; padding: 0 16px 0 0; list-style: none; }
.esteira-trilho li { flex: none; height: 280px; overflow: hidden; border-radius: 24px; }
.esteira-trilho img { display: block; width: auto; height: 100%; }
.esteira.anda { overflow: hidden; }
.esteira.anda .esteira-trilho { animation: corre 140s linear infinite; }
.esteira.anda:hover .esteira-trilho { animation-play-state: paused; }
@keyframes corre { to { transform: translateX(-50%); } }
@media (min-width: 960px) { .esteira-trilho li { height: 420px; } }
```

```js
function esteira() {
  var trilho = document.querySelector('.esteira-trilho');
  if (!trilho || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fotos = [].slice.call(trilho.children);
  for (var i = 0; i < 3; i++) fotos.forEach(function (li) {
    var copia = li.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    trilho.appendChild(copia);
  });
  trilho.style.animationDuration = fotos.length * 20 + 's';   // 20 s por foto: o passo não muda quando entram fotos
  trilho.parentNode.classList.add('anda');
}
```

- Quatro cópias, e a animação anda duas: sem emenda nem em tela muito larga. Sem JS ou com movimento reduzido, fica uma fila de arrastar.
- Antes de publicar uma foto de cliente: confirme que quem aparece autorizou e borre placa, telefone em fachada, rosto de quem passava e quem está atrás do vidro. Avise o cliente do que foi borrado.
- 840 px de altura em `.webp` bastam. `width` e `height` no HTML, para a fila não pular enquanto carrega.

### 4.12 Outra cor de ação sem gerar de novo

Uma linha no `marca.css` troca todos os botões, porque eles leem variáveis: `.btn { --btn-bg: #34E3A0; }`. Escolha uma cor com contraste de 4,5 com o texto escuro do botão. Widget de terceiro que injeta o próprio estilo depois do seu pede um seletor mais forte (`main #id-do-widget .botao`), e só dá para ver isso no domínio de verdade se ele não abrir na prévia.

---

## 5. Reaproveitar o que já funciona

- **Widget que já existe** (um script que monta o formulário dentro de um `<div id>`): a página nova oferece o contêiner e carrega o mesmo script, sem cópia. Veja se ele depende do endereço da página, como um link de retorno do tipo `/pagina/?resultado=`. Se depender, o endereço fica igual.
- **Envio de lead**: mesmo endereço de destino, mesmos campos. Lead de teste cai na fila real de vendas: combine antes, e combine como apagar.
- **Testar o formulário sem criar lead**: no console, troque `window.fetch` por uma função que guarda o pedido e devolve `{ ok: true }`, e o `fbq` por outra que guarda os eventos. Preencha, envie e confira endereço, campos, um único disparo de Lead e a mesma identificação de evento no pixel e no pedido. Repita com o `fetch` falhando, para ver o caminho alternativo.
- **Formulário portado de uma página antiga**: mantenha os `id` dos campos e o script de envio continua servindo sem mudança. A ordem importa: primeiro o script que valida, depois o que envia.
- **`<noscript>`** com o caminho alternativo (WhatsApp).
- **Primeira resposta lenta do servidor** da função não é defeito da página nova. Meça a segunda chamada antes de concluir.
- **Pixel e etiquetas só no domínio de verdade**, para a prévia local não disparar evento:

```html
<script>if(/(^|\.)dominio\.com\.br$/.test(location.hostname)){var s=document.createElement("script");s.src="/rastro.js";document.head.appendChild(s)}</script>
```

---

## 6. Rastreamento e aviso de cookies

Site novo que estreia sem o aviso de cookies e sem as etiquetas do antigo quebra a medição dos anúncios, e ninguém percebe no dia.

- **Inventário** pelo código-fonte da página antiga no ar: procure `gtm`, `gtag`, `fbq` e o nome do plugin de consentimento. Confira se todas as páginas levam o mesmo conjunto.
- **Um arquivo-fonte só** (`cookies.html`), com duas partes marcadas por comentário (`<!-- cabeca -->` e `<!-- corpo -->`) e um comentário no topo dizendo de onde veio, em que data e como copiar de novo. O montar injeta em todas as páginas.
- **O carregador do Tag Manager continua preso ao aceite** (ele lê o cookie de consentimento do plugin). Acrescente o teste do domínio da seção 5.
- **CSS e JS do plugin** podem continuar servidos pelo WordPress, por endereço absoluto, enquanto ele existir. Deixe a dependência anotada.
- **Códigos de sessão do WordPress (`nonce`)** copiados junto não valem fora da página dele: apague os valores. O que dependia deles deixa de funcionar. No caso, o registro do aceite no painel do plugin passou a responder 403, e a escolha do visitante continuou valendo pelo cookie. Avise o cliente.
- **Primeira visita**: teste na prévia local ou em janela anônima. Não limpe os cookies do navegador do cliente para isso, porque ele perde os logins.

---

## 7. Cache e versão dos arquivos

- Veja o que o servidor manda guardar: `curl -sI` em um `.css`, um `.js`, uma imagem e a home. Hospedagem com plugin de cache costuma mandar o navegador guardar `.css`, `.js`, imagem e vídeo por um ano.
- Por isso o `gerar.mjs` põe `?v=<número tirado do conteúdo>` em `styles.css` e `main.js`. O montar faz o mesmo com os arquivos dele e com os que alterar (esqueleto da seção 2): tira a versão antiga antes de pôr a nova, para rodar duas vezes sem empilhar.
- Imagem ou vídeo trocado precisa de nome novo ou de `?v=` na referência. Com nome novo, apague o arquivo antigo do servidor.
- O HTML não pode ficar guardado: confira que `Expires` da home é o momento do pedido.
- O plugin de cache de página pode entregar a cópia antiga do HTML por uma regra de reescrita. A regra do site novo vai antes da dele (seção 8).

---

## 8. Publicar ao lado de um WordPress

Para trocar a home e algumas páginas de um domínio que roda WordPress em hospedagem compartilhada (cPanel), sem desinstalar nada. O WordPress segue com as outras páginas, o painel, os uploads e os endereços com parâmetro. Voltar atrás leva um minuto.

Só com a aprovação do usuário. O login no painel da hospedagem é feito por ele.

1. **Salvar o antes.** Backup completo (arquivos e banco) pelo instalador da hospedagem (Softaculous). Veja quantos backups a conta aceita e diga ao cliente onde ficou e até quando. Guarde também uma cópia do `.htaccess` com a data no nome, fora da pasta pública.
2. **Conferir colisão.** Liste a pasta pública e peça por `curl` cada nome que vai subir: nenhum pode existir. `robots.txt` e o mapa do site costumam ser virtuais do WordPress e continuam dele.
3. **Empacotar.** `python <skill>/scripts/empacotar.py . -novo` gera `site-novo.zip` com a home como `inicio.html` (o `index.php` da raiz é do WordPress) e as páginas em pasta com o sufixo de teste (`pagina-novo/`). Ficam de fora `robots.txt`, `sitemap.xml`, `404.html` e `_headers`, que só vale na Cloudflare.
4. **Enviar e testar nos nomes de teste.** Gerenciador de Arquivos: enviar o zip, extrair e apagar o zip. No domínio, abra `/inicio.html` e as pastas de teste: recursos com resposta 200, console limpo, a função reaproveitada funcionando, etiquetas carregando. O site antigo continua no ar durante o teste.
5. **Trocar.** Renomeie as pastas para os endereços finais e ponha o bloco abaixo no `.htaccess`, antes das regras do plugin de cache e do bloco do WordPress. Comentário de `.htaccess` sem acento.

```apache
# BEGIN Site novo: a home e as pastas abaixo saem dos arquivos do site novo. O WordPress segue com o resto e com os
# enderecos dele que usam parametro na raiz. Voltar: apagar este bloco e renomear as pastas.
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$
RewriteCond %{QUERY_STRING} !(^|&)(p|page_id|preview|preview_id|elementor-preview|elementor_library|s|rest_route|post_type|attachment_id|customize_changeset_uuid)=
RewriteCond %{DOCUMENT_ROOT}/inicio.html -f
RewriteRule ^$ /inicio.html [L]
RewriteCond %{DOCUMENT_ROOT}/$1/index.html -f
RewriteRule ^(pagina-um|pagina-dois)/?$ - [L]
</IfModule>
# END Site novo
```

   - A primeira regra entrega a home nova, mas deixa passar os endereços do WordPress que usam parâmetro na raiz (prévias, modelos do construtor, busca). Parâmetro de campanha (`utm_source`) cai na home nova.
   - A segunda impede que a regra do plugin de cache entregue a cópia antiga da página. Pasta de verdade já vence a página do WordPress de mesmo nome, porque o bloco dele só age quando o arquivo ou a pasta não existem.
   - As duas ficam inertes se os arquivos sumirem: nada quebra pela metade.
6. **Conferir no ar, logo em seguida.** Se qualquer endereço responder 500, volte a cópia do `.htaccess`.
   - Home com e sem parâmetro de campanha, as páginas novas com e sem a barra final.
   - Uma página que ficou no WordPress, o login do painel e um endereço com parâmetro dele.
   - Robô de rede social (`curl -A facebookexternalhit/1.1`) recebendo o `og:title` e a `og:image` novos; `http://` e `www`.
   - A home no ar igual à local, byte a byte: `cmp <(curl -s -A "$UA" -H "Accept: text/html" https://dominio/) site/index.html`.
   - Celular (seção 9).
7. **Voltar ao site antigo**: apagar o bloco e renomear as pastas. As páginas antigas continuam no banco do WordPress.

O que avisar ao cliente depois: a página de erro 404, o `robots.txt` e o mapa do site continuam os do WordPress; `/inicio.html` fica acessível como cópia da home (o `canonical` aponta para a raiz); o backup ocupa espaço até ele mandar apagar.

Para publicar de novo:

1. Gerar, montar e conferir. Compare cada arquivo local com o do ar antes de enviar: a lista do que difere tem de bater com o que você mexeu. Diferença a mais é alteração de outra pessoa no servidor, e vale parar e perguntar.
2. `python <skill>/scripts/empacotar.py .` (sem sufixo, com os nomes finais), enviar, extrair por cima e apagar o zip do servidor e da pasta local.
3. A extração não apaga nada: foto trocada por outra de nome novo deixa a antiga no servidor. Apague a antiga.
4. Compare de novo, byte a byte, todos os arquivos do pacote.
5. Abra em um navegador de verdade, sem parâmetro no endereço, e confira o `?v=` da página antes de olhar o resto.

Cada publicação pede a aprovação do usuário, mesmo que a anterior tenha sido há uma hora.

Tropeços:

- Servidor com filtro de robôs responde 406 ao `curl` puro. Mande um `User-Agent` de navegador e `Accept: text/html`.
- Arquivo de texto pequeno pode ser lido e gravado pelas APIs do cPanel na sessão aberta pelo usuário (`execute/Fileman/list_files`, `get_file_content`, `save_file_content`; `json-api/cpanel` com `Fileman::fileop` para `extract`, `rename`, `copy` e `unlink`). Depois de gravar, leia de volta e compare com o que mandou.
- `curl` com um parâmetro qualquer no endereço, ou sem `Accept-Encoding`, pula o cache de página do plugin e mostra a versão nova enquanto o visitante recebe a antiga. Teste sem parâmetro, com `--compressed` e cabeçalhos de navegador.
- Cópia de `.htaccess` guardada na pasta pública abre pela web. Guarde na pasta acima dela.
- Ferramenta de navegador pode bloquear resposta que pareça cookie ou parâmetro de URL. Devolva contagens e sim ou não, não o conteúdo.

---

## 9. Conferências que pegaram defeito

- **Larguras**: 360, 390, 400, 1440, 1920 e uma tela larga e baixa. Em cada uma, `document.documentElement.scrollWidth === clientWidth`.
- **Todas as páginas**, não só a home. Nas internas, conte os elementos de texto que encostam na borda (`getBoundingClientRect().left < 15`).
- **Sirva `site/` na raiz do servidor local.** As páginas internas chamam `/styles.css` e `/fonts/` pela raiz: em subpasta elas abrem com o estilo errado e a conferência mente.
- **Celular no domínio de verdade, sem mexer na janela do cliente**: um `<iframe>` da mesma origem com 400×768 px, criado pelo console e removido depois, deixa medir a página por dentro.
- **Recursos**: `performance.getEntriesByType('resource').filter(r => r.responseStatus >= 400)` e imagens com `naturalWidth === 0`.
- **Vídeo**: `currentSrc`, `readyState` e `paused` depois de rolar até ele, porque antes disso ele nem foi pedido.
- **Trilho preso**: role até o meio da seção e leia o `transform` do trilho. Confira também que o último cartão chega.
- **Página velha na prévia.** O servidor local simples deixa o navegador guardar o `index.html`. Olhe o `?v=` antes de medir qualquer coisa.
- **Efeito que acontece uma vez** (frase que acende, contagem): recarregar com a página já rolada dispara tudo pela restauração da rolagem. Use `history.scrollRestoration = 'manual'` e comece do topo. Meça antes do gatilho e depois do fim da transição; no meio dela a leitura engana.
- **O efeito acontece de verdade?** A frase tinha as classes certas em cada palavra e, na tela, já chegava toda acesa. Ler a classe não basta: compare duas capturas, antes e depois.
- **Aba em segundo plano** anda a cerca de um quadro por segundo e atrasa o `resize`. Tire uma captura antes de medir. Para testar física (4.9), troque o `requestAnimationFrame` da página por uma fila e avance os quadros à mão.
- **A prévia local cai quando a sessão fica parada.** Suba de novo antes de pedir retorno ao cliente.

---

## 10. Git do projeto

- Um `.gitignore` com `*.json` esconde o `config.json`, que é a fonte do gerador. Abra a exceção.
- `.gitattributes` com `* text=auto eol=lf` na pasta do projeto: no Windows o git troca o fim de linha, e script `.sh` com CRLF não roda.
- Entram as fontes e a pasta `site/` montada, que é o registro do que está no ar.
- Antes do commit, procure dado pessoal e segredo nos trechos copiados do site antigo (os `nonce`, por exemplo).

---

## 11. Segundo site da marca, em uma subpasta

Um produto com página própria (`dominio/produto/`) ao lado do site principal, com o mesmo visual e outra cor. O endereço costuma ser o dos anúncios: não muda.

- **Uma fonte só para o visual comum.** O `montar.mjs` do segundo site copia `marca.css` e `marca.js` do principal a cada montagem, trocando o que for diferente (o `id` da seção do trilho, os caminhos). O que é só dele fica em `produto.css` e `produto.js`. Corrigiu um defeito no `styles.css` ou no `main.js`: corrija no `modelo/` da skill e gere os dois de novo.
- **Endereços relativos.** O gerador escreve `/fonts/` e companhia pela raiz, que ali é do site principal. O montar troca por relativos e para com erro se sobrar algum:

```js
const DA_RAIZ = ['/', '/politica-de-privacidade/', '/rastro.js'];   // o que é mesmo do site principal
for (const f of ['site/index.html', 'site/styles.css', 'site/marca.css', 'site/produto.css'])
  for (const [, a, b] of ler(f).matchAll(/(?:href|src|data-\w+)="(\/[^"]*)"|url\(\s*["']?(\/[^)"']*)/g)) {
    const p = (a ?? b).replace(/[?#].*/, '');
    if (!p.startsWith('//') && !DA_RAIZ.includes(p)) throw new Error(`${f}: endereço da raiz do domínio (${a ?? b})`);
  }
```

- **Prévia em subpasta.** Sirva a pasta do projeto e abra `/site/`, ao contrário do site principal. Servido na raiz, um endereço errado funciona na prévia e quebra no ar.
- **Pacote dentro da pasta.** O zip leva tudo em `produto/`, sem `robots.txt`, `sitemap.xml`, `favicon.ico`, `llms.txt`, `_headers`, `404.html` e página de privacidade: valem os da raiz. O `empacotar.py` da skill é para o site da raiz; aqui um script de dez linhas do projeto resolve.
- **A pasta de verdade não basta** quando há plugin de cache: ele entrega a cópia guardada da página antiga. Acrescente a pasta à segunda regra do `.htaccess` (seção 8). Voltar atrás é renomear a pasta.
- **Rastreamento por endereço.** Se o script de etiquetas escolhe o pixel pelo caminho da página, o segundo site usa o mesmo arquivo da raiz. Confira no ar qual pixel disparou e que o outro não disparou.
- **Fatos próprios.** Preço, tempo de mercado e números da página antiga podem contradizer os do site principal. Liste o que veio de cada lugar e peça a confirmação do cliente.
