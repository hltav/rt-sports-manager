export const navItems = [
  ['Recursos', 'recursos'],
  ['Vantagens', 'vantagens'],
  ['Como Funciona', 'como-funciona'],
  ['Simulador', 'simulador'],
  ['Planos', 'planos'],
] as const;

export const plans = [
  {
    name: 'Iniciante',
    description:
      'Para quem quer sair da planilha, organizar a banca e acompanhar os primeiros indicadores com clareza.',
    price: 'R$ 49',
    action: 'Comecar com Iniciante',
    items: [
      '1 banca ativa com controle de saldo e units',
      'Historico ilimitado de entradas registradas',
      'Relatorios basicos de lucro, ROI e taxa de acerto',
      'Visao simples da evolucao da banca por periodo',
    ],
  },
  {
    name: 'Trader Pro',
    description:
      'Para quem opera com frequencia e precisa entender onde ganha, onde perde e como melhorar.',
    price: 'R$ 97',
    action: 'Assinar Trader Pro',
    highlight: true,
    items: [
      'Bancas ilimitadas para separar estrategias',
      'Metricas por esporte, liga, mercado, casa e periodo',
      'Gestao de multiplas casas e exposicao por stake',
      'Dashboard avancado com filtros e comparativos',
      'Suporte prioritario para uso profissional',
    ],
  },
  {
    name: 'Elite Syndicate',
    description:
      'Para grupos, gestores e operacoes de alto volume que precisam consolidar usuarios e dados.',
    price: 'R$ 197',
    action: 'Contratar Elite',
    items: [
      'Tudo do Trader Pro para operacoes avancadas',
      'Gestao de equipe, tipsters e permissoes',
      'Relatorios consolidados por operador ou estrategia',
      'API dos dados da sua operacao para BI e automacoes',
      'Suporte dedicado para integracoes e onboarding',
    ],
  },
];

export const performanceBars = [40, 55, 35, 65, 75, 90, 70, 85, 100];
