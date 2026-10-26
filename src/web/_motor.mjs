/**
 * GCA DETAILER — Motor de renderização
 *
 * Executa o `Codigo.gs` do Apps Script fora do Google, com dublês de
 * `SpreadsheetApp` e `HtmlService`. Uma única fonte de diagramação para:
 *
 *   scripts/gerar-site.mjs      → conferência do snapshot no build
 *   scripts/testar-planilha.mjs → testes sem Google
 *   api/index.mjs (Vercel)      → lê a planilha a cada visita
 *
 * Prefixo `_`: a Vercel não roteia como função arquivos que começam com `_`.
 */

import { COLUNAS } from './_planilha.mjs';

const NOMES = { servicos: 'Serviços', paginas: 'Páginas', textos: 'Textos', fotos: 'Fotos' };

/* ---------- dublê do SpreadsheetApp ---------- */

function planilhaFalsa(linhas) {
  const abas = {
    [NOMES.servicos]: [COLUNAS.servicos, ...linhas.servicos],
    [NOMES.paginas]: [COLUNAS.paginas, ...linhas.paginas],
    [NOMES.textos]: [COLUNAS.textos, ...linhas.textos],
    [NOMES.fotos]: [COLUNAS.fotos, ...(linhas.fotos || [])],
  };
  return {
    getActiveSpreadsheet: () => ({
      getSheetByName: (nome) =>
        abas[nome]
          ? {
              getDataRange: () => ({
                // O Apps Script devolve cópia nova a cada chamada; lerTabela usa shift().
                getValues: () => abas[nome].map((linha) => linha.slice()),
              }),
            }
          : null,
    }),
  };
}

/* ---------- dublê do HtmlService ---------- */

/** `<? ?>` executa, `<?= ?>` imprime escapado, `<?!= ?>` imprime cru. */
function compilarTemplate(fonte, contexto) {
  let corpo = 'let __s = "";\n';
  let resto = fonte;
  const literal = (t) => `__s += ${JSON.stringify(t)};\n`;

  while (resto.length) {
    const abre = resto.indexOf('<?');
    if (abre === -1) {
      corpo += literal(resto);
      break;
    }
    corpo += literal(resto.slice(0, abre));
    const fecha = resto.indexOf('?>', abre);
    if (fecha === -1) throw new Error('Scriptlet sem fechamento em pagina.html');

    const trecho = resto.slice(abre + 2, fecha);
    if (trecho.startsWith('!=')) corpo += `__s += (${trecho.slice(2)});\n`;
    else if (trecho.startsWith('=')) corpo += `__s += __esc(${trecho.slice(1)});\n`;
    else corpo += `${trecho}\n`;

    resto = resto.slice(fecha + 2);
  }
  corpo += 'return __s;';

  const chaves = Object.keys(contexto);
  const fn = new Function('__esc', ...chaves, corpo);
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  return fn(esc, ...chaves.map((k) => contexto[k]));
}

function htmlServiceFalso(arquivos) {
  const saida = (conteudo) => {
    const obj = {
      getContent: () => conteudo,
      setTitle: () => obj,
      addMetaTag: () => obj,
      setXFrameOptionsMode: () => obj,
    };
    return obj;
  };

  return {
    XFrameOptionsMode: { ALLOWALL: 'ALLOWALL' },
    createHtmlOutput: (c) => saida(c),
    createHtmlOutputFromFile: (nome) => saida(arquivos[nome]),
    createTemplateFromFile: (nome) => {
      const modelo = {
        evaluate() {
          const contexto = {};
          for (const k of Object.keys(modelo)) if (k !== 'evaluate') contexto[k] = modelo[k];
          return saida(compilarTemplate(arquivos[nome], contexto));
        },
      };
      return modelo;
    },
  };
}

/* ---------- snapshot ---------- */

const vazio = (v) => v === '' || v === null || v === undefined;

/**
 * Chaves de Textos vazias ou ausentes na planilha não apagam marca nem
 * telefone: completa com a carga inicial. Páginas vazias → snapshot inteiro.
 * Sem aba Fotos na planilha → as posições do snapshot (todas sem link).
 */
export function completarComSnapshot(linhas, iniciais) {
  const mapa = new Map((iniciais.textos || []).map((l) => [String(l[0]), l]));
  for (const l of linhas.textos || []) {
    const chave = String(l[0] ?? '').trim();
    if (chave && !vazio(l[1])) mapa.set(chave, [chave, l[1]]);
  }
  return {
    servicos: linhas.servicos?.length ? linhas.servicos : iniciais.servicos,
    paginas: linhas.paginas?.length ? linhas.paginas : iniciais.paginas,
    textos: [...mapa.values()],
    fotos: linhas.fotos?.length ? linhas.fotos : iniciais.fotos || [],
  };
}

/* ---------- execução ---------- */

/** Extrai o objeto IMAGENS de Imagens.gs sem parser de JS. */
export function lerImagens(imagensGs) {
  return new Function(`${imagensGs}\nreturn IMAGENS;`)();
}

/**
 * @param fontes.codigo   apps-script/Codigo.gs
 * @param fontes.dadosGs  apps-script/Dados.gs (carga inicial = snapshot)
 * @param fontes.pagina   apps-script/pagina.html
 * @param fontes.estilos  apps-script/estilos.html
 * @param fontes.imagens  chave → URL (/img/...) ou data URI
 * @param linhas          linhas das abas; null = snapshot
 * @param opcoes.previa   mostra o espaço reservado de cada foto ausente
 * @param opcoes.base     origem pública (https://host) para og:image
 */
export function renderizar({ codigo, dadosGs, pagina, estilos, imagens }, linhas = null, opcoes = {}) {
  const HtmlService = htmlServiceFalso({ pagina, estilos });
  const Logger = { log: () => {} };
  const preambulo = `const IMAGENS = ${JSON.stringify(imagens)};\n${dadosGs}\n`;

  const executar = new Function(
    'SpreadsheetApp',
    'HtmlService',
    'Logger',
    `${preambulo}${codigo}\nreturn { doGet, lerSite, DADOS_INICIAIS };`,
  );

  const semDados = { getActiveSpreadsheet: () => ({ getSheetByName: () => null }) };
  const iniciais = executar(semDados, HtmlService, Logger).DADOS_INICIAIS;
  const fonte = linhas ? completarComSnapshot(linhas, iniciais) : iniciais;

  const app = executar(planilhaFalsa(fonte), HtmlService, Logger);
  const e = { parameter: { previa: opcoes.previa ? '1' : '', base: opcoes.base || '' } };
  return { html: app.doGet(e).getContent(), dados: app.lerSite() };
}

/**
 * Confere a estrutura do HTML. `estrito` inclui checagens do conteúdo do
 * snapshot (preços e textos conhecidos) — só no build/teste, nunca no
 * /api/estado, porque o cliente muda os preços.
 */
export function conferir(html, dados, { estrito = false } = {}) {
  const folhas = (html.match(/class="folha"/g) || []).length;
  const servicos = dados.paginas.reduce(
    (acc, p) => acc + (p.grupos || []).reduce((a, g) => a + g.itens.length, 0),
    0,
  );

  const problemas = [];
  if (folhas !== dados.paginas.length) {
    problemas.push(`Seções geradas: ${folhas} (esperado ${dados.paginas.length})`);
  }
  if (!servicos) problemas.push('Nenhum serviço ativo no site');
  if (!dados.marca.nome) problemas.push('Marca vazia');
  if (!dados.marca.telefone) problemas.push('Telefone vazio');
  if (!/https:\/\/wa\.me\/\d{12,13}/.test(html)) problemas.push('Link de WhatsApp não encontrado');
  if (html.includes('undefined')) problemas.push('Há "undefined" no HTML gerado');
  if (/url\(\)|url\(''\)/.test(html)) problemas.push('Há imagem sem caminho');
  if (/<style[^>]*>\s*<!--/.test(html)) {
    problemas.push('Comentário HTML dentro de <style> — apaga a paleta');
  }

  if (estrito) {
    const esperar = [
      ['https://wa.me/5516991979898', 'WhatsApp 5516991979898'],
      ['https://wa.me/5516982525124', 'WhatsApp 5516982525124'],
      ['(16) 99197-9898', 'Telefone (16) 99197-9898'],
      ['(16) 98252-5124', 'Telefone (16) 98252-5124'],
      ['Nyx Tech', 'Marca Nyx Tech'],
      ['Mediante avaliação', '"Mediante avaliação"'],
      ['Sites que', 'Título do hero'],
      ['class="topo"', 'Cabeçalho'],
      ['https://instagram.com/nyxtechbr', 'Link do Instagram'],
      ['id="portfolio"', 'Seção portfólio'],
      ['brutusbarbeariarp.com.br', 'Case Brutus'],
      ['bemore-mecanica.vercel.app', 'Case BeMore'],
    ];
    for (const [trecho, rotulo] of esperar) {
      if (!html.includes(trecho)) problemas.push(`${rotulo} não encontrado`);
    }
    if (servicos !== 6) problemas.push(`Serviços: ${servicos} (esperado 6)`);
    if (/\[(CIDADE|REGIÃO|INSTAGRAM|ENDEREÇO|HORÁRIO|FOTO|CERTIFICADO)/.test(html) || /class="[^"]*\bmarcador/.test(html) || html.includes('{menor_preco}')) {
      problemas.push('Placeholder de texto vazou para o site');
    }
  }

  return { folhas, servicos, problemas };
}
