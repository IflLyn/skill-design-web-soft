// Cartões soltos no hero, no computador: dá para pegar um com o mouse, empurrar os outros com ele e soltar. Solto, cada
// cartão volta ao lugar numa mola. Copie para o marca.js do projeto; o HTML e o CSS estão em references/site-completo.md,
// seção 4.9. A posição de cada cartão, medida a partir do lugar de repouso, vai para o CSS por --dx e --dy.
(function () {
  var hero = document.querySelector('.hero');
  var cartoes = Array.prototype.map.call(document.querySelectorAll('.solto'), function (el) { return { el: el, x: 0, y: 0, vx: 0, vy: 0 }; });
  if (!hero || !cartoes.length || !window.PointerEvent) return;
  var largo = window.matchMedia('(min-width: 960px)');
  var MOLA = 120, FREIO = 14;   // força da mola e do freio, por segundo: volta em meio segundo, com um balanço leve
  var FOLGA = 8;                // px que sobram entre dois cartões encostados
  var preso = null, pega, ponteiro, antes, rodando = false;

  // caixa de cada cartão em repouso, em px do hero. Vem do layout: não conta a inclinação nem a flutuação.
  function medir() {
    cartoes.forEach(function (c) {
      var lado = c.el.offsetParent;
      c.w = c.el.offsetWidth;
      c.h = c.el.offsetHeight;
      c.bx = lado.offsetLeft + c.el.offsetLeft + c.w / 2;
      c.by = lado.offsetTop + c.el.offsetTop + c.h / 2;
    });
  }
  function onde(e) {
    var r = hero.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // Dois cartões um dentro do outro: recuam pelo eixo em que entraram menos (o que está na mão não recua) e trocam a
  // velocidade nesse eixo, com perda.
  function separar(a, b) {
    var lx = (a.w + b.w) / 2 + FOLGA, ly = (a.h + b.h) / 2 + FOLGA;
    // cartões que já se tocam em repouso (tela muito baixa) não se empurram: a mola nunca venceria
    if (Math.abs(b.bx - a.bx) < lx && Math.abs(b.by - a.by) < ly) return;
    var dx = b.bx + b.x - a.bx - a.x, dy = b.by + b.y - a.by - a.y;
    var px = lx - Math.abs(dx), py = ly - Math.abs(dy);
    if (px <= 0 || py <= 0) return;
    var e = px < py ? 'x' : 'y', v = 'v' + e, s = (px < py ? dx : dy) < 0 ? -1 : 1;
    var parte = a === preso ? 0 : b === preso ? 1 : 0.5;
    a[e] -= s * Math.min(px, py) * parte;
    b[e] += s * Math.min(px, py) * (1 - parte);
    if ((a[v] - b[v]) * s > 0) {
      var va = a[v];
      if (a !== preso) a[v] = b[v] * 0.6;
      if (b !== preso) b[v] = va * 0.6;
    }
  }

  function quadro(agora) {
    var dt = Math.max(0, Math.min(0.032, (agora - antes) / 1000));
    antes = agora;
    cartoes.forEach(function (c) {
      if (c === preso) {
        // segue o ponteiro, sem sair do hero; a velocidade da mão fica guardada para o empurrão e para a hora de soltar
        var x = Math.max(c.w / 2, Math.min(hero.clientWidth - c.w / 2, ponteiro.x - pega.x)) - c.bx;
        var y = Math.max(c.h / 2, Math.min(hero.clientHeight - c.h / 2, ponteiro.y - pega.y)) - c.by;
        if (dt) { c.vx = Math.max(-3000, Math.min(3000, (x - c.x) / dt)); c.vy = Math.max(-3000, Math.min(3000, (y - c.y) / dt)); }
        c.x = x;
        c.y = y;
      } else {
        c.vx += (-MOLA * c.x - FREIO * c.vx) * dt;
        c.vy += (-MOLA * c.y - FREIO * c.vy) * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
    });
    // duas passadas: o cartão empurrado pode empurrar um terceiro no mesmo quadro
    for (var n = 0; n < 2; n++)
      for (var i = 0; i < cartoes.length; i++)
        for (var j = i + 1; j < cartoes.length; j++) separar(cartoes[i], cartoes[j]);
    rodando = !!preso || cartoes.some(function (c) { return Math.abs(c.x) + Math.abs(c.y) > 0.5 || Math.abs(c.vx) + Math.abs(c.vy) > 5; });
    cartoes.forEach(function (c) {
      if (!rodando) c.x = c.y = c.vx = c.vy = 0;
      c.el.style.setProperty('--dx', c.x.toFixed(1) + 'px');
      c.el.style.setProperty('--dy', c.y.toFixed(1) + 'px');
    });
    if (rodando) requestAnimationFrame(quadro);
  }

  function mover(e) { ponteiro = onde(e); }
  function soltar() {
    preso.el.classList.remove('pega');
    preso = null;
    window.removeEventListener('pointermove', mover);
    window.removeEventListener('pointerup', soltar);
    window.removeEventListener('pointercancel', soltar);
  }
  cartoes.forEach(function (c) {
    c.el.addEventListener('pointerdown', function (e) {
      if (!largo.matches || e.button > 0 || preso) return;
      e.preventDefault();
      if (!rodando) medir();
      ponteiro = onde(e);
      pega = { x: ponteiro.x - c.bx - c.x, y: ponteiro.y - c.by - c.y };   // onde a mão pegou, a partir do centro do cartão
      preso = c;
      c.el.classList.add('pega');
      // no window: o cartão segue o ponteiro mesmo quando ele sai de cima do cartão
      window.addEventListener('pointermove', mover);
      window.addEventListener('pointerup', soltar);
      window.addEventListener('pointercancel', soltar);
      if (!rodando) {
        rodando = true;
        antes = performance.now() - 16;
        requestAnimationFrame(quadro);
      }
    });
  });
})();
