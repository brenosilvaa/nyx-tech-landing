/**
 * Monta o HTML completo da landing a partir de src/dados.mjs.
 */

import {
  site,
  contatos,
  mensagens,
  categorias,
  projetos,
  vitrine,
  servicos,
  processo,
  padrao,
  sobre,
  preco,
  depoimentos,
  faq,
} from './dados.mjs';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const whats = (numero, mensagem) => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
const dominio = (url) => new URL(url).hostname.replace(/^www\./, '');
const porId = Object.fromEntries(projetos.map((p) => [p.id, p]));
const nomeCategoria = Object.fromEntries(categorias.map((c) => [c.id, c.nome]));
const dois = (n) => String(n).padStart(2, '0');

const ICONE_WHATS =
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.3z"/></svg>';
const SETA = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M7 17 17 7M8 7h9v9"/></svg>';

const palavras = (texto) =>
  texto
    .split(' ')
    .map((p, i) => `<span class="palavra"><span style="--i:${i}">${esc(p)}</span></span>`)
    .join(' ');

/* Trilhas de circuito do fundo do contato: lado esquerdo; o direito é espelhado. */
const TRILHAS = [
  { pts: [[560, 112], [470, 112], [430, 72], [250, 72], [220, 42], [0, 42]], pad: [250, 72], t: 6, d: 0 },
  { pts: [[560, 128], [490, 128], [450, 168], [300, 168], [270, 198], [0, 198]], pad: [300, 168], t: 7, d: 1.2 },
  { pts: [[400, 168], [360, 208], [360, 330], [320, 370], [0, 370]], pad: [320, 370], t: 6.5, d: 2.4 },
  { pts: [[250, 72], [210, 112], [210, 520], [170, 560], [0, 560]], pad: [210, 520], t: 8, d: 0.6 },
  { pts: [[575, 95], [540, 60], [540, 0]], pad: null, t: 5, d: 3 },
];

function circuito() {
  const caminho = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
  const espelho = (pts) => pts.map(([x, y]) => [1200 - x, y]);
  const lados = [
    ...TRILHAS,
    ...TRILHAS.map((t) => ({ ...t, pts: espelho(t.pts), pad: t.pad && [1200 - t.pad[0], t.pad[1]], d: t.d + 1.7 })),
  ];
  const bases = lados.map((t) => `<path class="base" d="${caminho(t.pts)}"/>`).join('');
  const pulsos = lados
    .map((t) => `<path class="pulso" pathLength="1000" style="--t:${t.t}s;--d:${t.d}s" d="${caminho(t.pts)}"/>`)
    .join('');
  const pads = lados
    .filter((t) => t.pad)
    .map((t) => `<circle class="pad" cx="${t.pad[0]}" cy="${t.pad[1]}" r="3.5"/>`)
    .join('');
  return `<svg class="circuito" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${bases}${pulsos}${pads}</svg>`;
}

const marca = (classe = '') => `
  <span class="marca ${classe}">
    <img class="marca__lua" src="/img/lua.png" alt="" width="41" height="40">
    <img class="marca__nome" src="/img/nyxtech.png" alt="Nyx Tech" width="139" height="16">
  </span>`;

const janela = (url, conteudo, classe = '') => `
  <div class="janela ${classe}">
    <div class="janela__barra" aria-hidden="true">
      <span class="janela__luzes"><i></i><i></i><i></i></span>
      <span class="janela__url">${esc(url)}</span>
    </div>
    <div class="janela__tela">${conteudo}</div>
  </div>`;

function cabecalho() {
  return `
<header class="topo" id="topo">
  <div class="topo__in">
    <a class="topo__marca" href="#inicio" aria-label="Nyx Tech, início">${marca()}</a>
    <nav class="topo__nav" aria-label="Seções">
      <a href="#projetos">Projetos</a>
      <a href="#servicos">Serviços</a>
      <a href="#sobre">Quem somos</a>
      <a href="#preco">Preço</a>
      <a href="#faq">Dúvidas</a>
      <a href="#contato">Contato</a>
    </nav>
    <a class="btn btn--claro btn--p topo__cta" href="${esc(whats(contatos[0].numero, mensagens.orcamento))}" target="_blank" rel="noopener">Orçamento</a>
  </div>
  <span class="topo__progresso" aria-hidden="true"></span>
</header>`;
}

function hero() {
  const slides = vitrine.map((id, i) => porId[id]);
  const telas = slides
    .map(
      (p, i) => `<img class="slide${i === 0 ? ' slide--ativo' : ''}" src="/img/projetos/${p.id}.webp" alt="Site ${esc(p.nome)}" width="1200" height="750"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} data-url="${esc(dominio(p.url))}">`,
    )
    .join('');
  const celulares = slides
    .map(
      (p, i) => `<img class="slide${i === 0 ? ' slide--ativo' : ''}" src="/img/projetos/${p.id}-m.webp" alt="" width="390" height="844" loading="${i === 0 ? 'eager' : 'lazy'}">`,
    )
    .join('');
  const total = projetos.length;
  const valor = Number(String(preco.aPartirDe).replace(/\D/g, ''));

  return `
<section class="hero" id="inicio">
  <div class="hero__fundo" aria-hidden="true"></div>
  <div class="hero__luar" aria-hidden="true"></div>
  <canvas class="hero__ceu" aria-hidden="true"></canvas>
  <div class="hero__in">
    <div class="hero__texto">
      <p class="rotulo entrar" style="--d:.05s">Desenvolvimento web sob medida</p>
      <h1 class="hero__titulo">${palavras('Sites que trabalham pelo seu negócio.')}</h1>
      <p class="hero__apoio entrar" style="--d:.55s">A Nyx Tech projeta, desenvolve e publica sites e landing pages para empresas, com a identidade de cada marca e o contato a um toque no WhatsApp.</p>
      <div class="acoes entrar" style="--d:.7s">
        <a class="btn btn--claro" href="${esc(whats(contatos[0].numero, mensagens.orcamento))}" target="_blank" rel="noopener">${ICONE_WHATS}<span>Solicitar orçamento</span></a>
        <a class="btn btn--linha" href="#projetos">Ver projetos</a>
      </div>
      <dl class="hero__dados entrar" style="--d:.85s">
        <div><dt data-contar="${total}" data-zeros="2">${dois(total)}</dt><dd>sites publicados</dd></div>
        <div><dt data-contar="${valor}" data-prefixo="R$ ">${esc(preco.aPartirDe)}</dt><dd>a partir de</dd></div>
      </dl>
    </div>
    <div class="hero__vitrine entrar" style="--d:.4s" aria-label="Projetos publicados pela Nyx Tech">
      ${janela(dominio(slides[0].url), telas, 'hero__janela')}
      <div class="celular" aria-hidden="true"><div class="celular__tela">${celulares}</div></div>
    </div>
  </div>
</section>`;
}

function faixa() {
  const itens = ['Landing pages', 'Sites institucionais', 'Catálogos digitais', 'Páginas profissionais', 'Layout responsivo', 'WhatsApp integrado'];
  const linha = itens.map((t) => `<li>${esc(t)}</li>`).join('');
  return `
<div class="faixa" aria-hidden="true">
  <ul class="faixa__trilho">${linha}${linha}</ul>
</div>`;
}

function secaoProjetos() {
  const usadas = categorias.filter((c) => projetos.some((p) => p.categoria === c.id));
  const filtros = [
    `<button class="filtro" type="button" data-filtro="todos" aria-pressed="true">Todos <span>${dois(projetos.length)}</span></button>`,
    ...usadas.map((c) => {
      const n = projetos.filter((p) => p.categoria === c.id).length;
      return `<button class="filtro" type="button" data-filtro="${c.id}" aria-pressed="false">${esc(c.nome)} <span>${dois(n)}</span></button>`;
    }),
  ].join('');

  const cartoes = projetos
    .map(
      (p, i) => `
    <li class="projeto revelar${i < 4 ? ' projeto--largo' : ''}" data-categoria="${p.categoria}">
      <a class="projeto__link" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Visitar o site ${esc(p.nome)} (abre em nova aba)">
        ${janela(dominio(p.url), `<img src="/img/projetos/${p.id}.webp" alt="Página inicial do site ${esc(p.nome)}" width="1200" height="750" loading="lazy">`, 'luz')}
        <div class="projeto__info">
          <div>
            <p class="projeto__meta"><span>${dois(i + 1)}</span>${esc(p.tipo)}</p>
            <h3 class="projeto__nome">${esc(p.nome)}</h3>
            <p class="projeto__seg">${esc(p.segmento)}</p>
            <p class="projeto__desc">${esc(p.descricao)}</p>
          </div>
          <span class="projeto__ir">Visitar ${SETA}</span>
        </div>
      </a>
    </li>`,
    )
    .join('');

  return `
<section class="secao" id="projetos">
  <div class="secao__in">
    <header class="cabeca revelar">
      <p class="rotulo">Portfólio</p>
      <h2 class="cabeca__titulo">Projetos no ar.</h2>
      <p class="cabeca__texto">Sites reais, publicados e acessíveis. Abra qualquer um e navegue.</p>
    </header>
    <div class="filtros" role="group" aria-label="Filtrar projetos por segmento">${filtros}</div>
    <ul class="projetos">${cartoes}</ul>
    <div class="projetos__fim luz revelar">
      <p>Quer o seu negócio nesta lista?</p>
      <a class="btn btn--claro" href="${esc(whats(contatos[0].numero, mensagens.portfolio))}" target="_blank" rel="noopener">${ICONE_WHATS}<span>Conversar sobre o meu site</span></a>
    </div>
  </div>
</section>`;
}

function secaoServicos() {
  const linhas = servicos
    .map(
      (s, i) => `
    <li class="servico revelar">
      <span class="servico__n">${dois(i + 1)}</span>
      <h3 class="servico__nome">${esc(s.nome)}</h3>
      <p class="servico__texto">${esc(s.texto)}</p>
      <p class="servico__ex">Ex.: ${s.exemplos.map((id) => `<a href="${esc(porId[id].url)}" target="_blank" rel="noopener">${esc(porId[id].nome)}</a>`).join(', ')}</p>
    </li>`,
    )
    .join('');
  return `
<section class="secao secao--borda" id="servicos">
  <div class="secao__in">
    <header class="cabeca revelar">
      <p class="rotulo">Serviços</p>
      <h2 class="cabeca__titulo">O que desenvolvemos.</h2>
    </header>
    <ol class="servicos">${linhas}</ol>
  </div>
</section>`;
}

function secaoProcesso() {
  const etapas = processo
    .map(
      (e, i) => `
    <li class="etapa luz revelar" style="--i:${i}">
      <span class="etapa__n">${dois(i + 1)}</span>
      <h3 class="etapa__titulo">${esc(e.titulo)}</h3>
      <p>${esc(e.texto)}</p>
    </li>`,
    )
    .join('');
  return `
<section class="secao secao--borda" id="processo">
  <div class="secao__in">
    <header class="cabeca revelar">
      <p class="rotulo">Processo</p>
      <h2 class="cabeca__titulo">Da conversa ao site no ar.</h2>
    </header>
    <ol class="etapas">${etapas}</ol>
  </div>
</section>`;
}

function secaoPadrao() {
  const itens = padrao
    .map(
      (p) => `
    <li class="padrao__item revelar">
      <h3>${esc(p.titulo)}</h3>
      <p>${esc(p.texto)}</p>
    </li>`,
    )
    .join('');
  return `
<section class="secao secao--borda" id="preco">
  <div class="secao__in padrao">
    <header class="cabeca revelar">
      <p class="rotulo">Investimento</p>
      <h2 class="cabeca__titulo">Sites a partir de <span class="preco destaque">${esc(preco.aPartirDe)}</span>.</h2>
      <p class="cabeca__texto">${esc(preco.texto)} Todo projeto leva:</p>
      <div class="acoes">
        <a class="btn btn--claro" href="${esc(whats(contatos[0].numero, mensagens.orcamento))}" target="_blank" rel="noopener">${ICONE_WHATS}<span>Pedir meu orçamento</span></a>
      </div>
    </header>
    <ul class="padrao__lista">${itens}</ul>
  </div>
</section>`;
}

function secaoSobre() {
  const textos = sobre.paragrafos.map((t) => `<p>${esc(t)}</p>`).join('');
  return `
<section class="secao secao--borda" id="sobre">
  <div class="secao__in sobre">
    <header class="cabeca revelar">
      <p class="rotulo">Quem somos</p>
      <h2 class="cabeca__titulo">${esc(sobre.titulo)}</h2>
    </header>
    <div class="sobre__texto revelar">
      ${textos}
      <p class="sobre__assinatura"><img src="/img/lua.png" alt="" width="41" height="40" loading="lazy"><span data-digitar>${esc(sobre.assinatura)}</span></p>
    </div>
  </div>
</section>`;
}

function secaoDepoimentos() {
  if (!depoimentos.length) return '';
  const itens = depoimentos
    .map(
      (d) => `
    <li class="depoimento luz revelar">
      <blockquote><p>“${esc(d.texto)}”</p></blockquote>
      <p class="depoimento__autor">${esc(d.nome)}<span>${esc(d.empresa)}</span></p>
    </li>`,
    )
    .join('');
  return `
<section class="secao secao--borda" id="depoimentos">
  <div class="secao__in">
    <header class="cabeca revelar">
      <p class="rotulo">Depoimentos</p>
      <h2 class="cabeca__titulo">Quem já tem site com a gente.</h2>
    </header>
    <ul class="depoimentos">${itens}</ul>
  </div>
</section>`;
}

function secaoFaq() {
  const itens = faq
    .map(
      (f) => `
    <details class="pergunta revelar">
      <summary>${esc(f.pergunta)}<span class="pergunta__mais" aria-hidden="true"></span></summary>
      <p>${esc(f.resposta)}</p>
    </details>`,
    )
    .join('');
  return `
<section class="secao secao--borda" id="faq">
  <div class="secao__in padrao">
    <header class="cabeca revelar">
      <p class="rotulo">Dúvidas frequentes</p>
      <h2 class="cabeca__titulo">Antes de chamar no WhatsApp.</h2>
      <p class="cabeca__texto">Ficou alguma dúvida? Pergunte direto na conversa.</p>
    </header>
    <div class="perguntas">${itens}</div>
  </div>
</section>`;
}

function secaoContato() {
  const cartoes = contatos
    .map(
      (c) => `
      <a class="contato luz revelar" href="${esc(whats(c.numero, mensagens.orcamento))}" target="_blank" rel="noopener">
        <span class="contato__rotulo">${ICONE_WHATS}${esc(c.rotulo)} · WhatsApp</span>
        <span class="contato__numero">${esc(c.telefone)}</span>
        <span class="contato__ir">Iniciar conversa ${SETA}</span>
      </a>`,
    )
    .join('');
  return `
<section class="secao contato-secao" id="contato">
  <div class="contato-secao__brilho" aria-hidden="true"></div>
  ${circuito()}
  <div class="secao__in">
    <header class="cabeca cabeca--centro revelar">
      <img class="contato-secao__lua" src="/img/lua.png" alt="" width="82" height="80" loading="lazy">
      <p class="rotulo">Contato</p>
      <h2 class="cabeca__titulo">Vamos construir o seu site.</h2>
      <p class="cabeca__texto">Conte o que o seu negócio faz e o que a página precisa resolver. A conversa e o orçamento são pelo WhatsApp.</p>
    </header>
    <div class="contatos">${cartoes}</div>
  </div>
</section>`;
}

function rodape() {
  const ano = new Date().getFullYear();
  return `
<footer class="rodape">
  <div class="rodape__in">
    <div class="rodape__marca">
      <img src="/img/logo.png" alt="Nyx Tech" width="156" height="113" loading="lazy">
    </div>
    <nav class="rodape__col" aria-label="Navegação do rodapé">
      <p class="rodape__tit">Navegação</p>
      <a href="#projetos">Projetos</a>
      <a href="#servicos">Serviços</a>
      <a href="#sobre">Quem somos</a>
      <a href="#preco">Preço</a>
      <a href="#faq">Dúvidas</a>
      <a href="#contato">Contato</a>
    </nav>
    <div class="rodape__col">
      <p class="rodape__tit">WhatsApp</p>
      ${contatos.map((c) => `<a href="${esc(whats(c.numero, mensagens.orcamento))}" target="_blank" rel="noopener">${esc(c.telefone)}</a>`).join('')}
    </div>
  </div>
  <div class="rodape__base">
    <p>© ${ano} Nyx Tech. Todos os direitos reservados.</p>
    <a href="#inicio">Voltar ao topo ↑</a>
  </div>
</footer>`;
}

function dadosEstruturados() {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Nyx Tech',
    url: site.url,
    logo: `${site.url}/img/icon-512.png`,
    description: site.descricao,
    contactPoint: contatos.map((c) => ({
      '@type': 'ContactPoint',
      telephone: `+${c.numero}`,
      contactType: 'sales',
      availableLanguage: 'Portuguese',
    })),
  };
  const perguntas = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: f.resposta },
    })),
  };
  return JSON.stringify([json, perguntas]).replace(/</g, '\\u003c');
}

export function montarPagina({ versao }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(site.titulo)}</title>
<meta name="description" content="${esc(site.descricao)}">
<link rel="canonical" href="${site.url}/">
<meta name="theme-color" content="#05001e">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Nyx Tech">
<meta property="og:url" content="${site.url}/">
<meta property="og:title" content="${esc(site.titulo)}">
<meta property="og:description" content="${esc(site.descricao)}">
<meta property="og:image" content="${site.url}/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/styles.css?v=${versao}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${dadosEstruturados()}</script>
</head>
<body>
<div class="sentinela" aria-hidden="true"></div>
<a class="pular" href="#projetos">Pular para os projetos</a>
${cabecalho()}
<main>
${hero()}
${faixa()}
${secaoProjetos()}
${secaoServicos()}
${secaoSobre()}
${secaoProcesso()}
${secaoPadrao()}
${secaoDepoimentos()}
${secaoFaq()}
${secaoContato()}
</main>
${rodape()}
<script src="/main.js?v=${versao}" defer></script>
</body>
</html>
`;
}
