/**
 * GCA DETAILER — Diagnóstico da planilha (Vercel)
 *
 * GET /api/estado: diz se o site está lendo a planilha ou caiu para o
 * snapshot, e por quê. Primeiro lugar a olhar quando uma edição não aparece.
 */

import { renderizar, conferir } from './_motor.mjs';
import { buscarLinhas } from './_planilha.mjs';
import { fontes } from './_fontes.mjs';

export default async function handler(req, res) {
  const id = process.env.PLANILHA_ID;
  const estado = {
    planilhaConfigurada: Boolean(id),
    fonte: 'snapshot',
    erro: null,
    secoes: null,
    servicos: null,
    marca: null,
    telefone: null,
    avisos: [],
    problemas: [],
    verificadoEm: new Date().toISOString(),
  };

  let linhas = null;
  if (id) {
    try {
      linhas = await buscarLinhas(id);
      estado.fonte = 'planilha';
    } catch (e) {
      estado.erro = e.message;
    }
  } else {
    estado.erro = 'PLANILHA_ID não configurada.';
  }

  try {
    const { html, dados } = renderizar(fontes, linhas);
    const { folhas, servicos, problemas } = conferir(html, dados);
    estado.secoes = folhas;
    estado.servicos = servicos;
    estado.problemas = problemas;
    estado.marca = dados.marca.nome;
    estado.telefone = dados.marca.telefone;
    if (dados.orfaos.length) {
      estado.avisos.push(
        `Serviços com Página inexistente na aba Páginas (não aparecem): ${dados.orfaos.join('; ')}`,
      );
    }
  } catch (e) {
    estado.problemas = [`Falha ao renderizar: ${e.message}`];
  }

  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.status(estado.problemas.length ? 500 : 200).end(JSON.stringify(estado, null, 2));
}
