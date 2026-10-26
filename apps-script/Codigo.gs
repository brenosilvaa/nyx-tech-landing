/**
 * Nyx Tech — Landing no Google Sheets
 *
 * A planilha é o banco de conteúdo da landing. O dono edita a aba "Serviços"
 * no celular e o site publicado na Vercel se redesenha sozinho em ~15 s.
 * Fotos e portfólio entram pela aba "Fotos".
 *
 * Instalação (uma vez só):
 *   1. Cole Dados.gs, Imagens.gs, Codigo.gs, pagina.html e estilos.html
 *      (substituindo os existentes, sem duplicar).
 *   2. Execute a função `instalar`. ATENÇÃO: reinstalar APAGA as edições.
 *   3. Compartilhar → Qualquer pessoa com o link → Leitor.
 *
 * A URL pública é a da Vercel. `?previa=1` mostra o espaço de cada foto que
 * ainda falta.
 */

const ABAS = { servicos: 'Serviços', paginas: 'Páginas', textos: 'Textos', fotos: 'Fotos' };

const CABECALHOS = {
  servicos: ['Página', 'Grupo', 'Serviço', 'Preço', 'Tipo de preço', 'Observação', 'Ativo'],
  paginas: ['Página', 'Categoria', 'Título', 'Chamada', 'Layout', 'Botão', 'Fundo', 'Foto', 'Ativa'],
  textos: ['Chave', 'Valor'],
  fotos: ['Posição', 'Link', 'Descrição', 'Foco', 'Abrir'],
};

/** Definidos por doGet a cada requisição. */
let PREVIA = false;
let BASE_URL = '';

/* ============================================================
   1. INSTALAÇÃO — cria e preenche as abas
   ============================================================ */

function instalar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();

  escreverAba(planilha, ABAS.servicos, CABECALHOS.servicos, DADOS_INICIAIS.servicos,
    [110, 190, 290, 90, 120, 220, 70]);
  escreverAba(planilha, ABAS.paginas, CABECALHOS.paginas, DADOS_INICIAIS.paginas,
    [110, 220, 300, 360, 110, 260, 90, 120, 70]);
  escreverAba(planilha, ABAS.textos, CABECALHOS.textos, DADOS_INICIAIS.textos, [230, 560]);
  escreverAba(planilha, ABAS.fotos, CABECALHOS.fotos, DADOS_INICIAIS.fotos || [], [130, 260, 380, 100, 380]);

  ['Página1', 'Sheet1', 'Página 1'].forEach(function (nome) {
    const padrao = planilha.getSheetByName(nome);
    if (padrao && planilha.getSheets().length > 4) planilha.deleteSheet(padrao);
  });

  planilha.setActiveSheet(planilha.getSheetByName(ABAS.servicos));

  try {
    SpreadsheetApp.getUi().alert(
      'Landing instalada',
      'As abas Serviços, Páginas, Textos e Fotos foram criadas.\n\n' +
        'Edite a aba "Serviços" para mudar preços e serviços.\n' +
        'Agora compartilhe: Qualquer pessoa com o link → Leitor.',
      SpreadsheetApp.getUi().ButtonSet.OK,
    );
  } catch (e) {
    Logger.log('Abas criadas. Compartilhe como "Qualquer pessoa com o link → Leitor".');
  }
}

function escreverAba(planilha, nome, cabecalho, linhas, larguras) {
  let aba = planilha.getSheetByName(nome);
  if (!aba) aba = planilha.insertSheet(nome);
  aba.clear();

  const tabela = [cabecalho].concat(linhas);
  const intervalo = aba.getRange(1, 1, tabela.length, cabecalho.length);
  // Texto puro em tudo, menos preço: evita o Sheets converter telefone em número.
  intervalo.setNumberFormat('@');
  if (nome === ABAS.servicos) {
    aba.getRange(2, 4, Math.max(linhas.length, 1), 1).setNumberFormat('#,##0');
  }
  intervalo.setValues(tabela);

    aba.getRange(1, 1, 1, cabecalho.length)
    .setFontWeight('bold').setBackground('#080910').setFontColor('#a78bfa');
  aba.setFrozenRows(1);
  larguras.forEach(function (l, i) {
    aba.setColumnWidth(i + 1, l);
  });
  aba.getRange(1, 1, aba.getMaxRows(), cabecalho.length).setVerticalAlignment('middle');

  if (nome === ABAS.servicos) {
    const regraTipo = SpreadsheetApp.newDataValidation()
      .requireValueInList(['a partir de', 'avaliação'], true).setAllowInvalid(true).build();
    const regraAtivo = SpreadsheetApp.newDataValidation()
      .requireValueInList(['sim', 'não'], true).setAllowInvalid(true).build();
    aba.getRange(2, 5, 200, 1).setDataValidation(regraTipo);
    aba.getRange(2, 7, 200, 1).setDataValidation(regraAtivo);
  }
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Landing')
    .addItem('Reinstalar abas (APAGA edições)', 'instalar')
    .addToUi();
}

/* ============================================================
   2. LEITURA DA PLANILHA
   ============================================================ */

function lerTabela(nome) {
  const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  if (!aba) throw new Error('Aba não encontrada: ' + nome + '. Execute a função "instalar".');
  return linhasDe(aba);
}

/** Planilhas instaladas antes da aba existir continuam funcionando. */
function lerTabelaOpcional(nome) {
  const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
  return aba ? linhasDe(aba) : [];
}

function linhasDe(aba) {
  const valores = aba.getDataRange().getValues();
  const cabecalho = valores.shift().map(function (c) {
    return String(c).trim();
  });
  return valores
    .filter(function (linha) {
      return linha.some(function (c) {
        return String(c).trim() !== '';
      });
    })
    .map(function (linha) {
      const objeto = {};
      cabecalho.forEach(function (chave, i) {
        objeto[chave] = typeof linha[i] === 'string' ? linha[i].trim() : linha[i];
      });
      return objeto;
    });
}

/** "não", "nao", "n", "0", "false", "inativo" → desligado. Vazio = ligado. */
function ligado(valor) {
  if (valor === false) return false;
  const v = String(valor === null || valor === undefined ? '' : valor).trim().toLowerCase();
  return !/^(n|não|nao|0|false|falso|inativo|inativa|off)$/.test(v);
}

/** Placeholder entre colchetes conta como "ainda não preenchido". */
function preenchido(valor) {
  const v = String(valor === null || valor === undefined ? '' : valor).trim();
  return v !== '' && !/^\[.*\]$/.test(v);
}

function linkSeguro(valor) {
  const v = String(valor || '').trim();
  return /^https:\/\/[^\s"'<>\\]+$/.test(v) ? v : '';
}

function lerFotos() {
  const fotos = {};
  lerTabelaOpcional(ABAS.fotos).forEach(function (linha) {
    const pos = String(linha['Posição'] || '').trim().toLowerCase();
    if (!pos) return;
    const descricao = String(linha['Descrição'] || '').trim();
    const foco = String(linha['Foco'] || '').trim();
    fotos[pos] = {
      url: urlFoto(linha['Link']),
      descricao: descricao,
      alt: descricao.replace(/\s*\([^)]*\)\s*$/, ''),
      foco: /^\d{1,3}% \d{1,3}%$/.test(foco) ? foco : '',
      abrir: linkSeguro(linha['Abrir']),
    };
  });
  return fotos;
}

const LAYOUTS_TABELA = { tabela: 1, grupos: 1, lista: 1, quadro: 1 };

function lerSite() {
  const t = {};
  lerTabela(ABAS.textos).forEach(function (linha) {
    t[String(linha['Chave']).trim()] = linha['Valor'] === null || linha['Valor'] === undefined ? '' : String(linha['Valor']);
  });

  const servicos = lerTabela(ABAS.servicos).filter(function (s) {
    return String(s['Serviço'] || '').trim() !== '' && ligado(s['Ativo']);
  });

  const ids = {};
  const todas = lerTabela(ABAS.paginas)
    .filter(function (linha) {
      return String(linha['Página'] || '').trim() !== '' && ligado(linha['Ativa']);
    })
    .map(function (linha) {
      const id = String(linha['Página']).trim();
      ids[id] = true;
      const original = String(linha['Layout'] || 'tabela').trim().toLowerCase();
      const layout = LAYOUTS_TABELA[original] ? 'tabela' : original;
      const pagina = {
        id: id,
        categoria: String(linha['Categoria'] || ''),
        titulo: String(linha['Título'] || ''),
        chamada: String(linha['Chamada'] || ''),
        layout: layout,
        botao: String(linha['Botão'] || ''),
        fundo: String(linha['Fundo'] || 'base').trim().toLowerCase(),
        foto: String(linha['Foto'] || '').trim(),
      };

      if (layout === 'tabela') {
        const ordem = [];
        const porGrupo = {};
        servicos
          .filter(function (s) {
            return String(s['Página']).trim() === id;
          })
          .forEach(function (s) {
            const g = original === 'lista' ? '' : String(s['Grupo'] || '').trim();
            if (!porGrupo[g]) {
              porGrupo[g] = [];
              ordem.push(g);
            }
            porGrupo[g].push(servico(s));
          });
        pagina.grupos = ordem.map(function (g) {
          return { titulo: g, itens: porGrupo[g] };
        });
      }
      return pagina;
    });

  const orfaos = servicos
    .filter(function (s) {
      return !ids[String(s['Página']).trim()];
    })
    .map(function (s) {
      return String(s['Serviço']) + ' → página "' + String(s['Página']) + '"';
    });

  // Coluna Foto da aba Páginas continua valendo quando a aba Fotos não tem a posição.
  const fotos = lerFotos();
  todas.forEach(function (p) {
    const url = urlFoto(p.foto);
    if (url && !temFoto(fotos, p.id)) {
      fotos[p.id] = { url: url, descricao: p.titulo, alt: textoPlano(p.titulo), foco: '', abrir: '' };
    }
  });

  const processo = [1, 2, 3, 4, 5]
    .map(function (n) {
      return {
        titulo: t['processo' + n + '.titulo'] || '',
        texto: t['processo' + n + '.texto'] || '',
        foto: 'processo-' + n,
      };
    })
    .filter(function (e) {
      return preenchido(e.titulo) && (PREVIA || temFoto(fotos, e.foto));
    });

  const marca = {
    nome: t['marca.nome'] || '',
    complemento: t['marca.complemento'] || '',
    telefone: t['marca.telefone'] || '',
    telefone2: t['marca.telefone2'] || '',
    atendimento: t['marca.atendimento'] || '',
    pilares: t['marca.pilares'] || '',
    regiao: t['marca.regiao'] || t['marca.cidade'] || '',
    endereco: t['marca.endereco'] || '',
    instagram: t['marca.instagram'] || '',
    horario: t['marca.horario'] || '',
    seoTitulo: t['marca.seo_titulo'] || '',
    seoDescricao: t['marca.seo_descricao'] || '',
  };

  const contexto = { fotos: fotos, processo: processo };
  const paginas = todas.filter(function (p) {
    return PREVIA || visivel(p, contexto);
  });

  // Só serviços que aparecem no site entram no "a partir de" do hero.
  let menorPreco = 0;
  paginas.forEach(function (p) {
    (p.grupos || []).forEach(function (g) {
      g.itens.forEach(function (it) {
        if (!it.avaliacao && (!menorPreco || it.preco < menorPreco)) menorPreco = it.preco;
      });
    });
  });

  return {
    marca: marca,
    t: t,
    fotos: fotos,
    processo: processo,
    menorPreco: menorPreco,
    paginas: paginas,
    orfaos: orfaos,
  };
}

function temFoto(fotos, pos) {
  return !!(fotos[pos] && fotos[pos].url);
}

function posicoes(fotos, prefixo, max) {
  const lista = [];
  for (let n = 1; n <= max; n++) {
    const pos = prefixo + n;
    if (temFoto(fotos, pos) || (PREVIA && fotos[pos])) lista.push(pos);
  }
  return lista;
}

/** Seção que depende de foto some até o cliente preencher. */
function visivel(p, c) {
  if (p.layout === 'processo') return c.processo.length > 0;
  if (p.layout === 'antesdepois') return temFoto(c.fotos, 'antes') && temFoto(c.fotos, 'depois');
  if (p.layout === 'galeria') return posicoes(c.fotos, 'galeria-', 12).length >= 2;
  if (p.layout === 'portfolio') return posicoes(c.fotos, 'portfolio-', 24).length >= 1;
  if (p.layout === 'pilares') return true;
  return true;
}

function servico(linha) {
  const preco = Number(String(linha['Preço']).replace(/[^\d]/g, '')) || 0;
  const tipo = String(linha['Tipo de preço'] || '').trim().toLowerCase();
  return {
    nome: String(linha['Serviço']).trim(),
    preco: preco,
    avaliacao: preco <= 0 || /avalia|consult/.test(tipo),
    obs: linha['Observação'] ? String(linha['Observação']).trim() : '',
  };
}

/* ============================================================
   3. RENDERIZAÇÃO
   ============================================================ */

function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Só o texto preenchido; placeholder [..] vira vazio no site. */
function txt(valor) {
  return preenchido(valor) ? String(valor).trim() : '';
}

/** Título com *destaque*: escapa e acende o trecho marcado. */
function titulo(valor) {
  return esc(valor).replace(/\*([^*]+)\*/g, '<em class="aceso">$1</em>');
}

function textoPlano(valor) {
  return String(valor || '').replace(/\*/g, '');
}

function milhar(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function brl(v) {
  return 'R$&nbsp;' + milhar(v);
}

function dois(n) {
  return String(n).length < 2 ? '0' + n : String(n);
}

function numeroWhats(telefone) {
  let d = String(telefone || '').replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return d;
}

function linkWhats(marca, mensagem, telefone) {
  const numero = numeroWhats(telefone || marca.telefone);
  if (!numero) return '#orcamento';
  return 'https://wa.me/' + numero + (mensagem ? '?text=' + encodeURIComponent(mensagem) : '');
}

function telefonesMarca(marca) {
  const lista = [];
  if (txt(marca.telefone)) lista.push(marca.telefone);
  if (txt(marca.telefone2) && marca.telefone2 !== marca.telefone) lista.push(marca.telefone2);
  return lista;
}

function mensagemServico(dados, nome, secao) {
  return String(dados.t['whatsapp.mensagem_servico'] || '')
    .replace('{servico}', function () { return nome; })
    .replace('{secao}', function () { return secao; });
}

function foto(chave) {
  return IMAGENS[chave] || '';
}

/** Aceita chave de IMAGENS ou URL https sem aspas, parênteses ou espaços. */
function urlFoto(valor) {
  const v = String(valor || '').trim();
  if (!v) return '';
  if (foto(v)) return foto(v);
  if (/^https:\/\/[^\s"'()<>\\]+$/.test(v)) return v;
  return '';
}

/**
 * <img> da posição da aba Fotos. Sem link: na prévia, um espaço marcado com
 * a orientação da foto; no site, nada (a seção decide se aparece).
 */
function imagem(dados, pos, classe, opcoes) {
  const o = opcoes || {};
  const f = dados.fotos[pos];
  if (f && f.url) {
    return (
      '<img class="' + classe + '" src="' + esc(f.url) + '" alt="' + esc(o.alt !== undefined ? o.alt : f.alt) + '"' +
      (o.prioridade ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' +
      (f.foco ? ' style="object-position:' + f.foco + '"' : '') + '>'
    );
  }
  if (!PREVIA) return '';
  return (
    '<div class="' + classe + ' marcador" role="img" aria-label="Foto pendente"><span>[ASSET NECESSÁRIO] ' +
    esc(pos) + (f && f.descricao ? ' — ' + esc(f.descricao) : '') + '</span></div>'
  );
}

const ICONE_WHATS =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.3z"/></svg>';

const ICONE_INSTA =
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01"/></svg>';

const ICONE_PLAY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';

function botaoWhats(marca, rotulo, mensagem, classe, telefone) {
  return (
    '<a class="btn ' + (classe || '') + '" href="' + esc(linkWhats(marca, mensagem, telefone)) +
    '" target="_blank" rel="noopener">' + ICONE_WHATS + '<span>' + esc(rotulo) + '</span></a>'
  );
}

function botoesWhatsEquipe(dados, mensagem, classe) {
  const m = dados.marca;
  const tels = telefonesMarca(m);
  if (!tels.length) return botaoWhats(m, rotuloWhats(dados), mensagem, classe);
  const rotulos = [dados.t['whatsapp.rotulo'] || 'WhatsApp', dados.t['whatsapp.rotulo2'] || 'WhatsApp 2'];
  return tels
    .map(function (tel, i) {
      const rotulo = rotulos[i] || 'WhatsApp';
      const comNumero = tels.length > 1 ? rotulo + ' · ' + tel : rotulo;
      return botaoWhats(m, comNumero, mensagem, classe, tel);
    })
    .join('');
}

function linkTel(marca) {
  const d = String(marca.telefone || '').replace(/\D/g, '');
  return d ? 'tel:+' + numeroWhats(marca.telefone) : '';
}

function usuarioInstagram(valor) {
  if (!preenchido(valor)) return '';
  const u = String(valor).trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[/?].*$/, '');
  return /^[\w.]+$/.test(u) ? u : '';
}

function linkInstagram(marca) {
  const u = usuarioInstagram(marca.instagram);
  return u ? 'https://instagram.com/' + u : '';
}

function rotuloWhats(dados) {
  return dados.t['whatsapp.rotulo'] || 'Agendar pelo WhatsApp';
}

function tabelas(dados) {
  return dados.paginas.filter(function (x) {
    return x.layout === 'tabela';
  });
}

function primeiraDoLayout(dados, layout) {
  return dados.paginas.filter(function (x) {
    return x.layout === layout;
  })[0] || null;
}

function rotulo(p) {
  return txt(p.categoria) || textoPlano(p.titulo);
}

function chamadaHtml(p, classe) {
  const c = PREVIA ? String(p.chamada || '').trim() : txt(p.chamada);
  return c ? '<p class="' + (classe || 'secao__chamada') + '">' + esc(c) + '</p>' : '';
}

function listaPontos(valor) {
  return txt(valor) ? txt(valor).split(/\s*[•·|]\s*/).filter(String) : [];
}

function cabecaSecao(p, extra) {
  return (
    '<header class="secao__cabeca revelar">' +
    '<p class="sobre">' + esc(rotulo(p)) + '</p>' +
    '<h2 class="secao__titulo">' + titulo(p.titulo) + '</h2>' + chamadaHtml(p) + (extra || '') +
    '</header>'
  );
}

/* ---------- cabeçalho (fora das folhas: não vai para o PDF) ---------- */

function montarCabecalho(dados) {
  const m = dados.marca;
  const logo = foto('logo');
  const links = [];
  const port = primeiraDoLayout(dados, 'portfolio');
  if (port) links.push('<a href="#' + esc(port.id) + '">' + esc(rotulo(port)) + '</a>');
  const tabela = tabelas(dados)[0];
  if (tabela) links.push('<a href="#' + esc(tabela.id) + '">' + esc(rotulo(tabela)) + '</a>');
  const processo = primeiraDoLayout(dados, 'processo');
  if (processo) links.push('<a href="#' + esc(processo.id) + '">' + esc(rotulo(processo)) + '</a>');
  const contato = primeiraDoLayout(dados, 'cta');
  if (contato) links.push('<a class="topo__atalho" href="#' + esc(contato.id) + '">' + esc(rotulo(contato)) + '</a>');
  return (
    '<header class="topo" id="topo"><div class="topo__in">' +
    '<a class="topo__marca" href="#capa">' +
    (logo ? '<img src="' + esc(logo) + '" alt="' + esc(m.nome + ' — ' + m.complemento) + '" width="200" height="62">' : esc(m.nome)) +
    '</a>' +
    '<nav class="topo__nav" aria-label="Seções">' + links.join('') + '</nav>' +
    botaoWhats(m, rotuloWhats(dados), dados.t['whatsapp.mensagem'], 'btn--pequeno topo__whats') +
    '</div></header>'
  );
}

/* ---------- seções ---------- */

function heroComFoto(dados) {
  return PREVIA || temFoto(dados.fotos, 'capa');
}

function secaoHero(p, dados) {
  const m = dados.marca;
  const preco = dados.menorPreco ? '<strong>' + brl(dados.menorPreco) + '</strong>' : '';
  const apoio = txt(p.chamada) ? txt(p.chamada).split('{menor_preco}').map(esc).join(preco) : '';
  const pilares = listaPontos(m.pilares).map(esc).join('<span class="ponto" aria-hidden="true"></span>');
  const fatos = listaPontos(dados.t['hero.fatos']);
  const port = primeiraDoLayout(dados, 'portfolio');
  const capa = dados.fotos.capa;

  let midia = '';
  if (heroComFoto(dados)) {
    const segunda = imagem(dados, 'capa-2', 'hero__img hero__img--2', { alt: '' });
    const insta = capa && capa.abrir;
    midia =
      '<div class="hero__midia">' +
      '<span class="hero__brilho" aria-hidden="true"></span>' +
      (segunda ? '<figure class="hero__quadro hero__quadro--2" aria-hidden="true">' + segunda + '</figure>' : '') +
      '<figure class="hero__quadro hero__quadro--1">' + imagem(dados, 'capa', 'hero__img', { prioridade: true }) +
      (insta
        ? '<figcaption><a href="' + esc(capa.abrir) + '" target="_blank" rel="noopener">' + ICONE_INSTA +
          '<span>@nyxtechbr</span></a></figcaption>'
        : '') +
      '</figure></div>';
  }

  return (
    '<span class="hero__facho" aria-hidden="true"></span>' +
    '<div class="page__inner hero__in">' +
    '<div class="hero__texto">' +
    (pilares ? '<p class="hero__linha">' + pilares + '</p>' : '') +
    '<h1 class="hero__titulo">' + titulo(p.titulo) + '</h1>' +
    (apoio ? '<p class="hero__apoio">' + apoio + '</p>' : '') +
    '<div class="hero__acoes">' +
    botaoWhats(m, p.botao || rotuloWhats(dados), dados.t['whatsapp.mensagem'], 'btn--grande hero__whats') +
    (port ? '<a class="link hero__precos" href="#' + esc(port.id) + '">Ver portfólio</a>' : '') +
    '</div>' +
    (fatos.length
      ? '<ul class="hero__fatos">' + fatos.map(function (f) {
          return '<li>' + esc(f) + '</li>';
        }).join('') + '</ul>'
      : '') +
    '</div>' +
    midia +
    '</div>'
  );
}

function parsePortfolioDesc(desc) {
  const parts = String(desc || '')
    .split(' · ')
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);
  return {
    nome: parts[0] || '',
    segmento: parts[1] || '',
    descricao: parts[2] || '',
    diferencial: parts[3] || '',
  };
}

function secaoPortfolio(p, dados) {
  const itens = posicoes(dados.fotos, 'portfolio-', 24);
  const cartoes = itens
    .map(function (pos, i) {
      const f = dados.fotos[pos];
      const meta = parsePortfolioDesc(f && f.alt);
      const url = f && f.abrir ? f.abrir : '';
      const invert = i % 2 === 1 ? ' portfolio__item--invert' : '';
      const destaque = i === 0 ? ' portfolio__item--destaque' : '';
      return (
        '<article class="portfolio__item revelar' + invert + destaque + '" style="--i:' + i + '">' +
        '<figure class="portfolio__figura">' +
        imagem(dados, pos, 'portfolio__img') +
        '</figure>' +
        '<div class="portfolio__corpo">' +
        (meta.segmento ? '<p class="sobre">' + esc(meta.segmento) + '</p>' : '') +
        '<h3 class="portfolio__nome">' + esc(meta.nome || 'Projeto') + '</h3>' +
        (meta.descricao ? '<p class="portfolio__desc">' + esc(meta.descricao) + '</p>' : '') +
        (meta.diferencial ? '<p class="portfolio__diff">' + esc(meta.diferencial) + '</p>' : '') +
        (url
          ? '<a class="btn btn--contorno portfolio__link" href="' + esc(url) + '" target="_blank" rel="noopener">Visitar site</a>'
          : '') +
        '</div></article>'
      );
    })
    .join('');
  return (
    cabecaSecao(p) +
    '<div class="portfolio">' +
    cartoes +
    '</div>'
  );
}

function secaoPilares(p, dados) {
  const itens = listaPontos(dados.t['porque.itens']);
  if (!itens.length) return cabecaSecao(p);
  const lista = itens
    .map(function (item, i) {
      const n = String(i + 1).padStart(2, '0');
      return (
        '<li class="pilares__item revelar" style="--i:' + i + '">' +
        '<span class="pilares__num" aria-hidden="true">' + n + '</span>' +
        '<p class="pilares__texto">' + esc(item) + '</p>' +
        '</li>'
      );
    })
    .join('');
  return cabecaSecao(p) + '<ol class="pilares">' + lista + '</ol>';
}

function secaoFaixa(p, dados) {
  const itens = listaPontos(dados.t['faixa.itens']);
  if (!itens.length) return '';
  const linha = itens.map(function (i) {
    return '<li>' + esc(i) + '</li>';
  }).join('');
  return (
    '<h2 class="visualmente-oculto">' + esc(textoPlano(p.titulo)) + '</h2>' +
    '<div class="faixa"><ul class="faixa__trilho">' + linha + '</ul>' +
    '<ul class="faixa__trilho" aria-hidden="true">' + linha + '</ul></div>'
  );
}

function secaoProcesso(p, dados) {
  return (
    cabecaSecao(p) +
    '<ol class="processo">' +
    dados.processo.map(function (e, i) {
      return (
        '<li class="etapa revelar" style="--i:' + i + '"><figure>' +
        '<div class="etapa__foto">' + imagem(dados, e.foto, 'etapa__img') +
        '<span class="etapa__n" aria-hidden="true">' + dois(i + 1) + '</span></div>' +
        '<figcaption><strong>' + esc(e.titulo) + '</strong>' +
        (txt(e.texto) ? '<span>' + esc(e.texto) + '</span>' : '') +
        '</figcaption></figure></li>'
      );
    }).join('') +
    '</ol>'
  );
}

function secaoAntesDepois(p, dados) {
  const post = (dados.fotos.depois && dados.fotos.depois.abrir) || (dados.fotos.antes && dados.fotos.antes.abrir) || '';
  return (
    '<div class="ad">' +
    cabecaSecao(
      p,
      '<div class="acoes">' +
        botaoWhats(dados.marca, p.botao || rotuloWhats(dados), dados.t['whatsapp.mensagem'], 'ad__whats') +
        (post ? '<a class="link" href="' + esc(post) + '" target="_blank" rel="noopener">Ver o post</a>' : '') +
        '</div>',
    ) +
    '<div class="ad__fotos">' +
    '<figure class="ad__foto ad__foto--antes revelar">' + imagem(dados, 'antes', 'ad__img') +
    '<figcaption>Antes</figcaption></figure>' +
    '<figure class="ad__foto ad__foto--depois revelar">' + imagem(dados, 'depois', 'ad__img') +
    '<figcaption>Depois</figcaption></figure>' +
    '</div></div>'
  );
}

function linhaServico(it, p, dados) {
  const preco = it.avaliacao
    ? '<span class="preco preco--avaliacao">Mediante avaliação</span>'
    : '<span class="preco"><small>a partir de</small> ' + brl(it.preco) + '</span>';
  return (
    '<li><a class="item" href="' + esc(linkWhats(dados.marca, mensagemServico(dados, it.nome, rotulo(p)))) +
    '" target="_blank" rel="noopener" aria-label="' + esc('Pedir orçamento: ' + it.nome) + '">' +
    '<span class="item__nome">' + esc(it.nome) +
    (it.obs ? '<small>' + esc(it.obs) + '</small>' : '') + '</span>' +
    '<span class="item__linha" aria-hidden="true"></span>' + preco +
    '<span class="item__seta" aria-hidden="true">' + ICONE_WHATS + '</span></a></li>'
  );
}

/**
 * Carros e Motos: cada tabela é uma seção (âncoras #carros e #motos). Com
 * JavaScript, as abas mostram uma de cada vez; sem ele, aparecem as duas.
 */
function secaoTabela(p, dados) {
  const todas = tabelas(dados);
  const primeira = todas[0] === p;
  const aviso = txt(dados.t['precos.aviso']);
  const dica = txt(dados.t['precos.dica']);
  const abas = todas.length > 1
    ? '<nav class="abas" aria-label="Tabelas de preço">' + todas.map(function (x) {
        return (
          '<a class="abas__item" href="#' + esc(x.id) + '" data-aba="' + esc(x.id) + '"' +
          (x === p ? ' aria-current="true"' : '') + '>' + esc(rotulo(x)) + '</a>'
        );
      }).join('') + '</nav>'
    : '';
  const img = imagem(dados, p.id, 'tabela__img');
  const grupos = (p.grupos || []).map(function (g) {
    return (
      '<div class="grupo">' +
      (g.titulo ? '<h3 class="grupo__titulo">' + esc(g.titulo) + '</h3>' : '') +
      '<ul class="tabela">' + g.itens.map(function (it) {
        return linhaServico(it, p, dados);
      }).join('') + '</ul></div>'
    );
  }).join('');
  return (
    '<header class="secao__cabeca tabela__cabeca' + (primeira ? '' : ' tabela__cabeca--seguinte') + '">' +
    '<p class="sobre">Preços</p>' +
    '<h2 class="secao__titulo">' + titulo(dados.t['precos.titulo'] || 'Tabela de preços') + '</h2>' +
    (aviso ? '<p class="aviso">' + esc(aviso) + '</p>' : '') +
    abas +
    '</header>' +
    '<div class="tabela__corpo' + (img ? ' tabela__corpo--foto' : '') + '">' +
    (img
      ? '<figure class="tabela__foto">' + img + '<figcaption>' + titulo(p.titulo) + '</figcaption></figure>'
      : '<h3 class="tabela__nome">' + titulo(p.titulo) + '</h3>') +
    '<div class="tabela__lista">' + grupos +
    (dica ? '<p class="dica">' + esc(dica) + '</p>' : '') +
    '<p class="so-impressao">WhatsApp ' + esc(dados.marca.telefone) + '</p>' +
    '</div></div>'
  );
}

function secaoGaleria(p, dados) {
  const link = linkInstagram(dados.marca);
  const u = usuarioInstagram(dados.marca.instagram);
  const cartoes = posicoes(dados.fotos, 'galeria-', 12).map(function (pos, i) {
    const f = dados.fotos[pos] || {};
    const destino = f.abrir || link;
    const video = /\/reel\//.test(f.abrir || '');
    const corpo =
      imagem(dados, pos, 'galeria__img') +
      (video ? '<span class="galeria__play">' + ICONE_PLAY + '</span>' : '') +
      '<span class="galeria__rotulo">' + ICONE_INSTA + '<span>' + (video ? 'Ver vídeo' : 'Ver post') + '</span></span>';
    return (
      '<li class="galeria__item revelar" style="--i:' + i + '">' +
      (destino
        ? '<a href="' + esc(destino) + '" target="_blank" rel="noopener" aria-label="' + esc((f.alt || 'Trabalho da GCA') + ' — abrir no Instagram') + '">' + corpo + '</a>'
        : corpo) +
      '</li>'
    );
  }).join('');
  return (
    cabecaSecao(
      p,
      link
        ? '<a class="btn btn--contorno" href="' + esc(link) + '" target="_blank" rel="noopener">' + ICONE_INSTA +
          '<span>' + esc(p.botao || 'Seguir no Instagram') + (u ? ' · @' + esc(u) : '') + '</span></a>'
        : '',
    ) +
    '<ul class="galeria">' + cartoes + '</ul>'
  );
}

function secaoCta(p, dados) {
  const m = dados.marca;
  const tels = telefonesMarca(m);
  const insta = linkInstagram(m);
  const info = [];
  if (txt(m.regiao)) info.push(['Região', esc(m.regiao)]);
  if (txt(m.endereco)) info.push(['Endereço', esc(m.endereco)]);
  if (txt(m.horario)) info.push(['Horário', esc(m.horario)]);
  const fundo = temFoto(dados.fotos, p.id)
    ? '<div class="cta__fundo" aria-hidden="true">' + imagem(dados, p.id, 'cta__img', { alt: '' }) + '</div>'
    : '';
  const numeros = tels
    .map(function (tel) {
      const href = 'tel:+' + numeroWhats(tel);
      return '<a href="' + esc(href) + '">' + esc(tel) + '</a>';
    })
    .join('<span class="cta__sep" aria-hidden="true">·</span>');
  const msg = dados.t['whatsapp.mensagem_portfolio'] || dados.t['whatsapp.mensagem'];
  return (
    fundo +
    '<div class="cta revelar">' +
    (txt(m.atendimento) ? '<p class="sobre">' + esc(m.atendimento) + '</p>' : '') +
    '<h2 class="cta__titulo">' + titulo(p.titulo) + '</h2>' +
    chamadaHtml(p, 'cta__chamada') +
    (numeros ? '<p class="cta__numero">' + numeros + '</p>' : '') +
    '<div class="acoes acoes--centro acoes--wrap">' +
    botoesWhatsEquipe(dados, msg, 'btn--grande cta__whats') +
    (insta ? '<a class="btn btn--contorno" href="' + esc(insta) + '" target="_blank" rel="noopener">' + ICONE_INSTA + '<span>Instagram</span></a>' : '') +
    '</div>' +
    (info.length
      ? '<dl class="cta__dados">' + info.map(function (x) {
          return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>';
        }).join('') + '</dl>'
      : '') +
    '</div>'
  );
}

function secaoEncerramento(p, dados) {
  const m = dados.marca;
  const logo = foto('logo');
  const insta = linkInstagram(m);
  const port = primeiraDoLayout(dados, 'portfolio');
  const oferta = tabelas(dados)[0];
  const cta = primeiraDoLayout(dados, 'cta');
  const info = [m.nome, txt(m.complemento), txt(m.atendimento)].filter(String).map(esc).join(' · ');
  const nav = [];
  if (port) nav.push('<a href="#' + esc(port.id) + '">' + esc(rotulo(port)) + '</a>');
  if (oferta) nav.push('<a href="#' + esc(oferta.id) + '">' + esc(rotulo(oferta)) + '</a>');
  if (cta) nav.push('<a href="#' + esc(cta.id) + '">' + esc(rotulo(cta)) + '</a>');
  const whatsLinks = telefonesMarca(m)
    .map(function (tel) {
      return (
        '<a href="' + esc(linkWhats(m, dados.t['whatsapp.mensagem'], tel)) +
        '" target="_blank" rel="noopener">WhatsApp ' + esc(tel) + '</a>'
      );
    })
    .join('');
  const ano = new Date().getFullYear();
  return (
    '<div class="rodape">' +
    (logo ? '<img class="rodape__logo" src="' + esc(logo) + '" alt="' + esc(m.nome) + '" width="200" height="62" loading="lazy">' : '') +
    '<p class="rodape__info">' + info + '</p>' +
    (nav.length ? '<p class="rodape__nav">' + nav.join('') + '</p>' : '') +
    '<p class="rodape__links">' +
    whatsLinks +
    (insta ? '<a href="' + esc(insta) + '" target="_blank" rel="noopener">Instagram @nyxtechbr</a>' : '') +
    '</p>' +
    '<p class="rodape__copy">© ' + ano + ' ' + esc(m.nome) + '. Todos os direitos reservados.</p>' +
    '</div>'
  );
}

const RENDER = {
  hero: secaoHero,
  faixa: secaoFaixa,
  processo: secaoProcesso,
  antesdepois: secaoAntesDepois,
  tabela: secaoTabela,
  galeria: secaoGaleria,
  portfolio: secaoPortfolio,
  pilares: secaoPilares,
  cta: secaoCta,
  encerramento: secaoEncerramento,
};

/** Seções que montam o próprio .page__inner (fundo ou faixa de ponta a ponta). */
const SEM_INNER = { hero: 1, faixa: 1 };

const FUNDOS = { base: 1, grafite: 1 };

function secao(p, dados) {
  const render = RENDER[p.layout];
  const corpo = render ? render(p, dados) : '<h2 class="secao__titulo">' + titulo(p.titulo) + '</h2>';
  const fundo = FUNDOS[p.fundo] ? p.fundo : 'base';
  const tipo = render ? p.layout : 'texto';
  const extra = p.layout === 'hero' && heroComFoto(dados) ? ' hero--foto' : '';
  return (
    '<div class="folha"><section class="page page--' + esc(tipo) + ' fundo--' + fundo + extra + '" id="' + esc(p.id) + '">' +
    (SEM_INNER[p.layout] ? corpo : '<div class="page__inner">' + corpo + '</div>') +
    '</section></div>'
  );
}

function montarSite(dados) {
  return dados.paginas
    .map(function (p) {
      return secao(p, dados);
    })
    .join('');
}

/* ============================================================
   4. PUBLICAÇÃO
   ============================================================ */

/** Caminho relativo (/img/...) vira absoluto quando a origem pública é conhecida. */
function urlAbsoluta(u) {
  if (/^https:\/\//.test(u)) return u;
  return BASE_URL && String(u).charAt(0) === '/' ? BASE_URL + u : '';
}

function doGet(e) {
  const parametros = (e && e.parameter) || {};
  PREVIA = !!parametros.previa;
  BASE_URL = /^https?:\/\/[\w.:-]+$/.test(String(parametros.base || '')) ? String(parametros.base) : '';

  const dados = lerSite();
  const m = dados.marca;
  const modelo = HtmlService.createTemplateFromFile('pagina');
  modelo.cabecalho = montarCabecalho(dados);
  modelo.corpo = montarSite(dados);
  modelo.css = HtmlService.createHtmlOutputFromFile('estilos').getContent();
  modelo.titulo = txt(m.seoTitulo) || (m.nome + ' — Sites e landing pages');
  modelo.descricao =
    txt(m.seoDescricao) ||
    'A Nyx Tech desenvolve sites e landing pages com design, código e performance. Solicite um orçamento pelo WhatsApp.';
  modelo.whats = linkWhats(m, dados.t['whatsapp.mensagem']);
  modelo.whatsRotulo = rotuloWhats(dados);
  modelo.tel = linkTel(m);
  modelo.icone = foto('icone');
  modelo.ogImagem =
    urlAbsoluta(foto('compartilhar') || foto('logo')) ||
    urlAbsoluta(temFoto(dados.fotos, 'capa') ? dados.fotos.capa.url : '');
  return modelo
    .evaluate()
    .setTitle(modelo.titulo)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
