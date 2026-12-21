import type { ChallengeFrequency, Language } from '../types';

export interface Translations {
  appName: string;
  privatePortal: string;
  languageLabel: string;
  // Sync status
  syncConnecting: string;
  syncSynced: string;
  syncSaving: string;
  syncOffline: string;
  syncError: string;
  // Login
  loginTitle: string;
  loginSubtitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  signIn: string;
  signingIn: string;
  privateNotice: string;
  showPassword: string;
  hidePassword: string;
  unauthorizedTitle: string;
  unauthorizedBody: string;
  unauthorizedHint: string;
  invalidCredentials: string;
  networkError: string;
  tooManyAttempts: string;
  genericAuthError: string;
  signOut: string;
  signedInAs: string;
  // Navigation Tabs
  tabScoreboard: string;
  tabChallenges: string;
  tabRewards: string;
  tabPenalties: string;
  tabHistory: string;
  // Scoreboard
  scoreboardHeading: string;
  pointsUnit: string;
  leading: string;
  tied: string;
  aheadBy: (name: string, pts: number) => string;
  overviewTitle: string;
  recentActivityTitle: string;
  viewAllHistory: string;
  noRecentActivity: string;
  quickActions: string;
  undoLastAction: string;
  nothingToUndo: string;
  resetGame: string;
  // Item sections
  challengesTitle: string;
  challengesSubtitle: string;
  addChallenge: string;
  emptyChallengesTitle: string;
  emptyChallengesBody: string;
  awardPoints: string;
  awardTo: (name: string) => string;
  winnerLoseSummary: (freq: string, win: number, lose: number) => string;
  freqLabels: Record<ChallengeFrequency, string>;
  rewardsTitle: string;
  rewardsSubtitle: string;
  addReward: string;
  emptyRewardsTitle: string;
  emptyRewardsBody: string;
  redeemReward: string;
  paidLabel: string;
  markPaid: string;
  unmarkPaid: string;
  insufficientPoints: (name: string, current: number, cost: number) => string;
  penaltiesTitle: string;
  penaltiesSubtitle: string;
  addPenalty: string;
  emptyPenaltiesTitle: string;
  emptyPenaltiesBody: string;
  applyPenalty: string;
  applyTo: (name: string) => string;
  selectPlayerLabel: string;
  editItem: string;
  deleteItem: string;
  createdBy: (name: string) => string;
  // Add / Edit item modal
  newChallengeTitle: string;
  editChallengeTitle: string;
  newRewardTitle: string;
  editRewardTitle: string;
  newPenaltyTitle: string;
  editPenaltyTitle: string;
  emojiLabel: string;
  frequencyLabel: string;
  pointsLabel: string;
  winPointsLabel: string;
  losePointsLabel: string;
  pointsHint: string;
  losePointsHint: string;
  titleLabel: string;
  descriptionOptionalLabel: string;
  descriptionRequiredAllNotice: string;
  allLanguagesRequiredError: string;
  allDescriptionsRequiredError: string;
  pointsInvalidError: string;
  losePointsInvalidError: string;
  langPt: string;
  langEn: string;
  langTl: string;
  titlePlaceholderPt: string;
  titlePlaceholderEn: string;
  titlePlaceholderTl: string;
  descPlaceholderPt: string;
  descPlaceholderEn: string;
  descPlaceholderTl: string;
  saveItem: string;
  savingItem: string;
  cancel: string;
  requiredTag: string;
  missingFields: string;
  completedTag: string;
  // Confirm modals
  confirmDeleteTitle: string;
  confirmDeleteBody: (title: string) => string;
  confirmDeleteButton: string;
  confirmResetTitle: string;
  confirmResetBody: string;
  resetModeScoresOnly: string;
  resetModeScoresOnlyHint: string;
  resetModeEverything: string;
  resetModeEverythingHint: string;
  confirmResetButton: string;
  confirmRedeemShortTitle: string;
  confirmRedeemShortBody: (name: string, cost: number, current: number, nextBalance: number) => string;
  confirmRedeemAnyway: string;
  confirmUndoTitle: string;
  confirmUndoBody: string;
  confirmUndoButton: string;
  // History
  historyTitle: string;
  historySubtitle: string;
  filterAll: string;
  filterPoints: string;
  filterItems: string;
  filterSystem: string;
  emptyHistoryTitle: string;
  emptyHistoryBody: string;
  historyColAction: string;
  historyColBy: string;
  historyColChange: string;
  historyColDate: string;
  actionChallengeAwarded: (target: string, runnerUp?: string, runnerUpPts?: number) => string;
  actionRewardRedeemed: (target: string) => string;
  actionPenaltyApplied: (target: string) => string;
  actionItemAdded: (category: string) => string;
  actionItemEdited: (category: string) => string;
  actionItemDeleted: (category: string) => string;
  actionRewardPaid: string;
  actionRewardUnpaid: string;
  actionUndo: string;
  actionResetScores: string;
  actionResetAll: string;
  categoryChallenge: string;
  categoryReward: string;
  categoryPenalty: string;
  // Toasts
  toastItemAdded: string;
  toastItemEdited: string;
  toastItemDeleted: string;
  toastRewardPaid: string;
  toastRewardUnpaid: string;
  toastPointsAwarded: (name: string, pts: number, otherName?: string, otherPts?: number) => string;
  toastRewardRedeemed: (name: string, pts: number) => string;
  toastPenaltyApplied: (name: string, pts: number) => string;
  toastUndoDone: string;
  toastUndoUnavailable: string;
  toastResetDone: string;
  toastSignedOut: string;
  toastWriteError: string;
  // General
  loadingApp: string;
  dismiss: string;
  close: string;
  noChange: string;
  firestoreErrorBanner: string;
  retry: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Samuel & Melissa',
    privatePortal: 'Private Points Portal',
    languageLabel: 'Language',
    syncConnecting: 'Connecting',
    syncSynced: 'Synced',
    syncSaving: 'Saving',
    syncOffline: 'Offline',
    syncError: 'Sync issue',
    loginTitle: 'Sign in',
    loginSubtitle: 'Private portal for Samuel and Melissa only.',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    privateNotice: 'Accounts are managed privately. There is no public sign-up.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    unauthorizedTitle: 'Access denied',
    unauthorizedBody: 'This account is not authorized to access Samuel & Melissa’s portal. You have been signed out immediately.',
    unauthorizedHint: 'Only Samuel’s and Melissa’s registered emails are permitted.',
    invalidCredentials: 'Incorrect email or password. Please try again.',
    networkError: 'Network error. Check your connection and try again.',
    tooManyAttempts: 'Too many failed attempts. Please wait a moment before trying again.',
    genericAuthError: 'Could not sign in. Please verify your credentials.',
    signOut: 'Sign out',
    signedInAs: 'Signed in as',
    tabScoreboard: 'Scoreboard',
    tabChallenges: 'Challenges',
    tabRewards: 'Rewards',
    tabPenalties: 'Penalties',
    tabHistory: 'History',
    scoreboardHeading: 'Current points',
    pointsUnit: 'pts',
    leading: 'Leading',
    tied: 'Tied at the top',
    aheadBy: (name, pts) => `${name} is leading by ${pts} pts`,
    overviewTitle: 'Overview',
    recentActivityTitle: 'Recent activity',
    viewAllHistory: 'View all',
    noRecentActivity: 'No activity yet. Add your first challenge, reward, or penalty to begin.',
    quickActions: 'Controls',
    undoLastAction: 'Undo last action',
    nothingToUndo: 'No action to undo',
    resetGame: 'Reset game',
    challengesTitle: 'Challenges',
    challengesSubtitle: 'Who won? Pick a winner to award points in real time.',
    addChallenge: 'New challenge',
    emptyChallengesTitle: 'No challenges yet',
    emptyChallengesBody: 'Create your first challenge in Portuguese, English, and Filipino to start earning points.',
    awardPoints: 'Award',
    awardTo: (name) => name,
    winnerLoseSummary: (freq, win, lose) =>
      lose > 0 ? `${freq} · winner +${win}, other +${lose}` : `${freq} · winner +${win}`,
    freqLabels: {
      anytime: 'Anytime',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
    },
    rewardsTitle: 'Rewards',
    rewardsSubtitle: 'Redeem accumulated points for treats, dates, or favors.',
    addReward: 'New reward',
    emptyRewardsTitle: 'No rewards yet',
    emptyRewardsBody: 'Add rewards in all three languages so both of you can redeem earned points.',
    redeemReward: 'Redeem',
    paidLabel: 'Paid',
    markPaid: 'Mark paid',
    unmarkPaid: 'Unmark paid',
    insufficientPoints: (name, current, cost) => `${name} currently has ${current} pts (needs ${cost} pts).`,
    penaltiesTitle: 'Penalties',
    penaltiesSubtitle: 'Point deductions for missed commitments or playful consequences.',
    addPenalty: 'New penalty',
    emptyPenaltiesTitle: 'No penalties yet',
    emptyPenaltiesBody: 'Create consequences in Portuguese, English, and Filipino whenever you agree on one.',
    applyPenalty: 'Apply',
    applyTo: (name) => `− ${name}`,
    selectPlayerLabel: 'Who gets the penalty?',
    editItem: 'Edit',
    deleteItem: 'Delete',
    createdBy: (name) => `Added by ${name}`,
    newChallengeTitle: 'New challenge',
    editChallengeTitle: 'Edit challenge',
    newRewardTitle: 'New reward',
    editRewardTitle: 'Edit reward',
    newPenaltyTitle: 'New penalty',
    editPenaltyTitle: 'Edit penalty',
    emojiLabel: 'Icon',
    frequencyLabel: 'Frequency',
    pointsLabel: 'Points',
    winPointsLabel: 'Winner pts',
    losePointsLabel: 'Other player pts',
    pointsHint: 'Whole number greater than 0',
    losePointsHint: '0 for winner only',
    titleLabel: 'Title',
    descriptionOptionalLabel: 'Description (optional)',
    descriptionRequiredAllNotice: 'Titles are required in all 3 languages. If you add a description in one language, fill it in all 3.',
    allLanguagesRequiredError: 'Please enter a title in Portuguese, English, and Filipino.',
    allDescriptionsRequiredError: 'Since you started a description, please complete it in all 3 languages.',
    pointsInvalidError: 'Enter a valid positive number of points (1 or higher).',
    losePointsInvalidError: 'Runner-up points must be 0 or higher.',
    langPt: 'Português',
    langEn: 'English',
    langTl: 'Filipino',
    titlePlaceholderPt: 'Título em português',
    titlePlaceholderEn: 'Title in English',
    titlePlaceholderTl: 'Pamagat sa Filipino',
    descPlaceholderPt: 'Descrição em português (opcional)',
    descPlaceholderEn: 'Description in English (optional)',
    descPlaceholderTl: 'Paglalarawan sa Filipino (opsyonal)',
    saveItem: 'Save',
    savingItem: 'Saving…',
    cancel: 'Cancel',
    requiredTag: 'Required',
    missingFields: 'Missing translation',
    completedTag: 'Complete',
    confirmDeleteTitle: 'Delete item?',
    confirmDeleteBody: (title) => `Remove “${title}” from the list? This action will be recorded in history.`,
    confirmDeleteButton: 'Delete',
    confirmResetTitle: 'Reset game?',
    confirmResetBody: 'Choose what you would like to reset. This action will be logged in history.',
    resetModeScoresOnly: 'Reset scores only',
    resetModeScoresOnlyHint: 'Sets Melissa and Samuel back to 0 pts. Keeps all challenges, rewards, and penalties.',
    resetModeEverything: 'Reset scores and clear all items',
    resetModeEverythingHint: 'Sets both scores to 0 pts and deletes all challenges, rewards, and penalties.',
    confirmResetButton: 'Confirm reset',
    confirmRedeemShortTitle: 'Not enough points',
    confirmRedeemShortBody: (name, cost, current, nextBalance) => `${name} has ${current} pts, and this reward costs ${cost} pts. Redeeming now will set the balance to ${nextBalance} pts.`,
    confirmRedeemAnyway: 'Redeem anyway',
    confirmUndoTitle: 'Undo last action?',
    confirmUndoBody: 'This will revert the most recent score or item change across both devices.',
    confirmUndoButton: 'Undo action',
    historyTitle: 'History',
    historySubtitle: 'Complete audit log of every score update, item change, undo, and reset.',
    filterAll: 'All',
    filterPoints: 'Points',
    filterItems: 'Items',
    filterSystem: 'System',
    emptyHistoryTitle: 'No history yet',
    emptyHistoryBody: 'Every challenge, reward, penalty, edit, undo, and reset will appear here automatically.',
    historyColAction: 'Action',
    historyColBy: 'By',
    historyColChange: 'Points',
    historyColDate: 'Date & time',
    actionChallengeAwarded: (target, runnerUp, runnerUpPts) =>
      runnerUp && runnerUpPts && runnerUpPts > 0
        ? `${target} won (+${runnerUpPts} for ${runnerUp})`
        : `${target} won challenge`,
    actionRewardRedeemed: (target) => `${target} redeemed reward`,
    actionPenaltyApplied: (target) => `Penalty applied to ${target}`,
    actionItemAdded: (category) => `Added ${category}`,
    actionItemEdited: (category) => `Edited ${category}`,
    actionItemDeleted: (category) => `Deleted ${category}`,
    actionRewardPaid: 'Marked reward as paid',
    actionRewardUnpaid: 'Marked reward as unpaid',
    actionUndo: 'Undid last action',
    actionResetScores: 'Reset scores to 0',
    actionResetAll: 'Reset scores and cleared items',
    categoryChallenge: 'challenge',
    categoryReward: 'reward',
    categoryPenalty: 'penalty',
    toastItemAdded: 'Saved successfully.',
    toastItemEdited: 'Updated successfully.',
    toastItemDeleted: 'Item deleted.',
    toastRewardPaid: 'Reward marked as paid.',
    toastRewardUnpaid: 'Reward marked as unpaid.',
    toastPointsAwarded: (name, pts, otherName, otherPts) =>
      otherName && otherPts && otherPts > 0
        ? `+${pts} pts for ${name}, +${otherPts} pts for ${otherName}!`
        : `+${pts} pts for ${name}!`,
    toastRewardRedeemed: (name, pts) => `${name} redeemed reward (−${pts} pts).`,
    toastPenaltyApplied: (name, pts) => `−${pts} pts deducted from ${name}.`,
    toastUndoDone: 'Last action undone.',
    toastUndoUnavailable: 'Nothing left to undo.',
    toastResetDone: 'Game reset complete.',
    toastSignedOut: 'Signed out.',
    toastWriteError: 'Could not save changes. Check your connection or permissions.',
    loadingApp: 'Loading portal…',
    dismiss: 'Dismiss',
    close: 'Close',
    noChange: '—',
    firestoreErrorBanner: 'Could not sync with Firestore. Verify that Cloud Firestore is enabled and Security Rules allow your email.',
    retry: 'Retry',
  },
  pt: {
    appName: 'Samuel & Melissa',
    privatePortal: 'Portal Privado de Pontos',
    languageLabel: 'Idioma',
    syncConnecting: 'Conectando',
    syncSynced: 'Sincronizado',
    syncSaving: 'Salvando',
    syncOffline: 'Sem conexão',
    syncError: 'Erro de sinc.',
    loginTitle: 'Entrar',
    loginSubtitle: 'Portal privado apenas para Samuel e Melissa.',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.com',
    passwordLabel: 'Senha',
    passwordPlaceholder: 'Digite sua senha',
    signIn: 'Entrar',
    signingIn: 'Entrando…',
    privateNotice: 'As contas são gerenciadas de forma privada. Não há cadastro público.',
    showPassword: 'Mostrar senha',
    hidePassword: 'Ocultar senha',
    unauthorizedTitle: 'Acesso negado',
    unauthorizedBody: 'Esta conta não tem autorização para acessar o portal de Samuel e Melissa. Sua sessão foi encerrada imediatamente.',
    unauthorizedHint: 'Apenas os e-mails cadastrados de Samuel e Melissa são permitidos.',
    invalidCredentials: 'E-mail ou senha incorretos. Tente novamente.',
    networkError: 'Erro de rede. Verifique sua conexão e tente novamente.',
    tooManyAttempts: 'Muitas tentativas. Aguarde um momento antes de tentar novamente.',
    genericAuthError: 'Não foi possível entrar. Verifique suas credenciais.',
    signOut: 'Sair',
    signedInAs: 'Conectado como',
    tabScoreboard: 'Placar',
    tabChallenges: 'Desafios',
    tabRewards: 'Prêmios',
    tabPenalties: 'Conseq.',
    tabHistory: 'Histórico',
    scoreboardHeading: 'Pontuação atual',
    pointsUnit: 'pts',
    leading: 'Na frente',
    tied: 'Empate',
    aheadBy: (name, pts) => `${name} está liderando por ${pts} pts`,
    overviewTitle: 'Resumo',
    recentActivityTitle: 'Atividade recente',
    viewAllHistory: 'Ver tudo',
    noRecentActivity: 'Nenhuma atividade ainda. Adicione o primeiro desafio, prêmio ou consequência para começar.',
    quickActions: 'Controles',
    undoLastAction: 'Desfazer última ação',
    nothingToUndo: 'Nada para desfazer',
    resetGame: 'Reiniciar jogo',
    challengesTitle: 'Desafios',
    challengesSubtitle: 'Quem ganhou? Toque para dar pontos em tempo real.',
    addChallenge: 'Novo desafio',
    emptyChallengesTitle: 'Nenhum desafio ainda',
    emptyChallengesBody: 'Crie o primeiro desafio em português, inglês e filipino para começar a pontuar.',
    awardPoints: 'Dar pontos',
    awardTo: (name) => name,
    winnerLoseSummary: (freq, win, lose) =>
      lose > 0 ? `${freq} · vencedor +${win}, perdedor +${lose}` : `${freq} · vencedor +${win}`,
    freqLabels: {
      anytime: 'Livre',
      daily: 'Diário',
      weekly: 'Semanal',
      monthly: 'Mensal',
    },
    rewardsTitle: 'Prêmios',
    rewardsSubtitle: 'Troque pontos acumulados por mimos, encontros ou favores.',
    addReward: 'Novo prêmio',
    emptyRewardsTitle: 'Nenhum prêmio ainda',
    emptyRewardsBody: 'Adicione prêmios nos três idiomas para ambos poderem resgatar pontos.',
    redeemReward: 'Resgatar',
    paidLabel: 'Pago',
    markPaid: 'Marcar pago',
    unmarkPaid: 'Desmarcar pago',
    insufficientPoints: (name, current, cost) => `${name} tem ${current} pts (precisa de ${cost} pts).`,
    penaltiesTitle: 'Consequências',
    penaltiesSubtitle: 'Desconto de pontos por combinados não cumpridos ou penalidades.',
    addPenalty: 'Nova consequência',
    emptyPenaltiesTitle: 'Nenhuma consequência ainda',
    emptyPenaltiesBody: 'Crie consequências em português, inglês e filipino quando vocês combinarem.',
    applyPenalty: 'Aplicar',
    applyTo: (name) => `− ${name}`,
    selectPlayerLabel: 'Quem sofre a consequência?',
    editItem: 'Editar',
    deleteItem: 'Excluir',
    createdBy: (name) => `Adicionado por ${name}`,
    newChallengeTitle: 'Novo desafio',
    editChallengeTitle: 'Editar desafio',
    newRewardTitle: 'Novo prêmio',
    editRewardTitle: 'Editar prêmio',
    newPenaltyTitle: 'Nova consequência',
    editPenaltyTitle: 'Editar consequência',
    emojiLabel: 'Ícone',
    frequencyLabel: 'Frequência',
    pointsLabel: 'Pontos',
    winPointsLabel: 'Pts vencedor',
    losePointsLabel: 'Pts perdedor',
    pointsHint: 'Número inteiro maior que 0',
    losePointsHint: '0 para apenas vencedor',
    titleLabel: 'Título',
    descriptionOptionalLabel: 'Descrição (opcional)',
    descriptionRequiredAllNotice: 'Os títulos são obrigatórios nos 3 idiomas. Se preencher a descrição em um idioma, preencha nos 3.',
    allLanguagesRequiredError: 'Preencha o título em português, inglês e filipino.',
    allDescriptionsRequiredError: 'Como você preencheu uma descrição, complete nos 3 idiomas.',
    pointsInvalidError: 'Informe um número positivo válido de pontos (1 ou mais).',
    losePointsInvalidError: 'Os pontos do perdedor devem ser 0 ou mais.',
    langPt: 'Português',
    langEn: 'English',
    langTl: 'Filipino',
    titlePlaceholderPt: 'Título em português',
    titlePlaceholderEn: 'Title in English',
    titlePlaceholderTl: 'Pamagat sa Filipino',
    descPlaceholderPt: 'Descrição em português (opcional)',
    descPlaceholderEn: 'Description in English (optional)',
    descPlaceholderTl: 'Paglalarawan sa Filipino (opsyonal)',
    saveItem: 'Salvar',
    savingItem: 'Salvando…',
    cancel: 'Cancelar',
    requiredTag: 'Obrigatório',
    missingFields: 'Tradução pendente',
    completedTag: 'Completo',
    confirmDeleteTitle: 'Excluir item?',
    confirmDeleteBody: (title) => `Remover “${title}” da lista? Esta ação ficará registrada no histórico.`,
    confirmDeleteButton: 'Excluir',
    confirmResetTitle: 'Reiniciar jogo?',
    confirmResetBody: 'Escolha o que deseja reiniciar. Esta ação será registrada no histórico.',
    resetModeScoresOnly: 'Reiniciar apenas o placar',
    resetModeScoresOnlyHint: 'Volta Melissa e Samuel para 0 pts. Mantém desafios, prêmios e consequências.',
    resetModeEverything: 'Reiniciar placar e limpar itens',
    resetModeEverythingHint: 'Volta ambos para 0 pts e exclui todos os desafios, prêmios e consequências.',
    confirmResetButton: 'Confirmar reinício',
    confirmRedeemShortTitle: 'Pontos insuficientes',
    confirmRedeemShortBody: (name, cost, current, nextBalance) => `${name} tem ${current} pts e este prêmio custa ${cost} pts. Resgatar agora deixará o saldo em ${nextBalance} pts.`,
    confirmRedeemAnyway: 'Resgatar mesmo assim',
    confirmUndoTitle: 'Desfazer última ação?',
    confirmUndoBody: 'Isso irá reverter a alteração mais recente nos dois aparelhos.',
    confirmUndoButton: 'Desfazer',
    historyTitle: 'Histórico',
    historySubtitle: 'Registro completo de cada ponto, item adicionado/editado/excluído, desfazer e reinício.',
    filterAll: 'Tudo',
    filterPoints: 'Pontos',
    filterItems: 'Itens',
    filterSystem: 'Sistema',
    emptyHistoryTitle: 'Nenhum histórico ainda',
    emptyHistoryBody: 'Todos os desafios, prêmios, consequências, edições, desfazer e reinícios aparecerão aqui.',
    historyColAction: 'Ação',
    historyColBy: 'Por',
    historyColChange: 'Pontos',
    historyColDate: 'Data e hora',
    actionChallengeAwarded: (target, runnerUp, runnerUpPts) =>
      runnerUp && runnerUpPts && runnerUpPts > 0
        ? `${target} venceu (+${runnerUpPts} para ${runnerUp})`
        : `${target} venceu desafio`,
    actionRewardRedeemed: (target) => `${target} resgatou prêmio`,
    actionPenaltyApplied: (target) => `Consequência aplicada a ${target}`,
    actionItemAdded: (category) => `Adicionou ${category}`,
    actionItemEdited: (category) => `Editou ${category}`,
    actionItemDeleted: (category) => `Excluiu ${category}`,
    actionRewardPaid: 'Marcou prêmio como pago',
    actionRewardUnpaid: 'Desmarcou prêmio como pago',
    actionUndo: 'Desfez a última ação',
    actionResetScores: 'Reiniciou o placar para 0',
    actionResetAll: 'Reiniciou placar e limpou itens',
    categoryChallenge: 'desafio',
    categoryReward: 'prêmio',
    categoryPenalty: 'consequência',
    toastItemAdded: 'Salvo com sucesso.',
    toastItemEdited: 'Atualizado com sucesso.',
    toastItemDeleted: 'Item excluído.',
    toastRewardPaid: 'Prêmio marcado como pago.',
    toastRewardUnpaid: 'Prêmio desmarcado como pago.',
    toastPointsAwarded: (name, pts, otherName, otherPts) =>
      otherName && otherPts && otherPts > 0
        ? `+${pts} pts para ${name}, +${otherPts} pts para ${otherName}!`
        : `+${pts} pts para ${name}!`,
    toastRewardRedeemed: (name, pts) => `${name} resgatou prêmio (−${pts} pts).`,
    toastPenaltyApplied: (name, pts) => `−${pts} pts descontados de ${name}.`,
    toastUndoDone: 'Última ação desfeita.',
    toastUndoUnavailable: 'Nada para desfazer.',
    toastResetDone: 'Jogo reiniciado.',
    toastSignedOut: 'Sessão encerrada.',
    toastWriteError: 'Não foi possível salvar. Verifique sua conexão ou permissões.',
    loadingApp: 'Carregando portal…',
    dismiss: 'Fechar',
    close: 'Fechar',
    noChange: '—',
    firestoreErrorBanner: 'Não foi possível sincronizar com o Firestore. Verifique se o banco está ativado e se as regras permitem seu e-mail.',
    retry: 'Tentar novamente',
  },
  tl: {
    appName: 'Samuel & Melissa',
    privatePortal: 'Pribadong Portal ng Puntos',
    languageLabel: 'Wika',
    syncConnecting: 'Kumokonekta',
    syncSynced: 'Naka-sync',
    syncSaving: 'Nagse-save',
    syncOffline: 'Walang internet',
    syncError: 'May isyu sa sync',
    loginTitle: 'Mag-sign in',
    loginSubtitle: 'Pribadong portal para lamang kina Samuel at Melissa.',
    emailLabel: 'Email',
    emailPlaceholder: 'ikaw@halimbawa.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Ilagay ang iyong password',
    signIn: 'Mag-sign in',
    signingIn: 'Nagla-log in…',
    privateNotice: 'Pribado ang mga account. Walang pampublikong sign-up.',
    showPassword: 'Ipakita ang password',
    hidePassword: 'Itago ang password',
    unauthorizedTitle: 'Walang pahintulot',
    unauthorizedBody: 'Hindi awtorisado ang account na ito sa portal nina Samuel at Melissa. Na-sign out ka kaagad.',
    unauthorizedHint: 'Mga rehistradong email lamang nina Samuel at Melissa ang pinapayagan.',
    invalidCredentials: 'Maling email o password. Subukan ulit.',
    networkError: 'May problema sa network. Suriin ang koneksyon at subukan ulit.',
    tooManyAttempts: 'Masyadong maraming subok. Maghintay sandali bago sumubok ulit.',
    genericAuthError: 'Hindi makapasok. Pakisuri ang iyong impormasyon.',
    signOut: 'Mag-sign out',
    signedInAs: 'Naka-login bilang',
    tabScoreboard: 'Iskor',
    tabChallenges: 'Hamon',
    tabRewards: 'Premyo',
    tabPenalties: 'Parusa',
    tabHistory: 'Kasaysayan',
    scoreboardHeading: 'Kasalukuyang puntos',
    pointsUnit: 'pts',
    leading: 'Nangunguna',
    tied: 'Tabla',
    aheadBy: (name, pts) => `Nangunguna si ${name} ng ${pts} pts`,
    overviewTitle: 'Buod',
    recentActivityTitle: 'Kamakailang aktibidad',
    viewAllHistory: 'Tingnan lahat',
    noRecentActivity: 'Wala pang aktibidad. Magdagdag ng unang hamon, premyo, o parusa upang magsimula.',
    quickActions: 'Mga Kontrol',
    undoLastAction: 'I-undo ang huling aksyon',
    nothingToUndo: 'Walang ma-undo',
    resetGame: 'I-reset ang laro',
    challengesTitle: 'Mga Hamon',
    challengesSubtitle: 'Sino ang nanalo? Pumili upang magbigay ng puntos nang live.',
    addChallenge: 'Bagong hamon',
    emptyChallengesTitle: 'Wala pang hamon',
    emptyChallengesBody: 'Gumawa ng unang hamon sa Portuges, Ingles, at Filipino upang makakuha ng puntos.',
    awardPoints: 'Bigyan',
    awardTo: (name) => name,
    winnerLoseSummary: (freq, win, lose) =>
      lose > 0 ? `${freq} · nanalo +${win}, natalo +${lose}` : `${freq} · nanalo +${win}`,
    freqLabels: {
      anytime: 'Kailanman',
      daily: 'Araw-araw',
      weekly: 'Lingguhan',
      monthly: 'Buwanan',
    },
    rewardsTitle: 'Mga Premyo',
    rewardsSubtitle: 'Ipalit ang mga naipong puntos para sa treats, date, o pabor.',
    addReward: 'Bagong premyo',
    emptyRewardsTitle: 'Wala pang premyo',
    emptyRewardsBody: 'Magdagdag ng premyo sa tatlong wika upang magamit ninyo pareho.',
    redeemReward: 'I-redeem',
    paidLabel: 'Bayad',
    markPaid: 'Markahang bayad',
    unmarkPaid: 'Alisin ang bayad',
    insufficientPoints: (name, current, cost) => `May ${current} pts si ${name} (kailangan ng ${cost} pts).`,
    penaltiesTitle: 'Mga Parusa',
    penaltiesSubtitle: 'Bawas puntos para sa mga nakaligtaang usapan o konsekwensya.',
    addPenalty: 'Bagong parusa',
    emptyPenaltiesTitle: 'Wala pang parusa',
    emptyPenaltiesBody: 'Gumawa ng konsekwensya sa Portuges, Ingles, at Filipino kapag napagkasunduan.',
    applyPenalty: 'Ilapat',
    applyTo: (name) => `− ${name}`,
    selectPlayerLabel: 'Sino ang mapaparusahan?',
    editItem: 'I-edit',
    deleteItem: 'Burahin',
    createdBy: (name) => `Idinagdag ni ${name}`,
    newChallengeTitle: 'Bagong hamon',
    editChallengeTitle: 'I-edit ang hamon',
    newRewardTitle: 'Bagong premyo',
    editRewardTitle: 'I-edit ang premyo',
    newPenaltyTitle: 'Bagong parusa',
    editPenaltyTitle: 'I-edit ang parusa',
    emojiLabel: 'Icon',
    frequencyLabel: 'Dalas',
    pointsLabel: 'Puntos',
    winPointsLabel: 'Pts nanalo',
    losePointsLabel: 'Pts natalo',
    pointsHint: 'Buong numero na higit sa 0',
    losePointsHint: '0 kung nanalo lang',
    titleLabel: 'Pamagat',
    descriptionOptionalLabel: 'Paglalarawan (opsyonal)',
    descriptionRequiredAllNotice: 'Kinakailangan ang pamagat sa 3 wika. Kung maglagay ng paglalarawan sa isa, kumpletuhin sa 3 wika.',
    allLanguagesRequiredError: 'Pakilagay ang pamagat sa Portuges, Ingles, at Filipino.',
    allDescriptionsRequiredError: 'Dahil nagsimula ka ng paglalarawan, kumpletuhin ito sa lahat ng 3 wika.',
    pointsInvalidError: 'Maglagay ng wastong positibong bilang ng puntos (1 o pataas).',
    losePointsInvalidError: 'Dapat 0 o pataas ang puntos ng natalo.',
    langPt: 'Português',
    langEn: 'English',
    langTl: 'Filipino',
    titlePlaceholderPt: 'Título em português',
    titlePlaceholderEn: 'Title in English',
    titlePlaceholderTl: 'Pamagat sa Filipino',
    descPlaceholderPt: 'Descrição em português (opcional)',
    descPlaceholderEn: 'Description in English (optional)',
    descPlaceholderTl: 'Paglalarawan sa Filipino (opsyonal)',
    saveItem: 'I-save',
    savingItem: 'Nagse-save…',
    cancel: 'Kanselahin',
    requiredTag: 'Kailangan',
    missingFields: 'Kulang ng salin',
    completedTag: 'Kumpleto',
    confirmDeleteTitle: 'Burahin ang item?',
    confirmDeleteBody: (title) => `Alisin ang “${title}” sa listahan? Itatala ito sa kasaysayan.`,
    confirmDeleteButton: 'Burahin',
    confirmResetTitle: 'I-reset ang laro?',
    confirmResetBody: 'Piliin kung ano ang nais i-reset. Itatala ito sa kasaysayan.',
    resetModeScoresOnly: 'I-reset ang iskor lamang',
    resetModeScoresOnlyHint: 'Ibinabalik sina Melissa at Samuel sa 0 pts. Mananatili ang lahat ng hamon, premyo, at parusa.',
    resetModeEverything: 'I-reset ang iskor at burahin ang mga item',
    resetModeEverythingHint: 'Ibinabalik sa 0 pts at binubura ang lahat ng hamon, premyo, at parusa.',
    confirmResetButton: 'Kumpirmahin ang reset',
    confirmRedeemShortTitle: 'Kulang ang puntos',
    confirmRedeemShortBody: (name, cost, current, nextBalance) => `May ${current} pts si ${name}, at ${cost} pts ang premyong ito. Magiging ${nextBalance} pts ang balanse kung itutuloy.`,
    confirmRedeemAnyway: 'I-redeem pa rin',
    confirmUndoTitle: 'I-undo ang huling aksyon?',
    confirmUndoBody: 'Ibabalik nito ang pinakahuling pagbabago sa parehong device.',
    confirmUndoButton: 'I-undo',
    historyTitle: 'Kasaysayan',
    historySubtitle: 'Kumpletong talaan ng bawat pagbabago sa puntos, item, undo, at reset.',
    filterAll: 'Lahat',
    filterPoints: 'Puntos',
    filterItems: 'Mga Item',
    filterSystem: 'Sistema',
    emptyHistoryTitle: 'Wala pang kasaysayan',
    emptyHistoryBody: 'Lahat ng hamon, premyo, parusa, edit, undo, at reset ay lalabas dito.',
    historyColAction: 'Aksyon',
    historyColBy: 'Ni',
    historyColChange: 'Puntos',
    historyColDate: 'Petsa at oras',
    actionChallengeAwarded: (target, runnerUp, runnerUpPts) =>
      runnerUp && runnerUpPts && runnerUpPts > 0
        ? `Nanalo si ${target} (+${runnerUpPts} kay ${runnerUp})`
        : `Nanalo si ${target}`,
    actionRewardRedeemed: (target) => `Kinuha ni ${target} ang premyo`,
    actionPenaltyApplied: (target) => `Pinatawan ng parusa si ${target}`,
    actionItemAdded: (category) => `Nagdagdag ng ${category}`,
    actionItemEdited: (category) => `Nag-edit ng ${category}`,
    actionItemDeleted: (category) => `Nagbura ng ${category}`,
    actionRewardPaid: 'Minarkahang bayad ang premyo',
    actionRewardUnpaid: 'Inalis ang bayad sa premyo',
    actionUndo: 'In-undo ang huling aksyon',
    actionResetScores: 'Ni-reset ang iskor sa 0',
    actionResetAll: 'Ni-reset ang iskor at mga item',
    categoryChallenge: 'hamon',
    categoryReward: 'premyo',
    categoryPenalty: 'parusa',
    toastItemAdded: 'Matagumpay na na-save.',
    toastItemEdited: 'Matagumpay na na-update.',
    toastItemDeleted: 'Nabura ang item.',
    toastRewardPaid: 'Minarkahang bayad ang premyo.',
    toastRewardUnpaid: 'Inalis ang marka ng bayad.',
    toastPointsAwarded: (name, pts, otherName, otherPts) =>
      otherName && otherPts && otherPts > 0
        ? `+${pts} pts kay ${name}, +${otherPts} pts kay ${otherName}!`
        : `+${pts} pts kay ${name}!`,
    toastRewardRedeemed: (name, pts) => `Na-redeem ni ${name} (−${pts} pts).`,
    toastPenaltyApplied: (name, pts) => `−${pts} pts ibinawas kay ${name}.`,
    toastUndoDone: 'Na-undo ang huling aksyon.',
    toastUndoUnavailable: 'Walang ma-undo.',
    toastResetDone: 'Na-reset na ang laro.',
    toastSignedOut: 'Naka-sign out na.',
    toastWriteError: 'Hindi ma-save. Suriin ang koneksyon o pahintulot.',
    loadingApp: 'Nilo-load ang portal…',
    dismiss: 'Isara',
    close: 'Isara',
    noChange: '—',
    firestoreErrorBanner: 'Hindi maka-sync sa Firestore. Tiyaking naka-enable ang Cloud Firestore at pinapayagan ng rules ang email mo.',
    retry: 'Subukan ulit',
  },
};

export const LANGUAGE_OPTIONS: { code: Language; short: string; label: string }[] = [
  { code: 'pt', short: 'PT', label: 'Português' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'tl', short: 'TL', label: 'Filipino' },
];

export const LOCALE_MAP: Record<Language, string> = {
  pt: 'pt-BR',
  en: 'en-US',
  tl: 'fil-PH',
};

export function formatTimestamp(ts: number, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

export function getPlayerName(id: 'melissa' | 'samuel'): string {
  return id === 'melissa' ? 'Melissa' : 'Samuel';
}

export function getPlayerEmoji(id: 'melissa' | 'samuel'): string {
  return id === 'melissa' ? '🐝' : '🐼';
}
