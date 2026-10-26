/**
 * GCA DETAILER — Leitura da planilha publicada do Google
 *
 * Busca as abas em CSV pelo endpoint `gviz` (aceita o nome da aba e só
 * exige "qualquer pessoa com o link → Leitor"). Roda no servidor, na função
 * da Vercel: o navegador nunca fala com o Google.
 */

export const ABAS = { servicos: 'Serviços', paginas: 'Páginas', textos: 'Textos', fotos: 'Fotos' };

/** Parser de CSV com aspas: o gviz põe todo campo entre aspas e dobra as internas. */
export function lerCsv(texto) {
  const linhas = [];
  let campo = '';
  let linha = [];
  let dentroDeAspas = false;

  const sem = texto.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const primeira = sem.split('\n')[0] || '';
  const separador =
    (primeira.match(/;/g) || []).length > (primeira.match(/,/g) || []).length ? ';' : ',';

  for (let i = 0; i < sem.length; i++) {
    const c = sem[i];

    if (dentroDeAspas) {
      if (c === '"') {
        if (sem[i + 1] === '"') {
          campo += '"';
          i++;
        } else dentroDeAspas = false;
      } else campo += c;
      continue;
    }

    if (c === '"') dentroDeAspas = true;
    else if (c === separador) {
      linha.push(campo);
      campo = '';
    } else if (c === '\n') {
      linha.push(campo);
      linhas.push(linha);
      linha = [];
      campo = '';
    } else campo += c;
  }

  if (campo !== '' || linha.length) {
    linha.push(campo);
    linhas.push(linha);
  }
  return linhas;
}

/**
 * Preço é inteiro em reais. O gviz devolve o valor formatado ("1.000",
 * "1,000", "R$ 1.000"), então só os dígitos importam.
 */
export function lerPreco(valor) {
  const digitos = String(valor ?? '').replace(/[^\d]/g, '');
  return digitos ? Number(digitos) : 0;
}

const limpar = (c) => String(c ?? '').replace(/^\uFEFF/, '').trim();
const normalizar = (s) => limpar(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Mapeia as linhas pelo nome do cabeçalho (não pela posição): se o cliente
 * trocar colunas de lugar ou apagar uma opcional, o resto continua certo.
 */
function porCabecalho(linhas, colunas) {
  const cab = (linhas[0] || []).map(normalizar);
  const indices = colunas.map((c) => cab.indexOf(normalizar(c)));
  const temCabecalho = indices.some((i) => i !== -1);
  const dados = temCabecalho ? linhas.slice(1) : linhas;
  const pos = temCabecalho ? indices : colunas.map((_, i) => i);

  return dados
    .filter((l) => l.some((c) => limpar(c) !== ''))
    .map((l) => pos.map((i) => (i === -1 ? '' : limpar(l[i]))));
}

export const COLUNAS = {
  servicos: ['Página', 'Grupo', 'Serviço', 'Preço', 'Tipo de preço', 'Observação', 'Ativo'],
  paginas: ['Página', 'Categoria', 'Título', 'Chamada', 'Layout', 'Botão', 'Fundo', 'Foto', 'Ativa'],
  textos: ['Chave', 'Valor'],
  fotos: ['Posição', 'Link', 'Descrição', 'Foco', 'Abrir'],
};

const BASE = () => process.env.GVIZ_BASE || 'https://docs.google.com/spreadsheets/d';

export const urlAba = (id, aba) =>
  `${BASE()}/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(aba)}`;

/**
 * A aba Fotos é opcional (planilhas antigas não têm). Sem ela, ou se o gviz
 * devolver outra aba no lugar, as fotos ficam vazias e o site segue sem elas.
 */
async function buscarFotos(id, sinal) {
  try {
    const r = await fetch(urlAba(id, ABAS.fotos), { signal: sinal, redirect: 'follow' });
    if (!r.ok) return [];
    const texto = await r.text();
    if (/^\s*</.test(texto)) return [];
    const csv = lerCsv(texto);
    if (!(csv[0] || []).map(normalizar).includes(normalizar(COLUNAS.fotos[0]))) return [];
    return porCabecalho(csv, COLUNAS.fotos);
  } catch {
    return [];
  }
}

/**
 * Baixa as três abas obrigatórias (e a de fotos, se existir). Lança erro se a planilha não estiver acessível ou vier
 * vazia — quem chama cai para o snapshot.
 */
export async function buscarLinhas(id, { timeoutMs = 6000 } = {}) {
  const sinal = AbortSignal.timeout(timeoutMs);
  const fotos = buscarFotos(id, sinal);

  const [servicos, paginas, textos] = await Promise.all(
    [ABAS.servicos, ABAS.paginas, ABAS.textos].map(async (aba) => {
      let r;
      try {
        r = await fetch(urlAba(id, aba), { signal: sinal, redirect: 'follow' });
      } catch (e) {
        throw new Error(`Não consegui ler a aba "${aba}" (${e.name === 'TimeoutError' ? 'tempo esgotado' : e.message}).`);
      }
      if (r.status === 401 || r.status === 403) {
        throw new Error(
          'A planilha não está pública. Em Compartilhar, mude o acesso geral para ' +
            '"Qualquer pessoa com o link" com permissão Leitor.',
        );
      }
      if (r.status === 404) throw new Error('Planilha não encontrada. Confira o PLANILHA_ID.');
      if (!r.ok) throw new Error(`A aba "${aba}" respondeu ${r.status}.`);
      const texto = await r.text();
      if (/^\s*</.test(texto)) {
        throw new Error(
          'A planilha não está pública (o Google devolveu a página de login). ' +
            'Compartilhe como "Qualquer pessoa com o link → Leitor".',
        );
      }
      return lerCsv(texto);
    }),
  );

  const linhas = {
    servicos: porCabecalho(servicos, COLUNAS.servicos).map((l) => {
      l[3] = lerPreco(l[3]);
      return l;
    }),
    paginas: porCabecalho(paginas, COLUNAS.paginas),
    textos: porCabecalho(textos, COLUNAS.textos),
    fotos: await fotos,
  };

  if (!linhas.servicos.length) throw new Error(`A aba "${ABAS.servicos}" está vazia.`);
  if (!linhas.paginas.length) throw new Error(`A aba "${ABAS.paginas}" está vazia.`);
  if (!linhas.textos.length) throw new Error(`A aba "${ABAS.textos}" está vazia.`);

  return linhas;
}
