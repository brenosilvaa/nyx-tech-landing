# GCA DETAILER — Landing (Estética Automotiva)

Landing comercial para carros e motos. O conteúdo vem de uma **planilha do
Google** (o cliente edita no celular) e o site é publicado na **Vercel**.
Arquitetura no padrão da skill *Landing + planilha* (referência estrutural:
`catalogo-magrao-collection`), sem dependências npm. Node 22+.

## Briefing

| Item | Status | Valor / placeholder |
| --- | --- | --- |
| Nome da marca | ✅ (logo do Canva) | GCA DETAILER · Estética Automotiva |
| Logo | ✅ baixa resolução (627 px) | `assets/img/logo-original.png` → recorte `logo-gca-detailer.png` |
| WhatsApp | ✅ | (16) 99775-9899 → `https://wa.me/5516997759899` |
| Serviços + preços | ✅ 12 carros + 8 motos | aba **Serviços** |
| Frases da marca | ✅ bio do Instagram | "Precisão nos mínimos detalhes" · "Estética • Proteção • Brilho" · "Atendimento sob agendamento" |
| Instagram | ✅ | `@gcadetailer` |
| Região / endereço | ❌ | `[REGIÃO ATENDIDA]`, `[ENDEREÇO, SE HOUVER]` |
| Horário | ❌ | `[HORÁRIO DE ATENDIMENTO]` |
| Fotos reais | ✅ do Instagram (autorizadas pelo cliente) | 12 fotos em `assets/img/ig-*.jpg` |
| Fotos em alta | ❌ | os originais do celular substituem as capas de reel (361×640) |
| Certificados | ❌ | fora desta versão até o cliente enviar curso, instituição e ano |

Placeholders entre colchetes ficam **escondidos no site** até o cliente
preencher. Seções que dependem de foto (processo, antes/depois, galeria)
**não aparecem** sem os links delas na aba Fotos; sem foto de capa, o hero fica
tipográfico. Para ver o espaço de cada foto que falta: `/?previa=1` (não fica
em cache).

Os grupos (Lavagem / Pintura e proteção / Plásticos, faróis e interior /
Carenagens e plásticos) foram agrupados pelo nome dos serviços; nenhum nome ou
preço foi alterado. Não há depoimentos, números ou diferenciais inventados.

Estrutura da página ("Farol aceso"): cabeçalho transparente → hero com o farol
da Honda e "Precisão nos mínimos detalhes" → faixa rolando com os serviços →
processo em 4 fotos → antes/depois do T-Cross (fotos grandes) → tabela de
preços com abas Carros / Motos → galeria "Direto da garagem" (abre cada reel)
→ "Agende seu horário" com o número grande → rodapé. Cada linha da tabela
abre o WhatsApp já com o nome do serviço na mensagem.

As fotos vieram das capas dos reels e de um post do @gcadetailer (o cliente
autorizou). As capas têm só 361×640, por isso aparecem em formato vertical e
em tamanho moderado; o par antes/depois (1200×1200) é o único em destaque
grande.

## Identidade visual

Logo do cliente (Canva) + garagem real do Instagram (concreto, luz natural,
farol aceso, placa GCA).

- Fundo quase preto com grão: base `#08090b`, grafite `#0e1014`
- Texto: `#f3f5f8`, `#a3abb6`, `#8a929e`
- Azul da marca: `#2b8cff` (destaques, setas), botão `#1f6fff` em pílula com
  brilho
- Luz: facho quente saindo do farol do hero, brilho azul no "depois" e no
  número do contato, foto desfocada atrás do "Agende seu horário"
- Tipografia: **Barlow Condensed** 800 em caixa alta (títulos, preços,
  telefone) + **Barlow** (texto), títulos todos em branco
- Movimento: hero sobe ao carregar, seções se revelam ao rolar, faixa de
  serviços rola sem parar, linha da tabela recebe um reflexo no hover, troca
  de aba anima, cabeçalho fica sólido ao sair do hero. Tudo desligado com
  `prefers-reduced-motion`. Sem parallax.
- No celular a barra fixa (WhatsApp + Ligar) é o CTA; no desktop, o botão do
  hero e o do contato
- `logo-gca-detailer-transparente.png` é derivado do logo original (preto →
  transparente) para não formar caixa sobre o fundo; `icone-gca.png` (favicon)
  é o carro do logo em 192 px

## Planilha (banco de conteúdo)

| Aba | Quem edita | Colunas |
| --- | --- | --- |
| **Serviços** | cliente, no celular | Página · Grupo · Serviço · Preço · Tipo de preço · Observação · Ativo |
| **Páginas** | quase nunca | Página · Categoria · Título · Chamada · Layout · Botão · Fundo · Foto · Ativa |
| **Textos** | quase nunca | Chave · Valor |
| **Fotos** | quando houver foto nova | Posição · Link · Descrição · Foco · Abrir |

- **Preço**: número inteiro em reais (`1000`, não `R$ 1.000,00`). `0` ou vazio = "Mediante avaliação".
- **Tipo de preço**: `a partir de` ou `avaliação`.
- **Ativo**: `não` esconde o serviço sem apagar.
- **Ordem**: a ordem das linhas é a ordem no site.
- **Página**: `carros` ou `motos` — precisa existir na aba Páginas (senão o serviço some; o `/api/estado` avisa).
- **Fotos**: `Link` = `https://` da foto ou o nome de um arquivo do projeto
  (`ig-honda-farol`, `ig-tcross-depois`… — ver `fotosArquivos` em
  `src/data/site.mjs`). `Descrição` vira o texto alternativo (o trecho entre
  parênteses é só orientação). `Foco` = `50% 40%` (ponto que não pode ser
  cortado). `Abrir` = link do post/reel aberto ao tocar na foto (galeria e
  antes/depois). Posições: `capa`, `capa-2`, `processo-1..4`, `antes`,
  `depois`, `carros`, `motos`, `galeria-1..6`, `orcamento`. Regras: processo
  mostra só as etapas com foto; antes/depois precisa das duas; galeria precisa
  de ≥ 2 fotos. Apagar o Link de uma linha esconde a foto (a aba Fotos, se
  tiver linhas, substitui as fotos padrão inteiras).
- Os arquivos `ig-*.jpg` só existem na versão da Vercel; a versão servida pelo
  próprio Apps Script embute apenas logo e ícone, então lá as seções de foto
  só aparecem com links `https://`.
- **Foto** (aba Páginas): ainda aceita um link `https://` e vale quando a aba
  Fotos não tem aquela posição.
- **Layout**: `hero`, `faixa`, `processo`, `antesdepois`, `tabela` (também
  aceita `grupos`, `lista`, `quadro`), `galeria`, `cta`, `encerramento`.
  **Fundo**: `base`, `grafite`. Todas as páginas de tabela viram abas.
- **Chamadas**: `{menor_preco}` vira o menor preço ativo da aba Serviços.
- **Textos**: `marca.*` (pilares, atendimento, região, endereço, horário,
  Instagram), `hero.fatos` e `faixa.itens` (itens separados por `•`),
  `processo1..4`, `precos.titulo`, `precos.aviso`, `precos.dica`,
  `whatsapp.rotulo`, `whatsapp.mensagem` e `whatsapp.mensagem_servico`
  (`{servico}`, `{secao}`).
- Planilha instalada antes desta versão continua funcionando; para a coluna
  `Abrir`, rode `instalar` (apaga edições) ou acrescente a coluna à mão.

### Instalar (uma vez)

1. Crie uma planilha nova no Google Sheets (conta do cliente, de preferência).
2. **Extensões → Apps Script**. Substitua o `Código.gs` existente e crie os
   arquivos com o conteúdo de `apps-script/`: `Codigo.gs`, `Dados.gs`,
   `Imagens.gs` (scripts) e `pagina.html`, `estilos.html` (HTML). Não duplique.
3. Selecione a função **`instalar`** e clique em Executar (autorize).
   ⚠️ Rodar `instalar` de novo **apaga as edições** da planilha.
4. **Compartilhar → Acesso geral → Qualquer pessoa com o link → Leitor.**
5. Copie o ID (trecho entre `/d/` e `/edit` na URL).

## Comandos

```
npm run site     # gera apps-script/ (Dados, Imagens, estilos) e dist/gca-detailer
npm test         # testes sem Google: CSV, preços, planilha simulada, gviz falso
npm run servir   # http://127.0.0.1:8150  (imita a Vercel; --rede para o celular)
npm run deploy   # site + testes + vercel deploy --prod
```

### Vercel

```
npx vercel login
npm run deploy
npx vercel env add PLANILHA_ID production --cwd dist/gca-detailer
npm run deploy
```

Não apague `dist/gca-detailer/.vercel/` (amarra o projeto).

Conferir: `https://<site>/api/estado` → `"fonte": "planilha"`, `"erro": null`.
Mude um preço na planilha, espere ~15 s e recarregue.

## Estrutura

```
src/data/site.mjs        conteúdo = carga inicial da planilha + snapshot
src/styles.css           identidade (celular → desktop → A4)
apps-script/Codigo.gs    instalar, lerSite, render (roda no Google e na Vercel)
apps-script/pagina.html  casca: fontes, favicon, og:image, barra WhatsApp, script (cabeçalho, revelação, abas)
assets/img/              logo, ícone e fotos ig-*.jpg (copiadas para /img na Vercel)
src/web/_planilha.mjs    gviz CSV → linhas (servidor); aba Fotos opcional
src/web/_motor.mjs       executa Codigo.gs no Node + completarComSnapshot
src/web/index.mjs        GET /            (cache s-maxage=15, swr=60; ?previa=1 sem cache)
src/web/estado.mjs       GET /api/estado  (diagnóstico)
```

Para trocar o slug/projeto da Vercel: `PROJETO` em `scripts/gerar-site.mjs`,
caminhos em `package.json` e `scripts/servir.mjs`.
