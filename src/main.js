(function () {
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temIO = 'IntersectionObserver' in window;
  var lista = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  /** Chama fn uma vez quando cada elemento entra na tela. */
  function aoVer(els, fn, opcoes) {
    if (!els.length) return;
    if (!temIO) { els.forEach(fn); return; }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          obs.unobserve(e.target);
          fn(e.target);
        }
      });
    }, opcoes || { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* Cabeçalho fica sólido ao sair do topo (sentinela, sem listener de scroll). */
  var topo = document.getElementById('topo');
  var sentinela = document.querySelector('.sentinela');
  if (topo && sentinela && temIO) {
    new IntersectionObserver(function (e) {
      topo.classList.toggle('topo--solido', !e[0].isIntersecting);
    }).observe(sentinela);
  } else if (topo) {
    topo.classList.add('topo--solido');
  }

  /* Revelação ao rolar. */
  var alvos = lista('.revelar');
  if (calmo) alvos.forEach(function (el) { el.classList.add('visivel'); });
  else aoVer(alvos, function (el) { el.classList.add('visivel'); });

  /* Rótulos "decodificam" ao aparecer. */
  var GLIFOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_#';
  function decodificar(el) {
    var final = el.textContent;
    var dur = 600 + final.length * 16;
    var ini = null;
    function passo(t) {
      if (ini === null) ini = t;
      var p = Math.min(1, (t - ini) / dur);
      var s = '';
      for (var i = 0; i < final.length; i++) {
        var c = final[i];
        s += c === ' ' || p >= (i + 1) / final.length ? c : GLIFOS[(Math.random() * GLIFOS.length) | 0];
      }
      el.textContent = s;
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  if (!calmo) aoVer(lista('.rotulo'), decodificar);

  /* Números do hero contam até o valor. */
  function contar(el) {
    var alvo = Number(el.getAttribute('data-contar')) || 0;
    var prefixo = el.getAttribute('data-prefixo') || '';
    var zeros = Number(el.getAttribute('data-zeros')) || 0;
    var fmt = function (n) {
      var s = String(n);
      while (s.length < zeros) s = '0' + s;
      return prefixo + s;
    };
    var ini = null;
    el.textContent = fmt(0);
    function passo(t) {
      if (ini === null) ini = t;
      var p = Math.min(1, (t - ini) / 1400);
      el.textContent = fmt(Math.round(alvo * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(passo);
    }
    setTimeout(function () { requestAnimationFrame(passo); }, 700);
  }
  if (!calmo) aoVer(lista('[data-contar]'), contar);

  /* Assinatura do "Quem somos" é digitada. */
  function digitar(el) {
    var final = el.textContent;
    var i = 0;
    el.textContent = '';
    (function prox() {
      i++;
      el.textContent = final.slice(0, i);
      if (i < final.length) setTimeout(prox, 38);
    })();
  }
  if (!calmo) aoVer(lista('[data-digitar]'), digitar, { threshold: 0.6 });

  /* Luz que segue o cursor nos cartões. */
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('.luz') : null;
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });
  }

  /* Céu do hero: estrelas que se ligam como uma rede. */
  var ceu = document.querySelector('.hero__ceu');
  var ctx = ceu && ceu.getContext && ceu.getContext('2d');
  if (ctx) {
    var hero = ceu.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pontos = [];
    var largura = 0;
    var altura = 0;
    var rato = { x: -9999, y: -9999 };
    var ativo = false;
    var quadroId = 0;
    var LIGA = 120;

    var medir = function () {
      var r = ceu.getBoundingClientRect();
      largura = r.width;
      altura = r.height;
      ceu.width = Math.round(largura * dpr);
      ceu.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, (largura * altura) / 14000));
      pontos = [];
      for (var i = 0; i < n; i++) {
        pontos.push({
          x: Math.random() * largura,
          y: Math.random() * altura,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          r: Math.random() * 1.1 + 0.4,
          f: Math.random() * Math.PI * 2,
        });
      }
    };

    var desenhar = function (t) {
      ctx.clearRect(0, 0, largura, altura);
      var i, j, p, q, dx, dy, d;
      for (i = 0; i < pontos.length; i++) {
        p = pontos[i];
        if (!calmo) {
          p.x += p.vx;
          p.y += p.vy;
          dx = rato.x - p.x;
          dy = rato.y - p.y;
          d = dx * dx + dy * dy;
          if (d < 32000) {
            p.x += dx * 0.004;
            p.y += dy * 0.004;
          }
          if (p.x < -10) p.x = largura + 10;
          if (p.x > largura + 10) p.x = -10;
          if (p.y < -10) p.y = altura + 10;
          if (p.y > altura + 10) p.y = -10;
        }
      }
      ctx.lineWidth = 0.6;
      for (i = 0; i < pontos.length; i++) {
        p = pontos[i];
        for (j = i + 1; j < pontos.length; j++) {
          q = pontos[j];
          dx = p.x - q.x;
          dy = p.y - q.y;
          d = dx * dx + dy * dy;
          if (d < LIGA * LIGA) {
            ctx.strokeStyle = 'rgba(159,178,255,' + ((1 - Math.sqrt(d) / LIGA) * 0.22).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        dx = p.x - rato.x;
        dy = p.y - rato.y;
        d = dx * dx + dy * dy;
        if (d < 160 * 160) {
          ctx.strokeStyle = 'rgba(159,178,255,' + ((1 - Math.sqrt(d) / 160) * 0.4).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(rato.x, rato.y);
          ctx.stroke();
        }
      }
      for (i = 0; i < pontos.length; i++) {
        p = pontos[i];
        ctx.fillStyle = 'rgba(238,237,247,' + (0.45 + 0.35 * Math.sin(t * 0.0012 + p.f)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    var loop = function (t) {
      desenhar(t);
      quadroId = ativo && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    var iniciar = function () {
      if (calmo) { desenhar(0); return; }
      if (ativo && !document.hidden && !quadroId) quadroId = requestAnimationFrame(loop);
    };

    medir();
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { medir(); if (calmo) desenhar(0); }).observe(ceu);
    }
    if (temIO) {
      new IntersectionObserver(function (e) { ativo = e[0].isIntersecting; iniciar(); }).observe(ceu);
    } else {
      ativo = true;
      iniciar();
    }
    document.addEventListener('visibilitychange', iniciar);
    if (hero && !calmo) {
      hero.addEventListener('pointermove', function (e) {
        var r = ceu.getBoundingClientRect();
        rato.x = e.clientX - r.left;
        rato.y = e.clientY - r.top;
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { rato.x = rato.y = -9999; });
    }
  }

  /* Vitrine do hero: desktop e celular do mesmo projeto trocam juntos. */
  var telas = document.querySelectorAll('.hero__janela .slide');
  var celulares = document.querySelectorAll('.celular .slide');
  var url = document.querySelector('.hero__janela .janela__url');
  if (telas.length > 1 && !calmo) {
    var atual = 0;
    setInterval(function () {
      if (document.hidden) return;
      telas[atual].classList.remove('slide--ativo');
      if (celulares[atual]) celulares[atual].classList.remove('slide--ativo');
      atual = (atual + 1) % telas.length;
      telas[atual].classList.add('slide--ativo');
      if (celulares[atual]) celulares[atual].classList.add('slide--ativo');
      if (url) url.textContent = telas[atual].getAttribute('data-url');
    }, 4200);
  }

  /* Filtro do portfólio. */
  var listaProjetos = document.querySelector('.projetos');
  var filtros = document.querySelectorAll('.filtro');
  filtros.forEach(function (botao) {
    botao.addEventListener('click', function () {
      var cat = botao.getAttribute('data-filtro');
      filtros.forEach(function (b) { b.setAttribute('aria-pressed', String(b === botao)); });
      listaProjetos.classList.toggle('filtrado', cat !== 'todos');
      listaProjetos.querySelectorAll('.projeto').forEach(function (p) {
        p.hidden = cat !== 'todos' && p.getAttribute('data-categoria') !== cat;
        p.classList.add('visivel');
      });
    });
  });

  /* Imagem que falhar some sem deixar ícone quebrado. */
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; }, { once: true });
  });
})();
