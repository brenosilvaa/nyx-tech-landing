/**
 * GCA DETAILER — Função que serve a landing (Vercel)
 *
 * A cada visita lê as abas da planilha e renderiza com o mesmo
 * Codigo.gs do Apps Script. Sem planilha (ou se ela falhar), usa o snapshot
 * embutido no build: o site nunca cai por causa da planilha.
 *
 * Configuração: variável de ambiente `PLANILHA_ID` (trecho entre /d/ e /edit).
 */

import { renderizar } from './_motor.mjs';
import { buscarLinhas } from './_planilha.mjs';
import { fontes } from './_fontes.mjs';

/** Cache curto na borda: edição aparece em ~15 s e rajadas não martelam o Google. */
const CACHE = 's-maxage=15, stale-while-revalidate=60';

function origem(req) {
  const host = String(req.headers?.host || '');
  const proto = String(req.headers?.['x-forwarded-proto'] || 'https').split(',')[0].trim();
  return /^[\w.:-]+$/.test(host) && /^https?$/.test(proto) ? `${proto}://${host}` : '';
}

export default async function handler(req, res) {
  const parametros = new URL(req.url, 'https://landing').searchParams;
  const id = process.env.PLANILHA_ID;
  const opcoes = { previa: parametros.get('previa') === '1', base: origem(req) };
  const cache = opcoes.previa ? 'no-store' : CACHE;

  let linhas = null;
  let fonte = 'snapshot';
  let erro = null;

  if (id && parametros.get('fonte') !== 'snapshot') {
    try {
      linhas = await buscarLinhas(id);
      fonte = 'planilha';
    } catch (e) {
      erro = e.message;
    }
  } else if (!id) {
    erro = 'PLANILHA_ID não configurada.';
  }

  try {
    const { html } = renderizar(fontes, linhas, opcoes);
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.setHeader('cache-control', cache);
    res.status(200).end(
      `${html}<!-- fonte: ${fonte}${erro ? ` · aviso: ${erro.replace(/-->/g, '')}` : ''} -->\n`,
    );
  } catch (e) {
    // Planilha com dado que quebra o render: tenta o snapshot antes de desistir.
    try {
      const { html } = renderizar(fontes, null, opcoes);
      res.setHeader('content-type', 'text/html; charset=utf-8');
      res.setHeader('cache-control', cache);
      res.status(200).end(`${html}<!-- fonte: snapshot · aviso: ${e.message.replace(/-->/g, '')} -->\n`);
    } catch (e2) {
      res.setHeader('content-type', 'text/plain; charset=utf-8');
      res.status(500).end(`Falha ao montar a página: ${e2.message}`);
    }
  }
}
