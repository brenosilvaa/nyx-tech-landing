/**
 * Conteúdo da landing da Nyx Tech. Único lugar para editar textos, contatos
 * e portfólio; o build gera site/index.html a partir daqui.
 *
 * Projetos: só sites publicados e verificados (status 200 na data abaixo).
 * `captura` = arquivo em assets/shots (<id>-d.png e <id>-m.png).
 */

export const site = {
  url: 'https://nyx-tech.vercel.app',
  titulo: 'Nyx Tech — Sites e landing pages sob medida',
  descricao:
    'A Nyx Tech projeta, desenvolve e publica sites e landing pages sob medida para empresas, com layout responsivo e contato direto pelo WhatsApp.',
};

export const contatos = [
  { rotulo: 'Contato 1', telefone: '(16) 99197-9898', numero: '5516991979898' },
  { rotulo: 'Contato 2', telefone: '(16) 98252-5124', numero: '5516982525124' },
];

export const mensagens = {
  orcamento: 'Olá! Conheci a Nyx Tech pelo site e gostaria de solicitar um orçamento.',
  portfolio: 'Olá! Vi o portfólio da Nyx Tech e gostaria de conversar sobre um site para minha empresa.',
};

export const categorias = [
  { id: 'automotivo', nome: 'Automotivo' },
  { id: 'beleza', nome: 'Beleza' },
  { id: 'saude', nome: 'Saúde' },
  { id: 'profissionais', nome: 'Serviços profissionais' },
  { id: 'eventos', nome: 'Eventos' },
  { id: 'varejo', nome: 'Varejo' },
];

export const verificadoEm = '2026-10-26';

export const projetos = [
  {
    id: 'brutus',
    nome: 'Brutus Barbearia',
    categoria: 'beleza',
    segmento: 'Barbearia · Ribeirão Preto',
    tipo: 'Site institucional',
    descricao: 'Serviços, galeria, localização, horários e agendamento pelo WhatsApp.',
    url: 'https://brutusbarbeariarp.com.br/',
  },
  {
    id: 'bemore',
    nome: 'BeMore Mecânica',
    categoria: 'automotivo',
    segmento: 'Oficina diesel · Guarulhos',
    tipo: 'Landing page',
    descricao: 'Serviços de mecânica diesel, especialidades e contato direto com a oficina.',
    url: 'https://bemore-mecanica.vercel.app/',
  },
  {
    id: 'gca',
    nome: 'GCA Detailer',
    categoria: 'automotivo',
    segmento: 'Estética automotiva',
    tipo: 'Landing page',
    descricao: 'Tabela de preços para carros e motos, antes e depois e agendamento.',
    url: 'https://gca-detailer.vercel.app/',
  },
  {
    id: 'clinica',
    nome: 'Clínica Ribeirão',
    categoria: 'saude',
    segmento: 'Fisioterapia e pilates · Ribeirão Preto',
    tipo: 'Site institucional',
    descricao: 'Especialidades, ambientes da clínica e agendamento pelo WhatsApp.',
    url: 'https://clinicaribeirao.vercel.app/',
  },
  {
    id: 'magrao',
    nome: 'Magrão Collection',
    categoria: 'varejo',
    segmento: 'Vinhos selecionados',
    tipo: 'Catálogo digital',
    descricao: 'Rótulos por vinícola, preço por garrafa e montagem de kits para pedido.',
    url: 'https://catalogo-magrao.vercel.app/',
  },
  {
    id: 'buffet',
    nome: 'Buffet Imagination',
    categoria: 'eventos',
    segmento: 'Buffet infantil · Ribeirão Preto',
    tipo: 'Landing page',
    descricao: 'Estrutura do salão, temas de festa, perguntas frequentes e orçamento.',
    url: 'https://buffet-imagination.vercel.app/',
  },
  {
    id: 'gabriela',
    nome: 'Gabriela F. de Sousa',
    categoria: 'profissionais',
    segmento: 'Advocacia · Ribeirão Preto',
    tipo: 'Site institucional',
    descricao: 'Áreas de atuação, como funciona o atendimento e alerta contra golpes.',
    url: 'https://gabriela-sousa.vercel.app/',
  },
  {
    id: 'darkline',
    nome: 'Dark Line',
    categoria: 'automotivo',
    segmento: 'Estética automotiva · Ribeirão Preto',
    tipo: 'Landing page',
    descricao: 'Serviços para carros e motos, Leva & Traz e orçamento pelo WhatsApp.',
    url: 'https://darkline-rho.vercel.app/',
  },
  {
    id: 'logos',
    nome: 'Lógos Assessoria',
    categoria: 'profissionais',
    segmento: 'Assessoria financeira',
    tipo: 'Landing page',
    descricao: 'Financiamento de veículos e dívidas bancárias, com análise do contrato.',
    url: 'https://logos-assessoria.vercel.app/',
  },
  {
    id: 'cris',
    nome: 'Cris Falquetti',
    categoria: 'eventos',
    segmento: 'Assessoria e cerimonial',
    tipo: 'Site institucional',
    descricao: 'Casamentos, etapas do atendimento e avaliações públicas de clientes.',
    url: 'https://cris-falquetti.vercel.app/',
  },
  {
    id: 'falacomigo',
    nome: 'Fala Comigo',
    categoria: 'profissionais',
    segmento: 'Escola de oratória',
    tipo: 'Site institucional',
    descricao: 'Curso intensivo, treinamentos para equipes e o professor à frente da escola.',
    url: 'https://falacomigo-oratoria.vercel.app/',
  },
  {
    id: 'family',
    nome: 'Espaço Family Lazer',
    categoria: 'eventos',
    segmento: 'Área de lazer e eventos',
    tipo: 'Landing page',
    descricao: 'Ambientes do espaço, ocasiões atendidas e contato com o proprietário.',
    url: 'https://espaco-family-lazer.vercel.app/',
  },
  {
    id: 'nicolas',
    nome: 'Nicolas Toller',
    categoria: 'beleza',
    segmento: 'Barbeiro',
    tipo: 'Página profissional',
    descricao: 'Trabalhos recentes, agenda e curso de barbas em uma página só.',
    url: 'https://nicolas-toller.vercel.app/',
  },
];

/** Projetos que giram na janela do hero (desktop + celular do mesmo site). */
export const vitrine = ['brutus', 'clinica', 'gca', 'buffet'];

export const servicos = [
  {
    nome: 'Landing pages',
    texto: 'Uma página, uma ação: pedir orçamento, agendar ou chamar no WhatsApp.',
    exemplos: ['bemore', 'darkline'],
  },
  {
    nome: 'Sites institucionais',
    texto: 'A empresa inteira em um endereço: serviços, estrutura, localização e contato.',
    exemplos: ['clinica', 'brutus'],
  },
  {
    nome: 'Catálogos digitais',
    texto: 'Produtos e preços organizados, com o pedido saindo direto para o WhatsApp.',
    exemplos: ['magrao'],
  },
  {
    nome: 'Páginas profissionais',
    texto: 'Presença enxuta para quem atende por conta própria e precisa de um link só.',
    exemplos: ['nicolas'],
  },
];

export const processo = [
  { titulo: 'Conversa', texto: 'Entendemos o negócio, o público e o que a página precisa fazer.' },
  { titulo: 'Estrutura e visual', texto: 'Conteúdo e identidade definidos a partir da marca real do cliente.' },
  { titulo: 'Desenvolvimento', texto: 'Código próprio, pensado primeiro para o celular.' },
  { titulo: 'Publicação', texto: 'Site no ar, links conferidos em desktop e celular.' },
];

export const padrao = [
  { titulo: 'Identidade própria', texto: 'Cada projeto do portfólio tem paleta, tipografia e composição da sua marca.' },
  { titulo: 'Celular primeiro', texto: 'Layout desenhado para a tela onde o cliente realmente chega.' },
  { titulo: 'WhatsApp a um toque', texto: 'Botões de contato com mensagem pronta em toda a página.' },
  { titulo: 'Pronto para compartilhar', texto: 'Título, descrição e imagem de prévia configurados para busca e redes.' },
  { titulo: 'Publicado e testado', texto: 'Entrega com o endereço no ar e cada link verificado.' },
];

/** Quem somos — texto do post de apresentação no Instagram. */
export const sobre = {
  titulo: 'Tudo começou com dois amigos apaixonados por tecnologia.',
  paragrafos: [
    'Unidos pela criatividade e pela vontade de transformar ideias em experiências digitais, nasceu a Nyx Tech: uma empresa que une design, programação e inovação para dar vida a projetos únicos.',
    'Somos especialistas em web design e em desenvolvimento front-end e back-end, criando sites e interfaces que conectam marcas e pessoas.',
    'Aqui, cada linha de código e cada detalhe visual têm um propósito: construir presença digital com identidade e performance.',
  ],
  assinatura: 'Transformamos ideias em sites incríveis.',
};

/** Preço de entrada exibido no hero e na seção de investimento. */
export const preco = {
  aPartirDe: 'R$ 300',
  texto: 'O valor final depende do tipo de site, da quantidade de seções e dos recursos que ele precisa ter. O orçamento sai depois de uma conversa rápida pelo WhatsApp.',
};

/**
 * Depoimentos de clientes. A seção só aparece quando houver ao menos um.
 * Formato: { nome: 'Fulano', empresa: 'Brutus Barbearia', texto: '...', projeto: 'brutus' }
 */
export const depoimentos = [];

export const faq = [
  {
    pergunta: 'Quanto custa um site?',
    resposta: 'Os projetos começam em R$ 300. O valor final depende do tipo de site, da quantidade de seções e dos recursos — você recebe o orçamento pelo WhatsApp depois de contar o que precisa.',
  },
  {
    pergunta: 'Preciso ter textos e fotos prontos?',
    resposta: 'Não precisa ter tudo pronto. Na conversa inicial entendemos o negócio e montamos o conteúdo junto com você, a partir da sua marca e das fotos que você já tem.',
  },
  {
    pergunta: 'O site funciona bem no celular?',
    resposta: 'Sim. Todo layout é pensado primeiro para o celular, que é onde a maioria dos clientes chega, e é testado em celular e computador antes da entrega.',
  },
  {
    pergunta: 'Posso usar um domínio próprio, como .com.br?',
    resposta: 'Sim. O site pode ser publicado no seu domínio — como o brutusbarbeariarp.com.br — ou em um endereço gratuito enquanto você ainda não tiver um.',
  },
  {
    pergunta: 'Como meus clientes vão entrar em contato?',
    resposta: 'Pelo WhatsApp. O site tem botões que abrem a conversa com uma mensagem pronta, então o cliente chega até você com um toque.',
  },
];
