/**
 * Nyx Tech — Conteúdo da landing (snapshot)
 *
 * Fonte única da carga inicial e do snapshot quando a planilha não responde.
 * Portfólio baseado em projetos reais publicados (Vercel + URLs públicas).
 * Textos alinhados à bio e posts do @nyxtechbr.
 */

/** Aba Textos — Chave | Valor */
export const textos = [
  ['marca.nome', 'Nyx Tech'],
  ['marca.complemento', 'Empresa de Tecnologia'],
  ['marca.telefone', '(16) 99197-9898'],
  ['marca.telefone2', '(16) 98252-5124'],
  ['marca.atendimento', 'Sites e landing pages sob medida'],
  ['marca.pilares', 'Tecnologia • Design • Performance'],
  ['marca.instagram', '@nyxtechbr'],
  ['marca.regiao', '[REGIÃO ATENDIDA]'],
  ['marca.endereco', '[ENDEREÇO, SE HOUVER]'],
  ['marca.horario', '[HORÁRIO DE ATENDIMENTO]'],
  ['marca.seo_titulo', 'Nyx Tech — Sites e landing pages que comunicam a sua marca'],
  [
    'marca.seo_descricao',
    'Transformamos ideias em sites incríveis. A Nyx Tech desenvolve sites institucionais e landing pages com design, código e foco comercial. Solicite um orçamento pelo WhatsApp.',
  ],
  ['hero.fatos', 'Sites institucionais • Landing pages • Identidade sob medida • Orçamento pelo WhatsApp'],
  [
    'faixa.itens',
    'Landing pages • Sites institucionais • Catálogos digitais • Páginas comerciais • Design sob medida • Publicação e entrega',
  ],
  [
    'whatsapp.mensagem',
    'Olá! Conheci a Nyx Tech pelo site e gostaria de solicitar um orçamento.',
  ],
  [
    'whatsapp.mensagem_portfolio',
    'Olá! Vi o portfólio da Nyx Tech e gostaria de conversar sobre um site para minha empresa.',
  ],
  [
    'whatsapp.mensagem_servico',
    'Olá! Vim pelo site da Nyx Tech e quero um orçamento de {servico}.',
  ],
  ['whatsapp.rotulo', 'Solicitar orçamento'],
  ['whatsapp.rotulo2', 'Falar com a equipe'],
  ['precos.titulo', 'O que a Nyx Tech *desenvolve*'],
  [
    'precos.aviso',
    'Cada projeto é orçado de acordo com o escopo, o volume de conteúdo e as necessidades do negócio. Sem preços genéricos — a conversa começa pelo que você precisa.',
  ],
  ['precos.dica', 'Toque no serviço para pedir o orçamento pelo WhatsApp.'],
  ['processo1.titulo', 'Entendimento'],
  [
    'processo1.texto',
    'Conversamos sobre o negócio, o público e o objetivo da página — venda, agenda, autoridade ou presença digital.',
  ],
  ['processo2.titulo', 'Planejamento visual'],
  [
    'processo2.texto',
    'Definimos estrutura, identidade e conteúdo a partir da marca real do cliente, sem inventar o que não existe.',
  ],
  ['processo3.titulo', 'Desenvolvimento'],
  [
    'processo3.texto',
    'Implementamos o site com atenção a mobile, performance, clareza de navegação e chamadas para WhatsApp.',
  ],
  ['processo4.titulo', 'Publicação'],
  [
    'processo4.texto',
    'Publicamos, validamos links e entregamos a URL pronta para divulgar.',
  ],
  ['porque.titulo', 'Por que a *Nyx Tech*'],
  [
    'porque.itens',
    'Identidade visual personalizada por negócio • Layout pensado para conversão no WhatsApp • Sites responsivos, testados em desktop e celular • Portfólio real publicado e acessível • Design e código no mesmo time',
  ],
];

/**
 * Aba Páginas — ordem das seções.
 * Layouts: hero | faixa | portfolio | processo | tabela | pilares | galeria | cta | encerramento
 */
export const paginas = [
  {
    id: 'capa',
    categoria: 'Início',
    titulo: 'Sites que *comunicam* a sua marca',
    chamada:
      'A Nyx Tech transforma ideias em sites e landing pages com design, código e performance — feitos para atrair clientes pelo WhatsApp.',
    layout: 'hero',
    botao: 'Solicitar orçamento',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'servicos-faixa',
    categoria: 'Serviços',
    titulo: 'Serviços',
    chamada: '',
    layout: 'faixa',
    botao: '',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'portfolio',
    categoria: 'Portfólio',
    titulo: 'Projetos *publicados*',
    chamada: 'Trabalhos reais da Nyx Tech, no ar e acessíveis. Abra cada site e veja o resultado.',
    layout: 'portfolio',
    botao: 'Ver no WhatsApp',
    fundo: 'grafite',
    foto: '',
  },
  {
    id: 'oferta',
    categoria: 'Soluções',
    titulo: 'O que a Nyx Tech *desenvolve*',
    chamada: '',
    layout: 'tabela',
    botao: '',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'processo',
    categoria: 'Processo',
    titulo: 'Como *trabalhamos*',
    chamada:
      'Proposta de fluxo da landing para o desenvolvimento de sites — do primeiro contato à publicação.',
    layout: 'processo',
    botao: '',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'porque',
    categoria: 'Diferenciais',
    titulo: 'Por que escolher a *Nyx Tech*',
    chamada: 'Argumentos sustentados pelo que o portfólio já demonstra.',
    layout: 'pilares',
    botao: '',
    fundo: 'grafite',
    foto: '',
  },
  {
    id: 'studio',
    categoria: 'Studio',
    titulo: 'Direto do *Instagram*',
    chamada: 'Mockups e posts públicos do @nyxtechbr.',
    layout: 'galeria',
    botao: 'Seguir no Instagram',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'orcamento',
    categoria: 'Orçamento',
    titulo: 'Vamos falar do *seu* site?',
    chamada:
      'Conte o tipo de negócio e o que a página precisa fazer. Os dois canais da equipe estão prontos no WhatsApp.',
    layout: 'cta',
    botao: 'Solicitar orçamento',
    fundo: 'base',
    foto: '',
  },
  {
    id: 'contato',
    categoria: '',
    titulo: '',
    chamada: '',
    layout: 'encerramento',
    botao: '',
    fundo: 'base',
    foto: '',
  },
];

const IG = 'https://www.instagram.com/nyxtechbr/';

/**
 * Aba Fotos — Posição | Link | Descrição | Foco | Abrir
 * Portfólio: descrição = Nome · Segmento · Descrição curta · Diferencial
 * Abrir = URL pública do site.
 */
export const fotos = [
  ['capa', 'ig-ideia', 'Transformamos ideias em sites incríveis — post Nyx Tech', '50% 40%', `${IG}p/DPzx7mhDFlZ/`],
  [
    'capa-2',
    'ig-mock-casamento',
    'Mockup de site institucional em notebook e celular',
    '50% 45%',
    `${IG}p/DT3ei-hAZMf/`,
  ],
  ['processo-1', 'ig-historia', 'História da Nyx Tech — design e código', '50% 40%', ''],
  ['processo-2', 'ig-especialistas', 'Especialistas em web design, front-end e back-end', '50% 40%', ''],
  ['processo-3', 'ig-conheca', 'Conheça nossa história', '50% 40%', ''],
  ['processo-4', 'ig-mock-food', 'Mockup de site gastronômico', '50% 45%', ''],
  [
    'portfolio-1',
    'web-brutus',
    'Brutus Barbearia · Barbearia · Site institucional com serviços, galeria e agendamento pelo WhatsApp · Experiência premium em Ribeirão Preto',
    '50% 20%',
    'https://brutusbarbeariarp.com.br/',
  ],
  [
    'portfolio-2',
    'web-bemore',
    'BeMore Mecânica · Oficina diesel · Landing de oficina em Guarulhos com serviços, endereço e WhatsApp · Foco em Amarok, Ranger e diesel',
    '50% 25%',
    'https://bemore-mecanica.vercel.app/',
  ],
  [
    'portfolio-3',
    'web-gca',
    'GCA Detailer · Estética automotiva · Landing com tabela de preços, antes/depois e agendamento · Carros e motos',
    '50% 30%',
    'https://gca-detailer.vercel.app/',
  ],
  [
    'portfolio-4',
    'web-magrao',
    'Magrão Collection · Catálogo de vinhos · Catálogo digital com kits e pedidos pelo WhatsApp · Seleção de rótulos',
    '50% 40%',
    'https://catalogo-magrao.vercel.app/',
  ],
  [
    'portfolio-5',
    'web-darkline',
    'Dark Line · Estética automotiva · Landing comercial com serviços e Leva & Traz em Ribeirão Preto · Orçamento pelo WhatsApp',
    '50% 35%',
    'https://darkline-rho.vercel.app/',
  ],
  [
    'portfolio-6',
    'web-clinica',
    'Clínica Ribeirão · Fisioterapia e pilates · Site institucional com especialidades e agendamento · Centro de Ribeirão Preto',
    '50% 40%',
    'https://clinicaribeirao.vercel.app/',
  ],
  [
    'portfolio-7',
    'web-family',
    'Espaço Family Lazer · Área de lazer e eventos · Landing com ambientes, ocasiões e contato do proprietário · Ribeirão Preto',
    '50% 40%',
    'https://espaco-family-lazer.vercel.app/',
  ],
  [
    'portfolio-8',
    'web-falacomigo',
    'Fala Comigo · Escola de oratória · Site comercial com cursos, treinamentos e conversão no WhatsApp · Ribeirão Preto',
    '50% 30%',
    'https://falacomigo-oratoria.vercel.app/',
  ],
  [
    'portfolio-9',
    'web-gabriela',
    'Gabriela F. de Sousa · Advocacia · Site institucional de família, sucessões e cível · Atendimento presencial e online',
    '50% 25%',
    'https://gabriela-sousa.vercel.app/',
  ],
  [
    'portfolio-10',
    'web-logos',
    'Lógos Assessoria · Assessoria financeira · Landing sobre financiamento de veículos e dívidas bancárias · Análise de contrato',
    '50% 25%',
    'https://logos-assessoria.vercel.app/',
  ],
  [
    'portfolio-11',
    'web-cris',
    'Cris Falquetti · Assessoria e cerimonial · Landing de casamentos com processo e depoimentos públicos · Ribeirão Preto',
    '50% 20%',
    'https://cris-falquetti.vercel.app/',
  ],
  [
    'portfolio-12',
    'web-buffet',
    'Buffet Imagination · Buffet infantil · Landing com estrutura do salão, temas e orçamento · Alto da Boa Vista',
    '50% 35%',
    'https://buffet-imagination.vercel.app/',
  ],
  [
    'portfolio-13',
    'web-nicolas',
    'Nicolas Toller · Barbearia · Página profissional com agenda, trabalhos e redes · Cortial Barbearia',
    '50% 25%',
    'https://nicolas-toller.vercel.app/',
  ],
  ['galeria-1', 'ig-mock-verde', 'Mockup de site com identidade verde', '50% 45%', `${IG}p/DT3ebaIgR87/`],
  ['galeria-2', 'ig-mock-juridico', 'Mockup de site jurídico', '50% 45%', `${IG}p/DQWzCufDhIu/`],
  ['galeria-3', 'ig-mock-auto', 'Mockup de site automotivo', '50% 45%', `${IG}p/DP6Q5xSjpYD/`],
  ['galeria-4', 'ig-mock-tech', 'Mockup de site técnico', '50% 45%', `${IG}p/DP14PwZAb1T/`],
  ['galeria-5', 'ig-mock-saude', 'Mockup de site de saúde', '50% 45%', `${IG}p/DPzRow8AZbE/`],
  ['galeria-6', 'ig-mock-casamento-2', 'Mockup de site de casamento', '50% 45%', `${IG}p/DT3ei-hAZMf/`],
  ['orcamento', 'ig-ideia-cta', 'Chamada Nyx Tech — fale conosco', '50% 40%', ''],
];

/** Serviços (página oferta) — preço 0 = mediante orçamento */
const AVALIACAO = 'avaliação';

export const servicos = [
  ['oferta', 'Presença digital', 'Landing page comercial', 0, AVALIACAO, 'Página focada em conversão e WhatsApp', 'sim'],
  ['oferta', 'Presença digital', 'Site institucional', 0, AVALIACAO, 'Quem somos, serviços e contato claros', 'sim'],
  ['oferta', 'Presença digital', 'Catálogo digital', 0, AVALIACAO, 'Produtos ou kits com pedido pelo WhatsApp', 'sim'],
  ['oferta', 'Presença digital', 'Página profissional / bio', 0, AVALIACAO, 'Presença enxuta para profissionais e criadores', 'sim'],
  ['oferta', 'Entrega', 'Identidade visual no site', 0, AVALIACAO, 'Paleta, tipografia e layout alinhados à marca', 'sim'],
  ['oferta', 'Entrega', 'Publicação e validação', 0, AVALIACAO, 'Deploy, links e conferência em desktop e mobile', 'sim'],
].map(([pagina, grupo, nome, preco, tipo, obs, ativo]) => ({
  pagina,
  grupo,
  nome,
  preco,
  tipo,
  obs,
  ativo,
}));

export const imagens = {
  logo: 'assets/img/logo-nyxtech-marca.png',
  compartilhar: 'assets/img/compartilhar-nyxtech.jpg',
  icone: 'assets/img/icone-nyxtech.png',
};

export const fotosArquivos = Object.fromEntries(
  [
    'ig-perfil',
    'ig-ideia',
    'ig-mock-casamento',
    'ig-historia',
    'ig-especialistas',
    'ig-conheca',
    'ig-mock-food',
    'ig-mock-verde',
    'ig-mock-juridico',
    'ig-mock-auto',
    'ig-mock-tech',
    'ig-mock-saude',
    'ig-mock-casamento-2',
    'ig-ideia-cta',
    'web-brutus',
    'web-bemore',
    'web-gca',
    'web-magrao',
    'web-darkline',
    'web-clinica',
    'web-family',
    'web-falacomigo',
    'web-gabriela',
    'web-logos',
    'web-cris',
    'web-buffet',
    'web-nicolas',
  ].map((k) => [k, `assets/landing/${k}.webp`]),
);
