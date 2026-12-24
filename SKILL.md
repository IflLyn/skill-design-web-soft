---
name: skill-design-web-soft
description: Cria landing pages de vendas com visual cinematográfico: fundo escuro, vídeo em tela cheia, rede de pontos que reage ao mouse, rolagem cena a cena, onda de cor nos títulos e preços, tudo em HTML, CSS e JS puros, sem build. Use sempre que o usuário pedir uma landing page, página de vendas ou site de uma página para qualquer serviço, produto ou empresa, mesmo sem citar esta skill. Use também quando a landing virar o site da empresa, com mais páginas, funções que já existem (formulário, simulador, pixel, aviso de cookies) ou a troca de um site WordPress que está no ar. Tem prioridade sobre landing-page-design ao criar uma página nova; aquela skill continua útil para revisar copy.
---

# Design web soft

Exemplo no ar: https://lsrastreamento.net.br

Um gerador monta o site a partir de um `config.json`. O desenho já está pronto e decidido: seu trabalho é entender o negócio, escrever bem o texto e conseguir boa mídia. Não redesenhe seções nem reescreva CSS, a menos que o usuário peça; o valor deste padrão é sair sempre com a mesma qualidade.

## 1. Descoberta

Pergunte uma coisa por vez, só o que ainda não estiver claro:

- Marca, domínio, WhatsApp com DDD, cidade e área de atendimento.
- O que vende e para quem é o hero.
- Preços, e o que **não** deve aparecer na página.
- Fatos que podem ser afirmados: prazos, horários, garantias, CNPJ, endereço.
- Cores da marca (fundo escuro, ação, detalhe luminoso), logo branca e símbolo, se houver.
- Palavras proibidas e obrigatórias.
- Vídeos: o usuário tem três tomadas, ou devo sugerir buscas em bancos gratuitos como o Pexels?
- Já existe site nesse domínio, ou algo que precisa continuar funcionando (formulário, simulador, pixel, aviso de cookies)? Se sim, leia `references/site-completo.md`, seção 1, antes de seguir: a descoberta e a publicação mudam.
- Há um site de referência? Pergunte o que aproveitar dele e o que não pode lembrar. Referência dá técnica, não a cara da primeira tela.

Nunca invente depoimentos, números, CNPJ, endereço ou promessas: uma página de vendas com fato falso prejudica a empresa real. Se faltar um dado, pergunte; se ele for opcional, omita o campo.

## 2. Configuração

Copie `modelo/exemplo.config.json` para a pasta do projeto como `config.json` e preencha. Pontos que costumam dar erro:

- `h1`: uma linha por item; `*palavra*` ganha a cor de detalhe.
- `cores.fundo` precisa ser escuro, e `cores.acao` precisa de contraste com ele, porque botões e a seção de planos usam texto escuro sobre a ação. O gerador avisa se não houver.
- `planos` pode sair inteiro quando não houver tabela de preços: a seção e o item do menu somem. `periodo` vazio serve para venda única.
- `recursos`: 6 itens funcionam melhor. `pilares`: 3. `duvidas`: 6 a 8, com respostas de 40 a 60 palavras que começam respondendo direto.
- `fontes`: nomes do Google Fonts. Prefira fontes variáveis (Sora, Inter, Manrope, Outfit): fontes sem os pesos 400 a 700 ficam com negrito falso.
- `botaoFlutuante`: `false` tira o botão redondo do WhatsApp do canto da tela. Sem o campo, ele aparece.
- Ícones de `pilares`: chip, celular, pino, escudo, relogio, estrela, caixa, coracao.
- `title` com 30 a 60 caracteres e `description` com 120 a 160. O `title` também pode ser só a marca, quando o cliente quiser apenas o nome na aba do navegador; ele vale para a aba e para o título da prévia do link.
- Texto sem hífen entre letras e sem travessão (`permitirHifen` libera exceções além de e-mail e Wi-Fi).

## 3. Gerar

`<skill>` é a pasta desta skill.

```bash
python <skill>/scripts/imagens.py config.json .
node <skill>/scripts/gerar.mjs config.json .
node <skill>/scripts/check.mjs config.json .
```

`gerar.mjs` precisa de internet: ele baixa as fontes do Google Fonts para `site/fonts/`, e o site publicado não chama o Google. `check.mjs` deve imprimir `ok`; ele confere todas as páginas `.html` de `site/`, inclusive as que o projeto acrescentar. Trate os avisos de `gerar.mjs` em vez de ignorá-los. O logo e o símbolo são caminhos relativos ao `config.json`. O `styles.css` e o `main.js` saem com uma versão no endereço (`?v=`), porque há servidor que manda o navegador guardar esses arquivos por um ano.

## 4. Mídia

- **Vídeo:** com as três tomadas, rode `FFMPEG=ffmpeg sh <skill>/scripts/video.sh A.mp4 B.mp4 C.mp4 .` e coloque `"video": true`. Sem vídeo, o site funciona com fundo liso e rede de pontos, mas perde boa parte do impacto: avise o usuário.
- **Ilustração do hero (opcional):** gere com a skill `anatomy` e aponte `visual` para o `.svg` ou para uma imagem. Sem `visual`, o hero fica só com texto.
- **Vídeos da própria empresa atrás da frase (opcional):** `scripts/video-frase.sh` junta trechos curtos que aparecem e somem com opacidade baixa. A receita está em `references/site-completo.md`, seção 4.7.

## 5. Conferir

Sirva `site/` na raiz de um servidor local (as páginas internas chamam `/styles.css` pela raiz) e abra no navegador. Confira em 1920, 1440, 400, 390 e 360 px, a home e as páginas internas:

- sem rolagem horizontal, e o hero não deixa a próxima seção vazar;
- menu do celular, FAQ abrindo suave, botões e links do WhatsApp;
- trilho de recursos preso à tela e chegando até o último item;
- console sem erros.

Olhe a página de verdade antes de dizer que está pronta.

## 6. Publicar

Só publique ou mexa em DNS com a aprovação do usuário. Logins e tokens são feitos por ele. O passo a passo da Cloudflare está em `references/padrao.md`, seção 13. Antes de trocar nameservers, copie os registros de e-mail existentes.

Se o domínio já roda WordPress em hospedagem compartilhada, o caminho é outro e não mexe em DNS: `references/site-completo.md`, seção 8 (salvar o antes, testar no domínio com nomes de teste, trocar pelo `.htaccess` e saber voltar).

## Referência

`references/padrao.md` explica cada componente e técnica. Leia a seção correspondente quando o usuário pedir uma mudança de design ou uma seção nova.

`references/site-completo.md` guarda o que um projeto real ensinou quando a landing virou o site da empresa: mais páginas, home com corpo próprio, os pedidos de mudança do cliente e as receitas que os atenderam (cartões que dá para arrastar, desenho que não para, esteira de fotos), funções e rastreamento reaproveitados, cache, publicação ao lado de um WordPress e um segundo site da marca em subpasta. Leia quando o pedido passar de uma página, quando já houver um site no domínio ou quando o usuário pedir um desses efeitos. `receitas/` guarda o script dos cartões, pronto para copiar.

Cores, fontes e dados da empresa ficam no `config.json`. Rodar `gerar.mjs` de novo sobrescreve `site/index.html`, `styles.css` e `main.js`. Para um ajuste manual pequeno em uma landing de uma página, faça a edição em `site/` e, a partir daí, altere o projeto direto em vez de gerar de novo. Quando o projeto crescer (corpo próprio na home, páginas a mais, estilo e script próprios), os acréscimos vão em arquivos próprios e um `montar.mjs` roda depois do gerador (`references/site-completo.md`, seção 2): assim dá para gerar de novo quando a skill melhorar.
