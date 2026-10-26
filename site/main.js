(function () {
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var topo = document.getElementById('topo');
  if (topo) {
    var solidar = function () {
      topo.classList.toggle('topo--solido', (window.scrollY || document.documentElement.scrollTop) > 0);
    };
    solidar();
    window.addEventListener('scroll', solidar, { passive: true });
  }

  var alvos = document.querySelectorAll('.revelar');
  if (calmo || !('IntersectionObserver' in window)) {
    alvos.forEach(function (el) { el.classList.add('visivel'); });
  } else {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visivel');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    alvos.forEach(function (el) { obs.observe(el); });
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
  var lista = document.querySelector('.projetos');
  var filtros = document.querySelectorAll('.filtro');
  filtros.forEach(function (botao) {
    botao.addEventListener('click', function () {
      var cat = botao.getAttribute('data-filtro');
      filtros.forEach(function (b) { b.setAttribute('aria-pressed', String(b === botao)); });
      lista.classList.toggle('filtrado', cat !== 'todos');
      lista.querySelectorAll('.projeto').forEach(function (p) {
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
