export type TourRole = 'client' | 'trainer';

export type TourStep = {
  /** TourTarget id to highlight. */
  target: string;
  /** Tab to open first, if the element lives on another one. */
  route?: string;
  title: string;
  text: string;
};

export const tourSteps: Record<TourRole, TourStep[]> = {
  client: [
    {
      target: 'today.workout',
      route: '/today',
      title: 'O treino de hoje',
      text: 'Toca em Começar treino e a app guia-te exercício a exercício. Registas o peso e as repetições, e o descanso conta sozinho.',
    },
    {
      target: 'today.readiness',
      title: 'Estás pronto para treinar?',
      text: 'A prontidão olha para os teus últimos treinos e diz-te se hoje é dia de puxar ou de ir com calma.',
    },
    {
      target: 'today.streak',
      title: 'A tua ofensiva',
      text: 'Conta as semanas seguidas em que treinaste. Basta um treino por semana para não a perderes.',
    },
    {
      target: 'tab.train',
      route: '/train',
      title: 'Treinar',
      text: 'Aqui está o plano da semana. Podes começar qualquer treino ou ver os que já fizeste.',
    },
    {
      target: 'train.free',
      title: 'Treino livre',
      text: 'Queres fazer outra coisa hoje? Escolhe os exercícios e começa. As cargas partem do que fizeste da última vez.',
    },
    {
      target: 'nutrition.ai',
      route: '/nutrition',
      title: 'Registar uma refeição',
      text: 'Toca aqui, escreve o que comeste ou junta uma foto, e o Grão calcula calorias e proteína. Confirmas antes de gravar.',
    },
    {
      target: 'nutrition.summary',
      title: 'As contas do dia',
      text: 'Vês o que já comeste e quanto falta para o teu objetivo de calorias e proteína.',
    },
    {
      target: 'progress.streak',
      route: '/progress',
      title: 'O teu progresso',
      text: 'Ofensiva, ranking com os colegas do teu PT, recordes, peso e o mapa do corpo com os músculos que treinaste esta semana.',
    },
    {
      target: 'profile.pt',
      route: '/profile',
      title: 'O teu Personal Trainer',
      text: 'Fala com o teu PT pelo chat ou encontra um no marketplace.',
    },
    {
      target: 'tab.profile',
      title: 'Tudo pronto',
      text: 'Em Perfil tens as definições, as calculadoras e o Ver tutorial, se quiseres fazer esta visita outra vez. Bons treinos!',
    },
  ],
  trainer: [
    {
      target: 'pt.home.stats',
      route: '/pt/home',
      title: 'O teu dia de relance',
      text: 'Quantos alunos tens, quantos precisam de atenção e quanto recebeste este mês.',
    },
    {
      target: 'pt.home.attention',
      title: 'Quem precisa de ti',
      text: 'Alunos que faltaram, estagnaram ou estão cansados aparecem aqui primeiro. Toca num para abrir a ficha.',
    },
    {
      target: 'tab.students',
      route: '/pt/students',
      title: 'Alunos',
      text: 'Todos os teus alunos, com pesquisa e filtros. A ficha de cada um tem treinos, músculos trabalhados e medidas.',
    },
    {
      target: 'pt.plans.new',
      route: '/pt/plans',
      title: 'Criar um plano',
      text: 'Cria treinos a partir de modelos e envia-os aos alunos. Eles veem-nos logo no telemóvel.',
    },
    {
      target: 'tab.messages',
      route: '/pt/messages',
      title: 'Mensagens',
      text: 'Conversa com os alunos, responde a dúvidas e envia planos, fotos e resultados das calculadoras.',
    },
    {
      target: 'tab.earnings',
      route: '/pt/earnings',
      title: 'Ganhos',
      text: 'Pagamentos de cada mês e a subscrição do marketplace, onde novos alunos te encontram.',
    },
    {
      target: 'pt.home.account',
      route: '/pt/home',
      title: 'A tua conta',
      text: 'Na tua foto editas o perfil, verificas a conta para o marketplace e podes rever esta visita em Ver tutorial.',
    },
  ],
};
