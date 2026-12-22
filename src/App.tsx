import { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react'
import {
  ThemeProvider, CssBaseline, Box, BottomNavigation,
  BottomNavigationAction, Paper, Typography, Chip, Snackbar, Alert, Button,
  InputBase, Collapse, List, ListItem, ListItemText, useMediaQuery, CircularProgress, Tooltip, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Popover, Badge, Drawer,
} from '@mui/material'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import NotificationsIcon from '@mui/icons-material/Notifications'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { clickable } from './shared/a11y'
import HomeIcon from '@mui/icons-material/Home'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import CelebrationIcon from '@mui/icons-material/Celebration'
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda'
import PeopleIcon from '@mui/icons-material/People'
import ViewKanbanIcon from '@mui/icons-material/ViewKanban'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import BarChartIcon from '@mui/icons-material/BarChart'
import TimelineIcon from '@mui/icons-material/Timeline'
import VideocamIcon from '@mui/icons-material/Videocam'
import MovieFilterIcon from '@mui/icons-material/MovieFilter'
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo'
import PaletteIcon from '@mui/icons-material/Palette'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd'
import LogoutIcon from '@mui/icons-material/Logout'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import TuneIcon from '@mui/icons-material/Tune'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import GroupIcon from '@mui/icons-material/Group'
import PsychologyIcon from '@mui/icons-material/Psychology'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import CampaignIcon from '@mui/icons-material/Campaign'
import BrushIcon from '@mui/icons-material/Brush'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import PersonIcon from '@mui/icons-material/Person'
import QueryStatsIcon from '@mui/icons-material/QueryStats'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import AccountTreeIcon from '@mui/icons-material/AccountTree'
import RadarIcon from '@mui/icons-material/Radar'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import PhonelinkIcon from '@mui/icons-material/Phonelink'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import theme, { BRAND, DS } from './theme'
import { PESQ_LOGO } from './lib/pesq/brand'
import { EQUIPE_KEY, EVENTO_EQUIPE, carregarEquipe, equipeAtual, funcoesDoPerfil, montarDoQueExiste, salvarEquipe } from './lib/equipeProducao'
import { ATRIBUICOES_KEY, PAINEIS_KEY, EVENTO_ATRIBUICOES, atribuirAoMembro, carregarAtribuicoes, carregarPaineis, salvarAtribuicoes, salvarMudancaAtribuicoes, paineisGravados, salvarPaineis, type PainelArea } from './lib/paineis'
import { designerFixo } from './lib/designerFixo'
import { acessoBloqueado, cargoDe, donoDoCard, isIsolado, isSocio, podeVerCard } from './lib/access'
import { motivoDoBloqueio, podeMover } from './lib/fluxo'
import { TextField } from '@mui/material'
import { MANUAIS_KEY, EXCLUIR_KEY } from './lib/producaoEditor'
import { AJUSTE_MANUAL_KEY } from './lib/designerProducao'
import { PADRAO_KEY, EVENTO_PADRAO } from './lib/padraoEditorial'
import { ETIQUETAS_KEY } from './lib/etiquetas'
import { AGENCIA_KEY, CONTRATOS_KEY, EVENTO_CONTRATOS } from './lib/contrato'
import { EVENTO_LICOES, LICOES_KEY } from './lib/contratoAprendizado'
import { DESATIVADOS_KEY, carregarDesativados, salvarDesativados, mesclarDesativados, nomesDesativados, nomesReativados, marcarDesativado, type DesativadosStore } from './lib/clientesDesativados'
import { PREF_MES_KEY, CARTEIRA_KEY, ORDEM_KEY, carregarCarteira } from './lib/planejamentoMes'
import { CAPACIDADE_KEY, STATUS_NA_FILA, carregarCapacidade, reordenarEntregas, type Capacidade } from './lib/datasEntrega'
import type { EdicaoConteudo } from './components/calendario/EditarConteudoPainel'
import type { NovoConteudo } from './components/calendario/NovoConteudoDialog'
import { FECHAMENTO_KEY } from './lib/designerFechamento'
import { PESQ_CONFIG_KEY, PESQ_PUBS_KEY } from './lib/pesq/publicacoes'
import type { ContentItem, ContentType, HandoffNotif, HistoryEntry, ItemEditPatch, ItemState, Notification, Roteiro, Status } from './types'
import { STATUS_CONFIG, isOpenStatus, statusBefore } from './types'
import { DATA, DATA_JULHO, CLIENTS } from './data'
import {
  serializeItem, deserializeItem,
  loadStates, loadCustomItems, loadDeletedIds, loadEditedItems,
  loadRoteiros, loadClientFolders, loadExtraClients, loadHiddenClients,
  loadClientColors, loadClientHashtags, loadCaptionTemplates, loadPublishFolders,
  syncToCloud, SYNC_KEYS, forceSync, flushQueueBeforeUnload, getFreshPendingKeys, noteSyncedValue,
  noteServerRev, onSessionExpired, debugSync, debugSyncOn } from './lib/storage'
import {
  markManualMove, getManualStamps, clearManualStamps, reconcileRemoteStates,
} from './lib/statusReconcile'
import {
  syncManualLink, migrateLegacyMediaLinks, reloadMediaLinks, MEDIA_LINKS_KEY,
} from './lib/mediaLinks'
import { DRIVE_INBOX_KEY } from './lib/driveInbox'
import { clearReadyState, READY_AUTOMATION_KEY, reloadReadyStates } from './lib/readyAutomation'
import { useDriveInbox, type DriveVideo } from './lib/useDriveInbox'
import { useDriveAutoLink } from './lib/useDriveAutoLink'
import { useReadyEsteira } from './lib/useReadyEsteira'
import { markArrived } from './lib/cardPulse'
import { getWorkdays, buildDistribution } from './lib/distribution'
import { agendarNoInstagram, cancelarNoInstagram, descreverTipo, remarcarNoInstagram } from './lib/instagram'
import { horaDe, patchDaHora, textoDoMomento } from './lib/programacao'
import ProgramarPostDialog, { type ConfirmacaoPost } from './components/calendario/ProgramarPostDialog'
import type { NovaPublicacao } from './components/calendario/CriarPublicacaoDialog'
import { copiarTexto, linkDoMaterial } from './lib/linkMaterial'
import { mensagemDeAprovacao, openWhatsAppGroup, isGroupLink, buildWhatsAppUrl, extractDriveFileId, checkDriveFilePublic, generateReviewUrl, generateReviewMessage, REVIEW_CLIENT, isReviewClientName, findReviewGroupLink } from './lib/whatsapp'
import { logActivity } from './lib/activity'
import { useUndoHistory } from './shared/useUndoHistory'
import { haptic } from './mobile/system/haptics'
import { getUserInfo, getDisplayName, NAME_MAP } from './lib/users'
import { computeAlerts, alertsForUser, loadDismissed, pruneOldDismissals } from './lib/alerts'
import { isRealLate, isRealWork, realLateItems } from './lib/todaySignals'
import { emitVideoStatusChanged } from './lib/events'
import { createOnboardingForClient } from './lib/onboarding'
import { initHealthForClient } from './lib/health'
import NotificationCenter from './components/NotificationCenter'
import Logo from './components/Logo'
import ClientFocusModal from './components/ClientFocusModal'
import SyncIndicator from './components/SyncIndicator'
import { getUserPerms, getUserRole, isAdminRole, canViewDesignerManagement, canViewProducaoKaique, canViewProducaoDesigners, canViewArtesJulio } from './lib/roles'
import MonthlyReportModal from './components/MonthlyReportModal'
import SplashScreen from './components/SplashScreen'
import PresentationMode from './components/PresentationMode'
import ScaleAI from './components/ScaleAI'
import CalendarioPostagem from './components/CalendarioPostagem'
import AgendamentoTab from './components/AgendamentoTab'
import PainelTrafegoTab, { FinanceiroAtalhoTab, PropostaTab } from './components/PainelTrafegoTab'
import CronogramaTab from './components/CronogramaTab'
import EsteiraRoteirosTab from './components/EsteiraRoteirosTab'
import UltimaPostagemTab from './components/UltimaPostagemTab'
import HistoryIcon from '@mui/icons-material/History'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import ContratosTab from './components/ContratosTab'
import { ESTEIRA_ROTEIROS_KEY, EVENTO_ESTEIRA_ROTEIROS, carregarEsteira, chaveDoMes, garantirCardDoCliente, preencherMeses, arquivarDeRemovidos, salvarEsteira } from './lib/esteiraRoteiros'
import ViewListIcon from '@mui/icons-material/ViewList'
import Foguete from './shared/ui/Foguete'
import RequestQuoteIcon from '@mui/icons-material/RequestQuote'
import InsightsIcon from '@mui/icons-material/Insights'
import { aguardandoSocial } from './lib/programacao'
import AgradecimentoKaique from './components/AgradecimentoKaique'
import GlobalSearch from './components/GlobalSearch'
import AccessManager from './components/AccessManager'
import OnboardingWizard from './components/OnboardingWizard'
import HelpOverlay from './components/HelpOverlay'
import EngagementDialog from './components/EngagementDialog'
import ErrorBoundary from './components/ErrorBoundary'
import AssignmentNotification from './components/AssignmentNotification'
import { brandClientColors } from './lib/brandColors'
import { buildRoster, clientKey, inactiveClientKeys } from './lib/clientRoster'
import { clientesNaCarteira, useCarteira } from './lib/clientes'
import { comDataDaFinalidade, ehApenasEntrega, soPostagem } from './lib/finalidade'

// Uma gravação só bloqueia o sync de descida enquanto está fresca (em voo). Depois
// disso, presume-se travada (offline/401/quota) e o valor do servidor volta a ser
// aplicado — senão o aparelho de quem tem uma escrita presa congela em relação aos
// outros. 2 min cobre com folga um flush normal. Ver getFreshPendingKeys.
const STALE_SYNC_MS = 120_000

const MobileShell      = lazy(() => import('./mobile/MobileShell'))
const TodayTab         = lazy(() => import('./components/TodayTab'))
const AgendaTab        = lazy(() => import('./components/AgendaTab'))
const CalendarTab      = lazy(() => import('./components/CalendarTab'))
const ClientsTab       = lazy(() => import('./components/ClientsTab'))
const KanbanTab        = lazy(() => import('./components/KanbanTab'))
const KaiqueTab        = lazy(() => import('./components/KaiqueTab'))
const DashboardResumo  = lazy(() => import('./components/DashboardResumo'))
const MeuDashboard     = lazy(() => import('./components/MeuDashboard'))
const TVMode           = lazy(() => import('./components/TVMode'))
const TimelineTab      = lazy(() => import('./components/TimelineTab'))
const RecordingCenter  = lazy(() => import('./components/RecordingCenter'))
const EditorMode       = lazy(() => import('./components/EditorMode'))
const FinanceiroTab    = lazy(() => import('./components/FinanceiroTab'))
const EquipeTab        = lazy(() => import('./components/EquipeTab'))
const IATab            = lazy(() => import('./components/IATab'))
const RoteirosIdeaTab  = lazy(() => import('./components/RoteirosIdeaTab'))
const TrafegoTab       = lazy(() => import('./components/TrafegoTab'))
const DesignTab        = lazy(() => import('./components/DesignTab'))
const ProspeccaoTab    = lazy(() => import('./components/ProspeccaoTab'))
const ProducaoTab      = lazy(() => import('./components/ProducaoTab'))
const CreativeStudio   = lazy(() => import('./components/CreativeStudio'))
const MeuDiaTab        = lazy(() => import('./components/MeuDiaTab'))
const PerformanceTab   = lazy(() => import('./components/PerformanceTab'))
const DatasTab         = lazy(() => import('./components/DatasTab'))
const ClientRadar         = lazy(() => import('./components/ClientRadar'))
const OnboardingTab       = lazy(() => import('./components/OnboardingTab'))
const EntregasTab         = lazy(() => import('./components/EntregasTab'))
const PesqCentral         = lazy(() => import('./components/pesq/PesqCentral'))
const DesignersTab        = lazy(() => import('./components/DesignersTab'))
const ProducaoKaiqueTab   = lazy(() => import('./components/ProducaoKaiqueTab'))
const ProducaoArtesTab    = lazy(() => import('./components/ProducaoArtesTab'))
const FechamentoTab       = lazy(() => import('./components/FechamentoTab'))
const BriefingsTab        = lazy(() => import('./components/BriefingsTab'))
const CommandBar          = lazy(() => import('./components/CommandBar'))
const WhatsAppReportCard  = lazy(() => import('./components/WhatsAppReportCard'))

/** Ícone da aba do PESQ — a logo do cliente, sem recorte nem recoloração. */
function PesqNavIcon() {
  return (
    <Box
      component="img"
      src={PESQ_LOGO}
      alt=""
      aria-hidden
      sx={{ width: 21, height: 21, borderRadius: '6px', objectFit: 'contain', display: 'block' }}
    />
  )
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia ☀'
  if (h < 18) return 'Boa tarde 🌤'
  return 'Boa noite 🌙'
}

// ── Frases diárias — vitória, fé, esperança, persistência ─────────────────────
const DAILY_PHRASES: { text: string; ref: string }[] = [
  { text: 'Tudo posso naquele que me fortalece.',                                                    ref: 'Fp 4:13' },
  { text: 'O Senhor é a minha força e o meu escudo.',                                               ref: 'Sl 28:7' },
  { text: 'Seja forte e corajoso. Não se apavore, pois o Senhor está com você.',                     ref: 'Js 1:9' },
  { text: 'Porque Deus não nos deu espírito de covardia, mas de poder, de amor e de moderação.',     ref: '2Tm 1:7' },
  { text: 'Confie no Senhor de todo o coração e não se apoie em seu próprio entendimento.',          ref: 'Pv 3:5' },
  { text: 'Busquem primeiro o Reino de Deus, e todas essas coisas serão acrescentadas a vocês.',     ref: 'Mt 6:33' },
  { text: 'A fé é a certeza daquilo que esperamos e a prova das coisas que não vemos.',              ref: 'Hb 11:1' },
  { text: 'O sucesso é a soma de pequenos esforços repetidos dia após dia.',                         ref: 'R. Collier' },
  { text: 'Não desanimeis de fazer o bem; porque a seu tempo ceifaremos, se não desfalecermos.',     ref: 'Gl 6:9' },
  { text: 'Grandes realizações nascem de pequenos começos persistentes.',                            ref: 'Lao Tsé' },
  { text: 'Porque eu sei os planos que tenho para você — planos de prosperidade e não de calamidade.', ref: 'Jr 29:11' },
  { text: 'A alegria do Senhor é a nossa força.',                                                    ref: 'Ne 8:10' },
  { text: 'Aquele que começou boa obra em você a completará.',                                       ref: 'Fp 1:6' },
  { text: 'Não se turbe o vosso coração; credes em Deus, crede também em mim.',                      ref: 'Jo 14:1' },
  { text: 'O trabalho duro vence o talento quando o talento não trabalha duro.',                     ref: 'Tim Notke' },
  { text: 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.',                          ref: 'Sl 37:5' },
  { text: 'Quem semeia em lágrimas, em cânticos ceifará.',                                           ref: 'Sl 126:5' },
  { text: 'A disciplina é a ponte entre objetivos e realizações.',                                   ref: 'Jim Rohn' },
  { text: 'Mais do que ouro e prata desejo hoje ver vitória em tudo que tocar.',                     ref: 'Inspiração' },
  { text: 'Levanta-te, pois esta é a tua missão.',                                                   ref: 'At 26:16' },
  { text: 'O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti.',       ref: 'Nm 6:24' },
  { text: 'Tudo o que fizerem, façam de todo o coração, como para o Senhor.',                        ref: 'Cl 3:23' },
  { text: 'Você não falha quando cai; você falha quando decide não se levantar.',                    ref: 'Provérbio' },
  { text: 'A mente que se abre a uma nova ideia nunca volta ao seu tamanho original.',               ref: 'Einstein' },
  { text: 'O Senhor é meu pastor e nada me faltará.',                                                ref: 'Sl 23:1' },
  { text: 'Sejam fortes e corajosos. Não tenham medo nem se apavorem.',                              ref: 'Dt 31:6' },
  { text: 'Não há nada impossível para Deus.',                                                       ref: 'Lc 1:37' },
  { text: 'Persistência e determinação são onipotentes.',                                            ref: 'Calvin Coolidge' },
  { text: 'Tudo é possível para quem crê.',                                                          ref: 'Mc 9:23' },
  { text: 'O sucesso é ir de fracasso em fracasso sem perder o entusiasmo.',                         ref: 'Churchill' },
  { text: 'Hoje é um novo dia — uma nova chance de ser extraordinário.',                             ref: 'Inspiração' },
  { text: 'Peçam e lhes será dado; busquem e encontrarão; batam e a porta será aberta.',             ref: 'Mt 7:7' },
  { text: 'Só tem êxito quem trabalha, persiste e crê.',                                             ref: 'Provérbio' },
  { text: 'Ser humilde não é se diminuir — é reconhecer que há grandeza ainda por vir.',             ref: 'Inspiração' },
  { text: 'O Senhor é a minha luz e a minha salvação; a quem temerei?',                              ref: 'Sl 27:1' },
  { text: 'Com alegria vocês tirarão água das fontes da salvação.',                                  ref: 'Is 12:3' },
  { text: 'Cada amanhecer traz a chance de reescrever a história.',                                  ref: 'Inspiração' },
  { text: 'Coragem não é a ausência do medo — é decidir que outra coisa é mais importante.',         ref: 'Ambrose Redmoon' },
  { text: 'O Senhor te dará vitória sobre seus inimigos.',                                           ref: 'Dt 28:7' },
  { text: 'Alegrai-vos sempre no Senhor; outra vez digo: alegrai-vos.',                              ref: 'Fp 4:4' },
  { text: 'Faça do seu trabalho uma oração — cada entrega é um ato de excelência.',                 ref: 'Inspiração' },
  { text: 'Aquele que espera no Senhor renovará as suas forças.',                                    ref: 'Is 40:31' },
  { text: 'Pequenas conquistas diárias formam as grandes vitórias.',                                 ref: 'Inspiração' },
  { text: 'Porque sou eu que conheço os planos que tenho para você — planos de bem.',                ref: 'Jr 29:11' },
  { text: 'A cada dia carrega sua própria glória. Viva-o com propósito.',                            ref: 'Inspiração' },
  { text: 'O que você faz hoje pode melhorar todos os seus amanhãs.',                                ref: 'Ralph Marston' },
  { text: 'O Senhor peleará por vós; ficai quietos.',                                                ref: 'Êx 14:14' },
  { text: 'Vitória não é um destino — é um hábito construído dia a dia.',                            ref: 'Inspiração' },
  { text: 'Não se deixe vencer pelo mal, mas vença o mal com o bem.',                                ref: 'Rm 12:21' },
  { text: 'A esperança que não decepciona está derramada em nossos corações.',                        ref: 'Rm 5:5' },
  { text: 'O que parece impossível hoje amanhã será a sua testemunha.',                              ref: 'Inspiração' },
  { text: 'Toda honra ao trabalho bem-feito e ao esforço que ninguém viu.',                          ref: 'Inspiração' },
  { text: 'Deus é nosso refúgio e força, socorro bem-presente nas tribulações.',                     ref: 'Sl 46:1' },
  { text: 'Seja a excelência que você quer ver no mundo.',                                           ref: 'Inspiração' },
  { text: 'Porque nele vivemos, nos movemos e existimos.',                                           ref: 'At 17:28' },
  { text: 'Cada sonho que você realiza começa com a decisão de tentar.',                             ref: 'Inspiração' },
  { text: 'O corajoso não é quem não tem medo — é quem age apesar do medo.',                        ref: 'Inspiração' },
  { text: 'Toda boa dádiva e todo dom perfeito vêm do alto.',                                        ref: 'Tg 1:17' },
  { text: 'O talento é um dom; a dedicação é uma escolha. Escolha todos os dias.',                  ref: 'Inspiração' },
  { text: 'Que a graça e a paz sejam com você em abundância.',                                       ref: '1Pe 1:2' },
  { text: 'Se Deus é por nós, quem será contra nós?',                                               ref: 'Rm 8:31' },
  { text: 'Vença o dia antes que o dia te vença.',                                                   ref: 'Inspiração' },
  { text: 'Riqueza que vale não é só a do bolso — é a de quem ama o que faz.',                      ref: 'Inspiração' },
  { text: 'Hoje plantamos com fé. A colheita virá no tempo certo.',                                  ref: 'Inspiração' },
  { text: 'Renovai-vos no espírito da vossa mente e revesti-vos do novo homem.',                    ref: 'Ef 4:23' },
  { text: 'Não importa quão devagar você vá, desde que não pare.',                                   ref: 'Confúcio' },
  { text: 'O único jeito de fazer um trabalho excelente é amar o que se faz.',                      ref: 'Steve Jobs' },
  { text: 'A vitória já está declarada — só precisamos andar para ela.',                             ref: 'Inspiração' },
]

function getDailyPhrase(): { text: string; ref: string } {
  const dayIndex = Math.floor(Date.now() / 86_400_000)
  return DAILY_PHRASES[dayIndex % DAILY_PHRASES.length]
}

// ── Som de notificação (Web Audio API, sem arquivo externo) ────────────────
function playDetectionSound() {
  try {
    type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }
    const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    // Acorde maior ascendente: A5 → C#6 → E6
    const tones = [880, 1108, 1320]
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = ctx.currentTime + i * 0.11
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.32, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
      osc.start(t)
      osc.stop(t + 0.4)
    })
    setTimeout(() => ctx.close(), 1400)
  } catch {}
}

/**
 * Rótulo de cada status para a linha de histórico. Deriva só de `STATUS_CONFIG`,
 * que é constante de módulo — ficava sendo recalculado dentro do componente e
 * aparecia como dependência faltante em todo callback que o usasse.
 */
const STATUS_HISTORY_LABEL = (Object.values(STATUS_CONFIG) as typeof STATUS_CONFIG[0][]).map(c => c.label)

/**
 * Quem é avisado quando um card ganha um impedimento: a liderança (sócios/head)
 * e o social — as pessoas que destravam ("falta material", "sem roteiro"). Menos
 * quem escreveu (ninguém se avisa). Derivado do cargo, não de nomes fixos: muda a
 * equipe, muda a lista sozinha.
 */
function impedimentoRecipients(writer: string): string[] {
  return Object.keys(NAME_MAP).filter(k =>
    k !== writer && (isAdminRole(k) || getUserRole(k) === 'social'),
  )
}

/**
 * O portão de login está configurado neste ambiente?
 *
 * Sem ele, o painel abre direto (é o modo antigo, e continua valendo em
 * desenvolvimento). Com ele, sessão passa a ser obrigatória — e uma aba sem
 * credencial precisa voltar para o login em vez de seguir trabalhando à toa.
 */
const GOOGLE_LOGIN_ATIVO = !!import.meta.env.VITE_GOOGLE_CLIENT_ID

/** Board de Produções onde cada tipo aparece (índices de BOARDS no ProducaoTab). */
const BOARD_BY_TYPE: Record<ContentType, number> = {
  Reel: 0, Post: 1, Story: 1, Carrossel: 1, Feed: 2,
}

// ── App ────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState(0)
  const [moreOpen, setMoreOpen] = useState(false)
  const [tvMode, setTvMode] = useState(false)
  /** Dashboard: o Resumo é a tela padrão; a visão completa antiga fica a um clique. */
  const [dashDetalhado, setDashDetalhado] = useState(false)
  const [states, setStates] = useState<Record<number, ItemState>>(loadStates)
  const [customItems, setCustomItems] = useState<ContentItem[]>(loadCustomItems)
  const [deletedIds, setDeletedIds] = useState<number[]>(loadDeletedIds)
  const [editedItems, setEditedItems] = useState<Record<number, { dt?: string; tp?: ContentType; n?: string }>>(loadEditedItems)
  const [roteiros, setRoteiros] = useState<Record<string, Roteiro[]>>(loadRoteiros)
  const [clientFolders, setClientFolders] = useState<Record<string, string>>(loadClientFolders)
  const [extraClients, setExtraClients] = useState(loadExtraClients)
  const [hiddenClients, setHiddenClients] = useState<string[]>(loadHiddenClients)
  const [desativados, setDesativados] = useState<DesativadosStore>(carregarDesativados)
  // Fora do painel = ocultos antigos + desativados (lib/clientesDesativados). Tudo deles some.
  const foraDoPainel = useMemo(() => [...hiddenClients, ...nomesDesativados(desativados)], [hiddenClients, desativados])
  const reativados = useMemo(() => nomesReativados(desativados), [desativados])
  const [storedClientColors, setClientColorsState] = useState<Record<string, string>>(loadClientColors)
  // Cor salva antes da identidade laranja (roxo, azul…) aparece em laranja; o
  // dado salvo não muda. Toda a tela recebe `clientColors` já traduzido.
  const clientColors = useMemo(() => brandClientColors(storedClientColors), [storedClientColors])
  const [clientHashtags, setClientHashtagsState] = useState<Record<string, string[]>>(loadClientHashtags)
  const [captionTemplates, setCaptionTemplatesState] = useState<Record<string, string[]>>(loadCaptionTemplates)
  const [focusClient, setFocusClient] = useState<string | null>(null)
  const [now, setNow] = useState(new Date())
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    'Notification' in window ? Notification.permission : 'denied'
  )
  const [showNotifPrompt, setShowNotifPrompt] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem('sm_sidebar_collapsed') === '1' } catch { return false }
  })
  const toggleSidebar = () => setSidebarCollapsed(v => {
    const next = !v
    try { localStorage.setItem('sm_sidebar_collapsed', next ? '1' : '0') } catch { /* ignore */ }
    return next
  })
  const [cmdOpen, setCmdOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportInitialClient, setReportInitialClient] = useState<string | undefined>(undefined)
  const [waReportOpen, setWaReportOpen] = useState(false)
  const [presentationOpen, setPresentationOpen] = useState(false)
  const [scaleAIOpen, setScaleAIOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [engagementItemId, setEngagementItemId] = useState<number | null>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [clientNotifs, setClientNotifs] = useState<{ id: number; title: string }[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  // Sessão só dura na aba atual (sessionStorage) — ao reabrir o browser, pede quem está usando
  const [currentUser, setCurrentUser] = useState<string>(() =>
    sessionStorage.getItem('sm_tab_user') ?? ''
  )
  const [accessManagerOpen, setAccessManagerOpen] = useState(false)
  const [onboardingOpen,    setOnboardingOpen]    = useState(false)
  const [assignmentTrigger, setAssignmentTrigger] = useState(0)
  const [clientPhones, setClientPhones] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_phones') ?? '{}') } catch { return {} }
  })
  const [clientGroups, setClientGroups] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_groups') ?? '{}') } catch { return {} }
  })
  const [publishFolders, setPublishFolders] = useState<Record<string, string>>(loadPublishFolders)
  const [snack, setSnack] = useState<{
    msg: string
    severity: 'success' | 'info' | 'warning' | 'error'
    /** Aviso que pede uma ação (ex.: "Abrir Inbox") fica mais tempo na tela. */
    action?: { label: string; onClick: () => void }
  } | null>(null)
  const [waAlert, setWaAlert] = useState<{ msg: string; waUrl: string; label: string; color: string } | null>(null)
  const [groupSendDialog, setGroupSendDialog] = useState<{ groupUrl: string; message: string; clientName: string } | null>(null)
  const [groupMsgCopied, setGroupMsgCopied] = useState(false)
  const [autoDetectedNotif, setAutoDetectedNotif] = useState<{ itemId: number; clientName: string; itemName: string; videoName: string; shareWarning?: boolean; driveUrl?: string } | null>(null)
  const [remindersDialogOpen, setRemindersDialogOpen] = useState(false)
  const lastNotifTs = useRef<number>(Date.now())
  // Incrementa quando D1 restaura dados do financeiro — força FinanceiroTab a re-ler
  const [financeiroSyncVersion, setFinanceiroSyncVersion] = useState(0)
  // Idem para onboarding/saúde do cliente — força OnboardingTab a re-ler
  const [onboardingSyncVersion, setOnboardingSyncVersion] = useState(0)
  // Idem para a Central de Publicações PESQ (sm_pesq_*)
  const [pesqSyncVersion, setPesqSyncVersion] = useState(0)

  const [handoffs, setHandoffs] = useState<HandoffNotif[]>(() => {
    try { return JSON.parse(localStorage.getItem('sm_handoffs') ?? '[]') } catch { return [] }
  })
  const [handoffsOpen, setHandoffsOpen] = useState(false)
  const handoffsAnchorRef = useRef<HTMLElement | null>(null)

  // Refs estáveis para usar dentro de callbacks sem adicionar deps
  const currentUserRef = useRef(currentUser)
  useEffect(() => { currentUserRef.current = currentUser }, [currentUser])
  const allItemsRef = useRef<ContentItem[]>([])
  /** Últimos arquivos vistos no Drive — para pesar o export na hora do envio. */

  // Abas que os atalhos de dígito não podem alcançar (ocultas + restritas por cargo).
  // Preenchida abaixo, depois que navItems/perms existem.
  const blockedTabsRef = useRef<Set<number>>(new Set())

  // true enquanto restaura dados do D1 (cache vazio detectado)
  const [restoringData, setRestoringData] = useState(() =>
    !localStorage.getItem('sm_states') && !localStorage.getItem('sm_custom')
  )

  // Encarregados e Painéis (lib/equipeProducao): editados na tela, relidos ao mudar.
  const [equipeVersao, setEquipeVersao] = useState(0)
  useEffect(() => {
    const subir = () => setEquipeVersao(v => v + 1)
    window.addEventListener(EVENTO_EQUIPE, subir)
    return () => window.removeEventListener(EVENTO_EQUIPE, subir)
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps -- equipeVersao: sinal de cadastro novo
  const minhasFuncoes = useMemo(() => funcoesDoPerfil(equipeAtual(), currentUser), [currentUser, equipeVersao])

  // Permissões do cargo. A "Minha esteira" aparece também para quem o cadastro
  // de Encarregados marca como editor/designer — sem mexer no código.
  const perms = useMemo(() => {
    const p = getUserPerms(currentUser)
    const produz = minhasFuncoes.some(f => f === 'editor' || f === 'design')
    return produz && p.hiddenTabs.includes(31) ? { ...p, hiddenTabs: p.hiddenTabs.filter(t => t !== 31) } : p
  }, [currentUser, minhasFuncoes])

  // Refs para detectar mudanças de status vindas do cliente (polling)
  const statesRef      = useRef<Record<number, ItemState>>(loadStates())
  const prevStatesRef  = useRef<Record<number, ItemState>>({})
  const initialSyncRef = useRef(false)
  // Timestamp do último pull bem-sucedido do D1 — usado pelo polling periódico
  const lastPullRef    = useRef<string | null>(null)

  // Clientes ativos: base + criados pela tela, sem ocultos e sem arquivados (lib/clientRoster).
  // O CADASTRO: todo mundo que não foi desativado, inclusive quem já saiu da carteira.
  // Só para as telas que escolhem o mês (Clientes, Calendário, Cronograma) e para achar
  // contato de cliente. As demais usam `allClients`.
  const cadastro = useMemo(() => buildRoster(CLIENTS, extraClients, foraDoPainel, reativados), [extraClients, foraDoPainel, reativados])
  // A CARTEIRA ATIVA: a referência dos filtros e listas de cliente do painel inteiro.
  const carteira = useCarteira()
  const mesAtual = chaveDoMes(new Date().getFullYear(), new Date().getMonth())
  const allClients = useMemo(() => clientesNaCarteira(cadastro, carteira, mesAtual), [cadastro, carteira, mesAtual])

  // ── Desfazer/Refazer universal (Ctrl+Z / Ctrl+Shift+Z) ─
  // Snapshot de todo estado editável pelo usuário. Cada ação (arrastar card, editar,
  // apagar, criar, mudar cor/roteiro/telefone…) já reescreve uma dessas referências,
  // então o histórico se preenche sozinho — sem instrumentar cada mutação.
  const { undo, redo, markExternal } = useUndoHistory([
    { key: 'sm_states',            value: states,           set: setStates as (v: never) => void },
    { key: 'sm_custom',            value: customItems,      set: setCustomItems as (v: never) => void, serialize: (v: ContentItem[]) => v.map(serializeItem) },
    { key: 'sm_deleted',           value: deletedIds,       set: setDeletedIds as (v: never) => void },
    { key: 'sm_edits',             value: editedItems,      set: setEditedItems as (v: never) => void },
    { key: 'sm_roteiros',          value: roteiros,         set: setRoteiros as (v: never) => void },
    { key: 'sm_client_folders',    value: clientFolders,    set: setClientFolders as (v: never) => void },
    { key: 'sm_extra_clients',     value: extraClients,     set: setExtraClients as (v: never) => void },
    { key: 'sm_hidden_clients',    value: hiddenClients,    set: setHiddenClients as (v: never) => void },
    { key: 'sm_client_colors',     value: storedClientColors, set: setClientColorsState as (v: never) => void },
    { key: 'sm_client_hashtags',   value: clientHashtags,   set: setClientHashtagsState as (v: never) => void },
    { key: 'sm_caption_templates', value: captionTemplates, set: setCaptionTemplatesState as (v: never) => void },
    { key: 'sm_client_phones',     value: clientPhones,     set: setClientPhones as (v: never) => void },
    { key: 'sm_client_groups',     value: clientGroups,     set: setClientGroups as (v: never) => void },
    { key: 'sm_publish_folders',   value: publishFolders,   set: setPublishFolders as (v: never) => void },
  ], {
    onUndo: () => { haptic('medium'); setSnack({ msg: '↩ Ação desfeita', severity: 'info' }) },
    onRedo: () => { haptic('medium'); setSnack({ msg: '↪ Ação refeita', severity: 'info' }) },
    onNothing: () => { haptic('light'); setSnack({ msg: 'Nada para desfazer', severity: 'info' }) },
  })

  // ── Aplicar dados remotos do D1 ───────────────────────
  const applyRemoteSync = useCallback((data: { key: string; value: string; rev?: number }[]) => {
    markExternal()  // dados do servidor não contam como passo de "desfazer"
    data.forEach(({ key, value, rev }) => {
      try {
        const parsed = JSON.parse(value)
        // A versão do servidor vira a base da próxima gravação: é ela que
        // permite reconciliar em vez de sobrescrever quem gravou no meio.
        if (rev !== undefined) noteServerRev(key, rev, parsed)
        switch (key) {
          case MEDIA_LINKS_KEY:
            localStorage.setItem(MEDIA_LINKS_KEY, value)
            reloadMediaLinks()
            break
          case DRIVE_INBOX_KEY:
            localStorage.setItem(DRIVE_INBOX_KEY, value)
            break
          case READY_AUTOMATION_KEY:
            localStorage.setItem(READY_AUTOMATION_KEY, value)
            reloadReadyStates()
            break
          case 'sm_states': {
            // O que veio do servidor passa a ser a base da próxima diferença —
            // sem isto, a primeira gravação depois de um F5 mandaria o bloco
            // inteiro e sobrescreveria quem alterou algo nesse meio-tempo.
            noteSyncedValue('sm_states', parsed)
            // Card movido à mão não volta: o status local vence o remoto até o
            // servidor confirmar. Só decisão do cliente (5/6) passa por cima.
            const { states: reconciliado, confirmed } = reconcileRemoteStates(
              parsed as Record<string, ItemState>, getManualStamps(), Date.now(), statesRef.current as Record<string, ItemState>,
            )
            if (debugSyncOn()) {
              const local = statesRef.current
              const difs: Record<string, string> = {}
              for (const [id, r] of Object.entries(parsed as Record<string, ItemState>)) {
                const l = local[Number(id)]
                if (l && l.status !== r.status) difs[id] = `local ${l.status} · servidor ${r.status} → fica ${(reconciliado as Record<string, ItemState>)[id]?.status}`
              }
              if (Object.keys(difs).length) debugSync('REMOTE/SYNC', { rev, difs })
            }
            if (confirmed.length) clearManualStamps(confirmed)
            setStates(() => {
              localStorage.setItem('sm_states', JSON.stringify(reconciliado))
              return reconciliado as Record<number, ItemState>
            })
            break
          }
          case 'sm_custom':
            setCustomItems(() => { localStorage.setItem('sm_custom', value); return (parsed as Record<string, unknown>[]).map(deserializeItem) })
            break
          case 'sm_deleted':
            setDeletedIds(() => { localStorage.setItem('sm_deleted', value); return parsed as number[] })
            break
          case 'sm_edits':
            setEditedItems(() => { localStorage.setItem('sm_edits', value); return parsed })
            break
          case 'sm_roteiros': {
            // Merge: preserva links e notas locais que o D1 pode não ter ainda
            const remote = parsed as Record<string, import('./types').Roteiro[]>
            setRoteiros(local => {
              const merged: Record<string, import('./types').Roteiro[]> = { ...remote }
              Object.keys(local).forEach(client => {
                if (!merged[client]) { merged[client] = local[client]; return }
                // Para cada roteiro local, preserva driveLink/notes se o remoto não tiver
                merged[client] = merged[client].map(r => {
                  const localR = local[client]?.find(lr => lr.id === r.id)
                  if (!localR) return r
                  return {
                    ...r,
                    driveLink: r.driveLink || localR.driveLink,
                    docsLink: r.docsLink || localR.docsLink,
                    notes: r.notes || localR.notes,
                  }
                })
                // Adiciona roteiros que existem local mas não no remoto (ainda não sincronizados)
                local[client].forEach(lr => {
                  if (!merged[client].find(r => r.id === lr.id)) merged[client].push(lr)
                })
              })
              localStorage.setItem('sm_roteiros', JSON.stringify(merged))
              return merged
            })
            break
          }
          case 'sm_client_folders':
            setClientFolders(() => { localStorage.setItem('sm_client_folders', value); return parsed })
            break
          case 'sm_extra_clients': {
            const incoming = parsed as import('./types').Client[]
            setExtraClients(prev => {
              const existingNames = new Set(prev.map(c => c.name))
              const merged = [...prev, ...incoming.filter(c => !existingNames.has(c.name))]
              localStorage.setItem('sm_extra_clients', JSON.stringify(merged))
              return merged
            })
            break
          }
          case 'sm_hidden_clients': {
            const incoming = parsed as string[]
            setHiddenClients(prev => {
              const merged = Array.from(new Set([...prev, ...incoming]))
              localStorage.setItem('sm_hidden_clients', JSON.stringify(merged))
              return merged
            })
            break
          }
          case 'sm_client_colors':
            setClientColorsState(() => { localStorage.setItem('sm_client_colors', value); return parsed })
            break
          case 'sm_client_hashtags':
            setClientHashtagsState(() => { localStorage.setItem('sm_client_hashtags', value); return parsed })
            break
          case 'sm_caption_templates':
            setCaptionTemplatesState(() => { localStorage.setItem('sm_caption_templates', value); return parsed })
            break
          case 'sm_upload_notifications':
            localStorage.setItem('sm_upload_notifications', value)
            break
          case 'sm_upload_tasks':
            localStorage.setItem('sm_upload_tasks', value)
            break
          case 'sm_publish_folders':
            setPublishFolders(() => { localStorage.setItem('sm_publish_folders', value); return parsed })
            break
          case 'sm_client_phones':
            setClientPhones(() => { localStorage.setItem('sm_client_phones', value); return parsed })
            break
          case 'sm_client_groups':
            setClientGroups(() => { localStorage.setItem('sm_client_groups', value); return parsed })
            break
          case 'sm_handoffs':
            setHandoffs(() => { localStorage.setItem('sm_handoffs', value); return parsed as HandoffNotif[] })
            break
          // A Central do PESQ vive em duas chaves próprias. O poll já descarta
          // chave com gravação local pendente, então aplicar direto é o certo:
          // comparar tamanho, como o bloco abaixo faz, perderia a confirmação
          // de uma publicação (que ENCURTA a lista de lembretes pendentes).
          case EQUIPE_KEY:
            localStorage.setItem(key, value)
            setPesqSyncVersion(v => v + 1)
            window.dispatchEvent(new Event(EVENTO_EQUIPE))
            break
          case PAINEIS_KEY:
          case ATRIBUICOES_KEY:
            localStorage.setItem(key, value)
            setPesqSyncVersion(v => v + 1)
            window.dispatchEvent(new Event(EVENTO_ATRIBUICOES))
            break
          case PESQ_PUBS_KEY:
          case PESQ_CONFIG_KEY:
            localStorage.setItem(key, value)
            setPesqSyncVersion(v => v + 1)
            break
          /* Sem este ramo a chave chegava do servidor e era DESCARTADA: ela
             está em SYNC_KEYS, então subia daqui, mas o `default` abaixo só
             grava as chaves dinâmicas. O registro feito no celular nunca
             aparecia no desktop — e a produção do mês ficava menor num
             aparelho que no outro, sem explicação. */
          case MANUAIS_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new CustomEvent('ds:producaoManual'))
            break
          // Ajustes lançados à mão — mesmo tratamento do MANUAIS_KEY: ramo próprio
          // senão o registro de um aparelho não chega no outro.
          case AJUSTE_MANUAL_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new CustomEvent('ds:producaoAjuste'))
            break
          // Padrão Editorial por cliente: mesmo motivo — ramo próprio, senão o
          // padrão definido num aparelho não chega no outro.
          case PADRAO_KEY:
          case PREF_MES_KEY:
          case CARTEIRA_KEY:
          case CAPACIDADE_KEY:
          case ORDEM_KEY:
          case ETIQUETAS_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new Event(EVENTO_PADRAO))
            break
          // Esteira de roteiros do mês (aba 37): sem este ramo, o card movido num
          // aparelho nunca chegaria ao outro.
          // Clientes desativados: une com o local pela ação mais nova (desativar/ativar
          // feito aqui e ainda não enviado não pode ser desfeito pelo servidor).
          // Contratos (só sócio): o contrato gerado num aparelho aparece no outro.
          case AGENCIA_KEY:
          case CONTRATOS_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new Event(EVENTO_CONTRATOS))
            break
          case LICOES_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new Event(EVENTO_LICOES))
            break
          case DESATIVADOS_KEY: {
            const remoto = (parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}) as DesativadosStore
            const unido = mesclarDesativados(carregarDesativados(), remoto)
            localStorage.setItem(key, JSON.stringify(unido))
            setDesativados(unido)
            break
          }
          case ESTEIRA_ROTEIROS_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new Event(EVENTO_ESTEIRA_ROTEIROS))
            break
          // Vídeos que a pessoa tirou da própria lista — mesmo motivo: ramo próprio
          // para a exclusão feita num aparelho chegar no outro.
          case EXCLUIR_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new CustomEvent('ds:producaoExcluir'))
            break
          /* Fechamento do mês dos designers. Ramo próprio pelo mesmo motivo do
             MANUAIS_KEY: sem ele, um fechamento feito num aparelho subia e nunca
             aparecia no outro — e a base de pagamento ficaria diferente entre os
             sócios. O evento faz a FechamentoTab reler sem esperar F5. */
          case FECHAMENTO_KEY:
            localStorage.setItem(key, value)
            window.dispatchEvent(new CustomEvent('ds:designerFechamento'))
            break
          case 'sm_onboardings':
          case 'sm_customer_health':
          case 'sm_health_history': {
            // Merge simples: só restaura se local não tiver dado (ou D1 tiver mais registros)
            const existingOb = localStorage.getItem(key)
            if (!existingOb || value.length > existingOb.length) {
              localStorage.setItem(key, value)
              setOnboardingSyncVersion(v => v + 1)
            }
            break
          }
          default:
            // Financeiro por mês, leads, tráfego, prospecting, workspace — keys dinâmicas
            // Nunca sobrescreve se o dado local for mais recente (comparando tamanho como proxy)
            if (
              key.startsWith('sm_financeiro2_') ||
              key.startsWith('sm_trafego_') ||
              key.startsWith('sm_leads') ||
              key.startsWith('sm_prospect') ||
              key === 'sm_workspace'
            ) {
              const existing = localStorage.getItem(key)
              // Só restaura se local não tiver dado (ou D1 tiver mais registros)
              if (!existing || JSON.stringify(parsed).length > existing.length) {
                localStorage.setItem(key, value)
                // Sinaliza ao FinanceiroTab para re-ler dados
                if (key.startsWith('sm_financeiro2_')) {
                  setFinanceiroSyncVersion(v => v + 1)
                }
              }
            }
            break
        }
      } catch {}
    })
  }, [markExternal])

  // ── Sync de refs ──────────────────────────────────────
  useEffect(() => { statesRef.current = states }, [states])

  // ── Relógio ───────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])

  // ── Atalhos de teclado ────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setSearchQuery('')
        setCmdOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // ── beforeunload — garante que dados chegam ao D1 antes do F5/Ctrl+Shift+R ──
  useEffect(() => {
    window.addEventListener('beforeunload', flushQueueBeforeUnload)
    return () => window.removeEventListener('beforeunload', flushQueueBeforeUnload)
  }, [])

  // ── Polling: puxa alterações de outros usuários a cada 20s ────────────────
  useEffect(() => {
    const poll = async () => {
      if (!lastPullRef.current) return   // aguarda sync inicial completar
      if (document.hidden) return        // skip quando aba não está em foco
      try {
        const since = encodeURIComponent(lastPullRef.current)
        const res = await fetch(`/api/sync?since=${since}`)
        // Sessão caiu (ou nunca existiu, no caso de aba antiga): melhor pedir
        // login do que continuar puxando nada e a pessoa achar que está em dia.
        if (res.status === 401) { handleSessionExpired(); return }
        if (!res.ok) return
        const payload = await res.json() as { ok: boolean; data?: { key: string; value: string }[]; ts?: string }
        if (!payload.ok || !payload.ts) return
        if (payload.data?.length) {
          // Não sobrescreve chave com write local RECENTE (em voo). Pendência presa
          // há >2min (offline/401/quota) deixa de bloquear — senão o aparelho
          // congela e para de ver as mudanças dos outros. Ver getFreshPendingKeys.
          const pending = getFreshPendingKeys(STALE_SYNC_MS)
          const toApply = payload.data.filter(d => !pending.has(d.key))
          if (toApply.length) applyRemoteSync(toApply)
          // Chave pulada por gravação pendente: NÃO avança o `since`, senão a
          // mudança dela nunca mais desce até um F5 — foi assim que um navegador
          // ficou com as gavetas velhas e zerou a produção dos designers.
          if (toApply.length < payload.data.length) return
        }
        lastPullRef.current = payload.ts
      } catch { /* offline ou servidor indisponível */ }
    }
    // Delta por ?since= (só as chaves mudadas desde o último poll, já indexado).
    // 30s em vez de 20s: com o índice cada leitura é barata, mas menos frequência
    // ainda ajuda a segurar a quota do D1 com 7 abas abertas o dia todo.
    const id = setInterval(poll, 30_000)
    return () => clearInterval(id)
  }, [applyRemoteSync])

  // Esteira de Roteiros: na virada do mês, todo cliente mensal ativo já aparece em
  // "A fazer" (lib/esteiraRoteiros). Só depois de baixar o que está no servidor —
  // senão um navegador com cópia velha recriaria card que alguém já arquivou — e de
  // novo a cada 30 min, para quem deixa o painel aberto na virada.
  const [dadosDoServidor, setDadosDoServidor] = useState(false)
  useEffect(() => {
    if (!dadosDoServidor) return
    const preencher = () => {
      const ids = cadastro.map(c => c.name)
      const carteira = carregarCarteira()
      const agora = Date.now()
      const atual = carregarEsteira()
      // O mês atual e os 2 seguintes já com todos os mensais ativos (a copy adianta);
      // cliente removido: os cards dele vão para Arquivados (e voltam se ele voltar).
      const novo = arquivarDeRemovidos(preencherMeses(atual, ids, carteira, new Date(agora), 3, agora), ids, carteira, agora)
      if (novo !== atual) salvarEsteira(novo)
    }
    preencher()
    const t = setInterval(preencher, 30 * 60_000)
    // Removeu ou trouxe de volta um cliente (aqui ou em outro aparelho): na hora.
    window.addEventListener(EVENTO_PADRAO, preencher)
    return () => { clearInterval(t); window.removeEventListener(EVENTO_PADRAO, preencher) }
  }, [dadosDoServidor, cadastro])

  // ── Carga completa do D1 — restaura dados se cache estiver vazio ──────────
  // Roda na montagem E de novo quando alguém entra. Em computador novo a
  // montagem acontece na tela de login, sem sessão: o /api/sync responde 401.
  // Antes isso era ignorado e o painel marcava a carga como feita — depois do
  // login só desciam as MUDANÇAS, e o computador novo ficava vazio (2026-11-09).
  const cargaCompletaRef = useRef(false)
  const filaInicialRef = useRef(false)
  // Logo após o login a sessão pode ainda estar chegando (o login sem senha não
  // espera o cookie): tenta de novo antes de concluir que a sessão caiu.
  const [tentativaCarga, setTentativaCarga] = useState(0)
  useEffect(() => {
    if (cargaCompletaRef.current) return
    // Entrou num computador sem nada guardado: mostra que está baixando.
    if (currentUser && !localStorage.getItem('sm_custom')) setRestoringData(true)
    // Flush qualquer fila pendente do reload anterior (F5 no meio de um sync)
    if (!filaInicialRef.current) { filaInicialRef.current = true; forceSync().catch(() => {}) }
    let semSessao = false
    fetch('/api/sync')
      .then(r => {
        if (r.status === 401) { semSessao = true; return { ok: false, data: [] } }
        return r.json()
      })
      .then((res: { ok: boolean; data: { key: string; value: string }[] }) => {
        if (!res.ok) return
        cargaCompletaRef.current = true
        if (res.data?.length) {
          // D1 tem dados — restaura tudo (importante quando cache foi limpo)
          applyRemoteSync(res.data)
          setDadosDoServidor(true)
          if (restoringData) {
            setSnack({ msg: '✅ Dados restaurados do servidor com sucesso!', severity: 'success' })
          }
        } else {
          // D1 vazio — sobe localStorage para o servidor (primeiro uso ou D1 reset)
          SYNC_KEYS.forEach(k => {
            const v = localStorage.getItem(k)
            if (v) syncToCloud(k, JSON.parse(v))
          })
          // Sobe chaves dinâmicas (financeiro por mês, leads, etc.)
          const DYNAMIC_PREFIXES = ['sm_financeiro2_', 'sm_trafego_', 'sm_leads', 'sm_prospect', 'sm_workspace', 'sm_client_phones']
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i)
            if (k && DYNAMIC_PREFIXES.some(p => k.startsWith(p))) {
              const v = localStorage.getItem(k)
              if (v) syncToCloud(k, JSON.parse(v))
            }
          }
        }
      })
      .catch(() => {
        if (restoringData) {
          setSnack({ msg: '⚠ Sem conexão — trabalhando offline', severity: 'warning' })
        }
      })
      .finally(() => {
        if (semSessao) {
          // Sem sessão a carga NÃO está feita: o efeito roda de novo no login.
          // O aviso de "restaurando" sai para a tela de entrada aparecer.
          setRestoringData(false)
          // Já havia alguém na tela (sessão caiu): pede para entrar de novo.
          if (currentUser) {
            if (tentativaCarga < 3) setTimeout(() => setTentativaCarga(t => t + 1), 2500)
            else { sessionStorage.removeItem('sm_tab_user'); setCurrentUser(''); setShowSplash(true); setTentativaCarga(0) }
          }
          return
        }
        initialSyncRef.current = true
        lastPullRef.current = new Date().toISOString()
        setRestoringData(false)
        // Garante que todas as pastas Publicar estão registradas no D1 drive_folders
        try {
          const folders = JSON.parse(localStorage.getItem('sm_publish_folders') ?? '{}') as Record<string, string>
          Object.entries(folders).forEach(([clientName, url]) => {
            if (url) fetch('/api/drive-folders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ client_name: clientName, folder_url: url }),
            }).catch(() => {})
          })
        } catch {}
      })
  }, [applyRemoteSync, currentUser, tentativaCarga]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Poll D1 a cada 8s — detecta reprovações do cliente em tempo real ──
  useEffect(() => {
    const poll = () => {
      // Busca SÓ o sm_states. Antes era /api/sync sem filtro — lia a app_data
      // INTEIRA (todas as chaves sm_*) a cada 8s por aba, a maior fonte do
      // estouro da quota de leitura do D1. Este poll existe só para pegar
      // aprovação/reprovação do cliente rápido; o delta (?since=) cuida do resto.
      fetch('/api/sync?key=sm_states')
        .then(r => r.json())
        .then((res: { ok: boolean; value: string | null }) => {
          if (!res.ok || !res.value) return

          // Nunca sobrescreve chave com gravação local ainda na fila. Sem isto,
          // arrastar um card e este poll trazer o sm_states VELHO do servidor —
          // o patch do novo status ainda não subiu — revertia o card para a
          // coluna de origem. É o poll mais frequente, então era ele que o
          // usuário via desfazer o arraste.
          // Só pula se a gravação local for RECENTE (em voo). Presa há >2min não
          // bloqueia mais — é o que destrava quem parou de receber sm_states.
          const pending = getFreshPendingKeys(STALE_SYNC_MS)
          if (pending.has('sm_states')) return

          let newStates: Record<string, ItemState>
          try { newStates = JSON.parse(res.value) as Record<string, ItemState> } catch { return }

          // Detecta aprovações/reprovações do cliente após sync inicial.
          if (initialSyncRef.current) {
            const rejected: { id: number; title: string }[] = []
            const newNotifs: Notification[] = []

            Object.entries(newStates).forEach(([idStr, s]) => {
              const prev = statesRef.current[Number(idStr)]
              if (!prev || prev.status === s.status) return
              // Reprovado pelo cliente (status 6)
              if (s.status === 6 && prev.status !== 6) {
                rejected.push({ id: Number(idStr), title: s.title || `Item ${idStr}` })
                newNotifs.push({
                  id: `rejection-${idStr}-${Date.now()}`,
                  title: 'Conteúdo reprovado',
                  message: `${s.title || `Item ${idStr}`} — ${s.rejectionText || 'sem comentário'}`,
                  type: 'rejection', itemId: Number(idStr), read: false, createdAt: Date.now(),
                })
                // Auto WhatsApp alert
                const rejTitle = s.title || `Item ${idStr}`
                const rejText = s.rejectionText ? ` — "${s.rejectionText}"` : ''
                const rejMsg = `🔄 *Cliente reprovou um conteúdo*\n\n"${rejTitle}"${rejText}\n\n👉 Revise e reenvie para aprovação.`
                setWaAlert({ msg: rejMsg, waUrl: `https://wa.me/?text=${encodeURIComponent(rejMsg)}`, label: '📱 Notificar equipe via WhatsApp', color: DS.red })
              }
              // Aprovado pelo cliente (status 5)
              if (s.status === 5 && prev.status !== 5) {
                newNotifs.push({
                  id: `approval-${idStr}-${Date.now()}`,
                  title: '✅ Conteúdo aprovado pelo cliente',
                  message: s.title || `Item ${idStr}`,
                  type: 'approval', itemId: Number(idStr), read: false, createdAt: Date.now(),
                })
                // Auto WhatsApp alert
                const appTitle = s.title || `Item ${idStr}`
                const appMsg = `✅ *Cliente aprovou!*\n\n"${appTitle}"\n\n🚀 Pode avançar para publicação!`
                setWaAlert({ msg: appMsg, waUrl: `https://wa.me/?text=${encodeURIComponent(appMsg)}`, label: '📱 Compartilhar aprovação', color: DS.green })
              }
            })

            if (rejected.length) {
              setClientNotifs(prev => [...prev, ...rejected.filter(n => !prev.some(p => p.id === n.id))])
            }
            if (newNotifs.length) {
              setNotifications(prev => [...newNotifs, ...prev].slice(0, 100))
            }
          }

          // Aplica só o sm_states (o pending já foi filtrado acima). As demais
          // chaves entram pelo delta de ~30s — não precisa reaplicar tudo aqui.
          applyRemoteSync([{ key: 'sm_states', value: res.value }])
        })
        .catch(() => {})
    }
    const id = setInterval(poll, 12_000)
    return () => clearInterval(id)
  }, [applyRemoteSync])

  // ── Pedir permissão de notificação (mostra prompt discreto) ──
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      const timer = setTimeout(() => setShowNotifPrompt(true), 3000)
      return () => clearTimeout(timer)
    }
  }, [])

  // ── Computed ─────────────────────────────────────────

  const deletedSet = useMemo(() => new Set(deletedIds), [deletedIds])

  const allItems = useMemo((): ContentItem[] => {
    // Posts de cliente oculto/arquivado saem de TODAS as telas — antes só o
    // Calendário filtrava. Nada é apagado: reativar o cliente traz tudo de volta.
    const inactive = inactiveClientKeys(foraDoPainel, reativados)
    // Editor e Designer só enxergam os cards atribuídos a eles (lib/access). O
    // servidor já não manda o estado dos cards alheios; este filtro tira também
    // os cards SEMEADOS, que vêm no código do app. Gaveta e atribuição chegam
    // pelo sync (o pesqSyncVersion sobe junto) — daí ele nas dependências.
    const isolado = isIsolado(currentUser)
    const atribP = isolado ? carregarAtribuicoes() : {}
    const paineisP = isolado ? carregarPaineis() : undefined
    return [...DATA, ...DATA_JULHO, ...customItems]
      .filter(i => !deletedSet.has(i.i) && !inactive.has(clientKey(i.c)))
      .filter(i => !isolado || podeVerCard(currentUser, i.i, states[i.i], atribP, paineisP))
      .map(i => {
        const edit = editedItems[i.i]
        const it = !edit ? i : {
          ...i,
          ...(edit.tp ? { tp: edit.tp } : {}),
          ...(edit.n ? { n: edit.n } : {}),
          dt: edit.dt ? new Date(edit.dt) : i.dt,
        }
        return comDataDaFinalidade(it, states[i.i])
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- pesqSyncVersion: sinal de gaveta/atribuição nova
  }, [customItems, deletedSet, editedItems, foraDoPainel, reativados, currentUser, states, pesqSyncVersion])

  /** Só o que vai ser publicado — "Apenas entrega" não entra em tela nem conta de postagem (lib/finalidade). */
  const itensPostagem = useMemo(() => soPostagem(allItems, states), [allItems, states])

  /**
   * Os itens para CONTAR produção (2026-09-29). Iguais ao `allItems` — mesma
   * exclusão e mesmo isolamento por cargo —, mas SEM tirar cliente arquivado:
   * arquivar é "não aparece mais nas telas de trabalho", não "o que foi feito
   * para ele deixou de existir". Sem isto, arquivar a Suh Maya apagava vídeos
   * de setembro da produção de quem os fez.
   */
  const itensProducao = useMemo((): ContentItem[] => {
    const isolado = isIsolado(currentUser)
    const atribP = isolado ? carregarAtribuicoes() : {}
    const paineisP = isolado ? carregarPaineis() : undefined
    return [...DATA, ...DATA_JULHO, ...customItems]
      .filter(i => !deletedSet.has(i.i))
      .filter(i => !isolado || podeVerCard(currentUser, i.i, states[i.i], atribP, paineisP))
      .map(i => {
        const edit = editedItems[i.i]
        return comDataDaFinalidade(!edit ? i : { ...i, ...(edit.tp ? { tp: edit.tp } : {}), ...(edit.n ? { n: edit.n } : {}), dt: edit.dt ? new Date(edit.dt) : i.dt }, states[i.i])
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- pesqSyncVersion: sinal de gaveta/atribuição nova
  }, [customItems, deletedSet, editedItems, currentUser, states, pesqSyncVersion])

  // Mantém ref atualizada para evitar stale closure em callbacks
  useEffect(() => { allItemsRef.current = allItems }, [allItems])

  // Converte os links antigos de `states[].link` em vínculos explícitos. Roda uma
  // vez e não apaga nada: o link do card continua onde estava.
  const migratedLinksRef = useRef(false)
  useEffect(() => {
    if (migratedLinksRef.current) return
    if (!allItems.length || !Object.keys(states).length) return
    migratedLinksRef.current = true
    migrateLegacyMediaLinks(allItems, states)
  }, [allItems, states])

  // Itens em status 4 há mais de 2 dias sem aprovação e sem lembrete nas últimas 24h
  const pendingReminders = useMemo(() => {
    if (!currentUser) return []
    const nowMs = Date.now()
    const THRESHOLD_MS = 2  * 24 * 60 * 60 * 1000
    const COOLDOWN_MS  = 24 * 60 * 60 * 1000
    return allItems
      .filter(item => {
        const s = states[item.i]
        if (!s || s.status !== 4) return false
        if (!s.sentToClientAt || nowMs - s.sentToClientAt < THRESHOLD_MS) return false
        if (s.lastReminderAt && nowMs - s.lastReminderAt < COOLDOWN_MS) return false
        return true
      })
      .map(item => {
        const s = states[item.i]!
        return {
          itemId:     item.i,
          clientName: item.c,
          title:      s.title || item.n,
          daysSince:  Math.floor((nowMs - s.sentToClientAt!) / (1000 * 60 * 60 * 24)),
        }
      })
      .sort((a, b) => b.daysSince - a.daysSince)
  }, [currentUser, states, allItems])

  // ── Notificação diária personalizada (dispara às 7h ou ao abrir o app após 7h) ──
  useEffect(() => {
    if (notifPermission !== 'granted') return
    const h = now.getHours()
    if (h < 7) return
    const today = new Date(now); today.setHours(0, 0, 0, 0)
    const lastKey = `sm_notif_last_${currentUser || 'all'}`
    if (localStorage.getItem(lastKey) === today.toDateString()) return
    localStorage.setItem(lastKey, today.toDateString())
    const todayEnd = new Date(today.getTime() + 86_400_000)
    // Este é o push das 7h. Sem o filtro de "alguém tocou", a equipe recebia
    // "⚠ 452 atrasados" no celular toda manhã, todo dia, sem nunca poder
    // resolver — o jeito mais rápido de ensinar alguém a desligar a notificação.
    const lateItems = realLateItems(allItems, states, today)
    const todayPend = allItems.filter(i => i.dt >= today && i.dt < todayEnd && isOpenStatus(states[i.i]?.status ?? i.s))
    const hrGt = h < 12 ? 'Bom dia' : 'Boa tarde'
    let title = 'DS HUB ☀'
    let body  = ''
    const late = lateItems.length
    if (cargoDe(currentUser) === 'editor') {
      const reels = allItems.filter(i => i.tp === 'Reel' && [0,1].includes(states[i.i]?.status ?? i.s)).length
      title = `${hrGt}, ${(NAME_MAP[currentUser ?? '']?.fullName ?? '').split(' ')[0] || 'editor'}! 🎬`
      body = [reels > 0 ? `${reels} reel${reels !== 1 ? 's' : ''} na fila` : '', late > 0 ? `⚠ ${late} atrasado${late !== 1 ? 's' : ''}` : '', todayPend.length > 0 ? `${todayPend.length} publicação${todayPend.length !== 1 ? 'ões' : ''} hoje` : ''].filter(Boolean).join(' · ') || 'Tudo em dia! ✅'
    } else if (currentUser === 'jhones') {
      const queue = allItems.filter(i => i.tp !== 'Feed' && [0,1].includes(states[i.i]?.status ?? i.s)).length
      title = `${hrGt}, Jhones! 🎨`
      body = [queue > 0 ? `${queue} arte${queue !== 1 ? 's' : ''} na fila` : '', late > 0 ? `⚠ ${late} atrasada${late !== 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') || 'Fila vazia! ✅'
    } else if (currentUser === 'arthur') {
      const ready = allItems.filter(i => (states[i.i]?.status ?? i.s) === 5).length
      title = `${hrGt}, Arthur! 📱`
      body = [ready > 0 ? `${ready} pronta${ready !== 1 ? 's' : ''} pra publicar` : '', late > 0 ? `⚠ ${late} atrasada${late !== 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') || 'Tudo em dia! ✅'
    } else if (currentUser === 'kerges') {
      const noCaption = allItems.filter(i => [0,1].includes(states[i.i]?.status ?? i.s) && !states[i.i]?.caption).length
      title = `${hrGt}, Kerges! ✍`
      body = noCaption > 0 ? `${noCaption} conteúdo${noCaption !== 1 ? 's' : ''} sem legenda` : 'Legendas em dia! ✅'
    } else if (currentUser === 'arthur' || currentUser === 'robson') {
      const nome = currentUser === 'arthur' ? 'Arthur' : 'Robson'
      title = `${hrGt}, ${nome}! 📈`
      body = todayPend.length > 0 ? `${todayPend.length} conteúdo${todayPend.length !== 1 ? 's' : ''} para hoje` : 'Nada pendente hoje ✅'
    } else if (currentUser === 'pradox' || currentUser === 'testa') {
      const nome = currentUser === 'pradox' ? 'Pradox' : 'Testa'
      const pubPct = allItems.length > 0 ? Math.round(allItems.filter(i => (states[i.i]?.status ?? i.s) === 7).length / allItems.length * 100) : 0
      title = `${hrGt}, ${nome}! 👑`
      body = [`${pubPct}% do mês publicado`, late > 0 ? `⚠ ${late} atrasado${late !== 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')
    } else {
      title = `DS HUB ☀ — ${today.toLocaleDateString('pt-BR', { weekday: 'long' })}`
      body = [todayPend.length > 0 ? `${todayPend.length} item${todayPend.length !== 1 ? 's' : ''} hoje` : '', late > 0 ? `⚠ ${late} atrasado${late !== 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') || 'Bom dia!'
    }
    const notif = new Notification(title, { body, icon: '/logo.png', tag: 'ds-hub-daily', data: { tab: 0 } })
    notif.onclick = () => { window.focus() }
    navigator.serviceWorker?.ready.then(reg =>
      reg.active?.postMessage({ type: 'DAILY_SUMMARY', total: todayPend.length, overdue: late, hoje: todayPend.length, user: currentUser })
    )
  }, [now, notifPermission, allItems, states, currentUser])

  // ── Lembrete de relatório mensal (último dia do mês, 9h) ──
  useEffect(() => {
    const h = now.getHours()
    const m = now.getMinutes()
    if (h !== 9 || m > 4) return
    const today = new Date(now)
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
    if (today.getDate() !== lastDayOfMonth) return
    const reportKey = `sm_report_notif_${today.getFullYear()}_${today.getMonth()}`
    if (localStorage.getItem(reportKey)) return
    localStorage.setItem(reportKey, '1')
    if (notifPermission === 'granted') {
      new Notification('📊 Relatório Mensal', {
        body: 'Hoje é o último dia do mês! Hora de gerar e enviar o relatório para os clientes.',
        icon: '/logo.png',
      })
    }
    setReportOpen(true)
  }, [now, notifPermission])

  // ── Deep-link: SW envia NAVIGATE_TAB ao clicar em notificação ──
  useEffect(() => {
    if (!navigator.serviceWorker) return
    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'NAVIGATE_TAB' && typeof e.data.tab === 'number') setTab(e.data.tab)
    }
    navigator.serviceWorker.addEventListener('message', handler)
    return () => navigator.serviceWorker.removeEventListener('message', handler)
  }, [])

  // ── Deep-link via URL param (?tab=N) ──
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tabParam = params.get('tab')
    if (tabParam !== null) {
      const n = parseInt(tabParam, 10)
      if (!isNaN(n)) setTab(n)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  // ── Ouve evento de atribuição para disparar notificação ──
  useEffect(() => {
    const handler = () => setAssignmentTrigger(v => v + 1)
    window.addEventListener('ds:assignment', handler)
    return () => window.removeEventListener('ds:assignment', handler)
  }, [])

  // ── Atalhos de teclado globais ────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      const editing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(v => !v); return }
      // Desfazer/Refazer global — mas dentro de um campo de texto deixa o undo nativo agir.
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && !editing) {
        e.preventDefault()
        if (e.shiftKey) redo(); else undo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y') && !editing) {
        e.preventDefault(); redo(); return
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      // Com um modal/overlay ABERTO, atalhos de letra/dígito não disparam — senão
      // empilha modal em cima de modal. Escape continua passando para fechar.
      // Atenção: Drawers com keepMounted ficam no DOM fechados (visibility:hidden),
      // então checar só a presença de .MuiModal-root bloquearia tudo para sempre.
      if (e.key !== 'Escape') {
        const overlayAberto = [...document.querySelectorAll('.MuiModal-root')]
          .some(m => getComputedStyle(m).visibility !== 'hidden')
        if (overlayAberto) return
      }
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key) - 1
        // não pula para abas ocultas (ex.: Kanban, Timeline) nem restritas pelo cargo
        if (!blockedTabsRef.current.has(idx)) setTab(idx)
        return
      }
      if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey) {
        setSearchOpen(v => !v)
        return
      }
      if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); return }
      if (e.key === 'p' || e.key === 'P') { setPresentationOpen(v => !v); return }
      if (e.key === 'r' || e.key === 'R') { setReportOpen(v => !v); return }
      if (e.key === '?') { setHelpOpen(v => !v); return }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo])

  // ── Push subscription: após login, registra dispositivo no servidor ────
  // Substitua pelo valor gerado em: node scripts/generate-vapid-keys.mjs
  const VAPID_PUBLIC_KEY: string = 'BLWs8GUuSezZdOFy2xaAx9Gt6_vTRPIpiJVFiOoSqCE6joJSt6_X1syZVX2SPQHukEe0J045DYR9kIbnSnQiJUA'

  useEffect(() => {
    if (!currentUser || !('serviceWorker' in navigator) || !('PushManager' in window)) return
    if (VAPID_PUBLIC_KEY === 'COLE_AQUI_SUA_CHAVE_PUBLICA_VAPID') return

    const subscribe = async () => {
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()
      if (permission !== 'granted') return

      const reg      = await navigator.serviceWorker.ready
      const existing = await reg.pushManager.getSubscription()
      const raw      = existing ?? await reg.pushManager.subscribe({
        userVisibleOnly:      true,
        applicationServerKey: Uint8Array.from(
          atob(VAPID_PUBLIC_KEY.replace(/-/g, '+').replace(/_/g, '/')),
          c => c.charCodeAt(0)
        ),
      })
      const json = raw.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
      await fetch('/api/push-subscribe', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ userId: currentUser, endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth }),
      })
    }

    subscribe().catch(() => {})
  }, [currentUser])

  // ── Push notifications: pede permissão + responde ao SW ───────────────
  useEffect(() => {
    if (!('Notification' in window) || !navigator.serviceWorker) return
    // Pede permissão após 3s (não bloquear o carregamento)
    const t = setTimeout(() => {
      if (Notification.permission === 'default') Notification.requestPermission()
    }, 3000)
    // Responde ao SW quando ele pede o resumo do dia ou follow-ups de leads
    const handleMsg = (e: MessageEvent) => {
      if (e.data?.type === 'REQUEST_DAILY_SUMMARY') {
        const today = new Date(); today.setHours(0, 0, 0, 0)
        const todayItems = allItems.filter(item => {
          const d = new Date(item.dt); d.setHours(0, 0, 0, 0)
          return d.getTime() === today.getTime()
        })
        const overdueItems = allItems.filter(item => {
          const d = new Date(item.dt); d.setHours(0, 0, 0, 0)
          const st = states[item.i]?.status ?? item.s
          return d < today && st !== 3 && st !== 7
        })
        navigator.serviceWorker.controller?.postMessage({
          type: 'DAILY_SUMMARY',
          hoje: todayItems.length,
          overdue: overdueItems.length,
          total: todayItems.length + overdueItems.length,
        })
        return
      }
      if (e.data?.type === 'REQUEST_LEAD_SUMMARY') {
        try {
          const leads: { name: string; followUpAt?: number; stage?: string }[] =
            JSON.parse(localStorage.getItem('sm_leads') || '[]')
          const now = Date.now()
          const overdueLeads = leads
            .filter(l => l.followUpAt && l.followUpAt < now && l.stage !== 'fechado' && l.stage !== 'perdido')
            .map(l => ({ name: l.name, followUpAt: l.followUpAt }))
          navigator.serviceWorker.controller?.postMessage({ type: 'LEAD_SUMMARY', overdueLeads })
        } catch {}
      }
    }
    navigator.serviceWorker.addEventListener('message', handleMsg)
    return () => {
      clearTimeout(t)
      navigator.serviceWorker.removeEventListener('message', handleMsg)
    }
  }, [allItems, states])

  // ── Poll de notificações em tempo real (aprovação/reprovação do cliente) ──
  useEffect(() => {
    if (!currentUser) return
    const poll = async () => {
      try {
        const res = await fetch(`/api/notifications?since=${lastNotifTs.current}`)
        if (!res.ok) return
        const data = await res.json() as { ok: boolean; notifications: Array<{ id: string; type: 'approved' | 'rejected' | 'new_video' | 'review_ok' | 'review_fix' | 'briefing' | 'studio_done'; clientName: string; itemId: number; itemTitle: string; ts: number }> }
        if (!data.ok || !data.notifications.length) return
        const maxTs = Math.max(...data.notifications.map(n => n.ts))
        lastNotifTs.current = maxTs + 1
        for (const n of data.notifications) {
          if (n.type === 'new_video') {
            setSnack({ msg: `📥 Novo vídeo detectado — ${n.clientName}: ${n.itemTitle}`, severity: 'info' })
          } else if (n.type === 'briefing') {
            setSnack({ msg: `📋 ${n.clientName} preencheu o briefing! Abra a Central de Briefings.`, severity: 'success' })
          } else if (n.type === 'studio_done') {
            setSnack({ msg: `🎬 Vídeo finalizado no Studio — ${n.clientName}: "${n.itemTitle}"`, severity: 'success' })
          } else if (n.type === 'review_ok' || n.type === 'review_fix') {
            // Decisão da revisão interna: só move quem ainda está na coluna Revisão
            const approved = n.type === 'review_ok'
            if (n.itemId > 0) {
              setStates(prev => {
                const cur = prev[n.itemId]
                if (!cur || cur.status !== 2) return prev
                markExternal()  // decisão do servidor, não conta como "desfazer"
                // Mesmo destino do servidor (review.ts): ajuste vai para Ajuste (6).
                return { ...prev, [n.itemId]: { ...cur, status: approved ? 3 : 6 } }
              })
            }
            setSnack({
              msg: `👁 Revisão interna — ${approved ? 'APROVADO' : 'AJUSTE PEDIDO'} por ${n.clientName}: "${n.itemTitle}"`,
              severity: approved ? 'success' : 'warning',
            })
          } else {
            const isApproved = n.type === 'approved'
            // Atualiza status local imediatamente (5 = aprovado, 6 = reprovado)
            if (n.itemId > 0) {
              setStates(prev => {
                const cur = prev[n.itemId]
                if (!cur) return prev
                // Só atualiza se ainda estiver em status 4 (enviado)
                if (cur.status !== 4) return prev
                markExternal()  // decisão do cliente, não conta como "desfazer"
                return { ...prev, [n.itemId]: { ...cur, status: isApproved ? 5 : 6, ...(isApproved ? { approvedByClientAt: n.ts } : {}) } }
              })
            }
            setSnack({ msg: `${isApproved ? '✅' : '🔄'} ${n.clientName} ${isApproved ? 'APROVADO' : 'REPROVADO'}: "${n.itemTitle}"`, severity: isApproved ? 'success' : 'warning' })
          }
          if (data.notifications.length > 1) await new Promise(r => setTimeout(r, 4000))
        }
      } catch { /* silencioso */ }
    }
    poll() // verifica imediatamente ao logar
    const id = setInterval(poll, 60_000)
    return () => clearInterval(id)
  }, [currentUser]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Mutações de estado de item ────────────────────────

  const updateItem = useCallback((id: number, patch: Partial<ItemState>) => {
    // Edição do campo de link do card: mantém o registro de vínculos em dia (é
    // ele, e não a string, que autoriza a prévia). Fora do setState porque
    // o updater pode rodar duas vezes em StrictMode.
    if (patch.link !== undefined) {
      const it = allItemsRef.current.find(i => i.i === id)
      if (it) syncManualLink(id, it.c, patch.link)
    }
    setStates(prev => {
      const existing = prev[id] ?? { status: 0, title: '', link: '', caption: '', notes: '' }
      let finalPatch = patch

      // ── Impedimento recém-escrito → avisa quem destrava ───────────────────
      // Só na TRANSIÇÃO vazio→texto: editar de novo ou resolver (texto vazio) não
      // re-notifica. Um handoff por destinatário (o sininho filtra por `to`), com
      // som + popover, e sincroniza pela mesma chave sm_handoffs.
      const impNow = patch.impedimento?.trim()
      if (patch.impedimento !== undefined && impNow && !existing.impedimento?.trim()) {
        const from = currentUserRef.current
        if (from) {
          const recipients = impedimentoRecipients(from)
          if (recipients.length) {
            const it2    = allItemsRef.current.find(i => i.i === id)
            const title2 = (patch.title ?? existing.title) || it2?.n || `Item ${id}`
            const status2 = patch.status ?? existing.status
            const notes: HandoffNotif[] = recipients.map(to => ({
              id: crypto.randomUUID(), to, by: from,
              itemId: id, itemTitle: title2, clientName: it2?.c ?? '',
              newStatus: status2, ts: Date.now(), readBy: [],
              kind: 'impediment', note: impNow,
            }))
            setTimeout(() => {
              setHandoffs(prev2 => {
                const next = [...notes, ...prev2].slice(0, 120)
                localStorage.setItem('sm_handoffs', JSON.stringify(next))
                syncToCloud('sm_handoffs', next)
                return next
              })
              // Web Push: pinga os celulares da equipe mesmo com o app FECHADO — o
              // handoff acima só toca para quem tem o painel aberto. Fire-and-forget:
              // falhar aqui só perde o push, o sininho já registrou. O tag por item
              // (no servidor) faz o push novo substituir o anterior, sem empilhar.
              fetch('/api/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ clientName: it2?.c ?? '', itemId: id, itemTitle: title2, note: impNow }),
                keepalive: true,
              }).catch(() => {})
            }, 0)
          }
        }
      }

      // Auto-registra mudança de status no histórico
      if (patch.status !== undefined && patch.status !== existing.status) {
        // Carimba o movimento: a partir daqui o card NÃO volta sozinho na
        // sincronização, até o servidor confirmar este status (ou o cliente
        // decidir 5/6). É a regra "movi, ficou movido".
        markManualMove(id, patch.status)
        debugSync('STATUS', { cardId: id, de: existing.status, para: patch.status })
        const entry: HistoryEntry = { action: `→ ${STATUS_HISTORY_LABEL[patch.status]}`, ts: Date.now() }
        // statusAt = a VERSÃO deste status: o servidor recusa status mais velho que
        // ela (aba/aparelho com cópia velha não devolve mais o card), e a tela
        // não aceita do servidor um status mais velho que o dela.
        finalPatch = { ...patch, statusAt: Date.now(), history: [...(existing.history ?? []), entry] }
        // Voltou para produção (ajuste interno) ou o cliente pediu ajuste: o
        // ciclo recomeça. Sem limpar estas marcas, arrastar de novo para "Pronto"
        // depois da nova exportação cairia na guarda de idempotência e a esteira
        // não rodaria — o card ficaria parado sem explicação.
        if (patch.status === 1 || patch.status === 6) {
          finalPatch = { ...finalPatch, reviewAutomationCompletedAt: undefined, whatsappOpenedAt: undefined }
          clearReadyState(id)
        }

        // ── Handoff notification ──────────────────────────────
        const from      = currentUserRef.current
        const newStatus = patch.status
        const resp      = (patch.responsible ?? existing.responsible) as string | undefined
        const editor    = (patch.assignedEditor ?? existing.assignedEditor) as string | undefined
        let   notifyTo: string | undefined
        if (newStatus === 2 && resp    && resp    !== from) notifyTo = resp
        if (newStatus === 1 && editor  && editor  !== from) notifyTo = editor
        if (newStatus === 6 && resp    && resp    !== from) notifyTo = resp

        if (notifyTo && from) {
          const item   = allItemsRef.current.find(i => i.i === id)
          const title  = existing.title || item?.n || `Item ${id}`
          const client = item?.c ?? ''
          const notif: HandoffNotif = {
            id: crypto.randomUUID(), to: notifyTo, by: from,
            itemId: id, itemTitle: title, clientName: client,
            newStatus, ts: Date.now(), readBy: [],
          }
          setTimeout(() => {
            setHandoffs(prev => {
              const next = [notif, ...prev].slice(0, 120)
              localStorage.setItem('sm_handoffs', JSON.stringify(next))
              syncToCloud('sm_handoffs', next)
              return next
            })
          }, 0)
        }
      }
      // Link de publicação adicionado
      else if (patch.link !== undefined && patch.link && !existing.link) {
        const histEntries: HistoryEntry[] = [{ action: 'Criativo vinculado', ts: Date.now() }]
        // Até 2026-09-30 havia aqui "Cliente ok + link colado → Publicado": vinha
        // do tempo em que o link do card era o do post JÁ publicado. Hoje o link é
        // o CRIATIVO, e a regra pulava o Agendamento — o card virava Publicado sem
        // sair em rede nenhuma. Publicar agora é só pelo agendamento ou pelo
        // "Publiquei manualmente".
        finalPatch = { ...patch, history: [...(existing.history ?? []), ...histEntries] }
        // Pelas refs, não pelo valor capturado: este callback tem deps `[]` e
        // guardaria o `currentUser` da PRIMEIRA renderização — que numa aba nova
        // é string vazia (`sessionStorage` ainda sem usuário). O `if` nunca
        // passava e o vínculo de criativo não entrava no log de atividade.
        const user     = currentUserRef.current
        const itForLog = allItemsRef.current.find(i => i.i === id)
        if (itForLog && user) {
          logActivity({
            user, action: 'vinculou_criativo',
            itemId: id, itemTitle: existing.title || itForLog.n, clientName: itForLog.c,
            ts: Date.now(),
          })
        }
      }
      // Material bruto adicionado → Pendente vira Em edição automaticamente
      else if (patch.footageLink !== undefined && patch.footageLink.length > 10 && !existing.footageLink && existing.status === 0) {
        const entry: HistoryEntry = { action: '→ Em edição (material adicionado)', ts: Date.now() }
        finalPatch = { ...patch, status: 1, history: [...(existing.history ?? []), entry] }
      }

      const next = { ...prev, [id]: { ...existing, ...finalPatch } }
      localStorage.setItem('sm_states', JSON.stringify(next))
      fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...next[id] }),
      }).catch(() => {})
      syncToCloud('sm_states', next)
      return next
    })
  }, [])

  /**
   * Acrescenta uma linha ao histórico do card.
   *
   * Existe separado do `updateItem` porque a esteira da coluna Pronto registra
   * cinco ou seis passos em sequência dentro do mesmo tick: montando o array a
   * partir do `states` lido de fora do setState, cada passo partia da mesma base
   * e só o último sobrevivia. Aqui o append acontece dentro do updater.
   */
  const appendHistory = useCallback((id: number, action: string) => {
    setStates(prev => {
      const cur = prev[id] ?? { status: 0 as Status, title: '', link: '', caption: '', notes: '' }
      const entry: HistoryEntry = { action, ts: Date.now(), user: currentUserRef.current || undefined }
      const next = { ...prev, [id]: { ...cur, history: [...(cur.history ?? []), entry] } }
      localStorage.setItem('sm_states', JSON.stringify(next))
      syncToCloud('sm_states', next)
      return next
    })
  }, [])

  /**
   * Troca o profissional de cards (lista de produção, 2026-09-29). A gaveta do
   * membro na área do card (Reel → Vídeo, resto → Design) recebe o card; quem não
   * tem gaveta (sócio) fica pelo `assignedEditor`. Grava pelo caminho de sempre
   * (localStorage + sync) e avisa as telas de produção para relerem.
   */
  const reatribuir = useCallback((ids: number[], membro: string) => {
    if (ids.length === 0) return
    const store = carregarPaineis()
    const porArea: Record<PainelArea, number[]> = { vid: [], des: [] }
    for (const id of ids) {
      const it = allItemsRef.current.find(i => i.i === id)
      porArea[it?.tp === 'Reel' ? 'vid' : 'des'].push(id)
    }
    let atrib = carregarAtribuicoes()
    atrib = atribuirAoMembro(atrib, store, porArea.vid, membro, 'vid')
    atrib = atribuirAoMembro(atrib, store, porArea.des, membro, 'des')
    salvarAtribuicoes(atrib)
    for (const id of ids) updateItem(id, { assignedEditor: membro })
    window.dispatchEvent(new Event(EVENTO_ATRIBUICOES))
  }, [updateItem])

  // Toda pessoa que produz tem gaveta (2026-10-26): editor no Vídeo, designer no
  // Design. Quem entra na equipe aparece em "Quem vai editar/criar", na atribuição
  // e na contagem sem ninguém criar gaveta à mão. Roda no aparelho de um sócio,
  // depois de baixar o que está no servidor; o id é fixo por pessoa (não duplica).
  useEffect(() => {
    const gestor = isSocio(currentUser) || cargoDe(currentUser) === 'social'
    if (!gestor || !dadosDoServidor) return
    // Estreia do cadastro de Encarregados: nasce das gavetas e do time de hoje,
    // adotando as gavetas pelo id (nenhum card muda de dono).
    if (!carregarEquipe()) {
      salvarEquipe(montarDoQueExiste(
        { paineis: paineisGravados(), semeado: {} }, carregarAtribuicoes(), Date.now()))
    }
    // O carregarPaineis já mostra as gavetas como o cadastro manda; aqui elas são
    // GRAVADAS — é o `sm_paineis` que o servidor lê para saber de quem é o card.
    const store = carregarPaineis()
    const gravados = new Map(paineisGravados().map(p => [p.id, JSON.stringify(p)]))
    if (store.paineis.every(p => gravados.get(p.id) === JSON.stringify(p))) return
    salvarPaineis(store)
    setPesqSyncVersion(v => v + 1)
    window.dispatchEvent(new Event(EVENTO_ATRIBUICOES))
  }, [currentUser, dadosDoServidor, equipeVersao])

  // (2026-11-09) Saiu a migração "todo Reel sem dono vai para o Kaique" de
  // 2026-09-29. Ela já rodou; a marca de "feito" ficava no NAVEGADOR, então todo
  // computador novo de sócio a rodava de novo e jogava os Reels sem dono para o
  // Kaique — que hoje nem acessa o painel.

  /** Card esperando dia/hora para entrar em "Programado" (9). */
  const [programarId, setProgramarId] = useState<number | null>(null)

  const aplicarStatus = useCallback((id: number, status: Status, extra: Partial<ItemState> = {}, opts: { semEngajamento?: boolean } = {}) => {
    const prevStatus = states[id]?.status ?? 0
    if (status !== prevStatus) markArrived(id)
    updateItem(id, { status, ...extra })
    const item = allItems.find(i => i.i === id)
    if (item) {
      emitVideoStatusChanged({
        itemId:     id,
        clientName: item.c,
        fromStatus: prevStatus,
        toStatus:   status,
        userId:     currentUser || undefined,
        title:      states[id]?.title || item.n,
      })
      if (currentUser) {
        logActivity({
          user: currentUser,
          action: status === 4 ? 'enviou_cliente' : status === 2 || status === 3 ? 'aprovou_interno' : 'moveu_status',
          itemId: id,
          itemTitle: states[id]?.title || item.n,
          clientName: item.c,
          detail: `${STATUS_CONFIG[prevStatus as Status]?.label ?? prevStatus} → ${STATUS_CONFIG[status]?.label ?? status}`,
          ts: Date.now(),
        })
      }
    }
    if (status === 7 && !opts.semEngajamento) setEngagementItemId(id)
  }, [updateItem, states, allItems, currentUser])

  /**
   * TODA mudança de status passa por aqui (arrastar, menu, botão, automação).
   * Esteira única (2026-09-28): quem produz não aprova nem pula etapa — a regra
   * mora em lib/fluxo e o servidor aplica a mesma. "Programado" pede dia e hora.
   */
  /**
   * Programar = o que o Social revisou no "Revisar e programar": o card vira
   * Programado no dia e hora escolhidos, a descrição revisada vai para o card,
   * e o servidor publica sozinho nas redes marcadas. Rede sem conexão (ou com
   * criativo que a Meta recusaria) fica de fora e o aviso diz o porquê — nunca
   * "vai publicar" sem ir.
   */
  const programar = useCallback(async (id: number, c: ConfirmacaoPost) => {
    const extra: Partial<ItemState> = { programadoPara: c.quando, horaPostagem: horaDe(c.quando) }
    if (c.legenda !== (states[id]?.caption ?? '')) extra.caption = c.legenda
    if (c.anexos?.length) { extra.anexos = c.anexos; extra.link = c.anexos[0].url }
    aplicarStatus(id, 9, extra)
    const r = await agendarNoInstagram(id, c.quando, c)
    const quando = textoDoMomento(c.quando)
    const verNoCalendario = { label: 'Ver no calendário', onClick: () => setTab(32) }
    if (!r.ok) {
      setSnack({ msg: `Programado para ${quando} — mas não deu para agendar a publicação: ${r.error ?? 'erro'}`, severity: 'warning' })
      return
    }
    const sai = (['instagram', 'facebook'] as const)
      .map(rede => ({ rede, res: r[rede] }))
      .filter(x => x.res)
    const auto = sai.filter(x => x.res!.automatico).map(x => `${descreverTipo(x.res!.tipo, x.res!.pecas)} em ${x.res!.destino || x.rede}`)
    const fora = sai.filter(x => !x.res!.automatico).map(x => `${x.rede === 'instagram' ? 'Instagram' : 'Facebook'}: ${x.res!.motivo}`)
    if (auto.length === 0) {
      setSnack({ msg: `Programado para ${quando} — publicação manual.${fora.length ? ` ${fora.join(' · ')}` : ''}`, severity: fora.length ? 'warning' : 'info', action: verNoCalendario })
    } else {
      setSnack({ msg: `Programado para ${quando} — o painel publica sozinho: ${auto.join(' e ')}.${fora.length ? ` Fora: ${fora.join(' · ')}` : ''}`, severity: fora.length ? 'warning' : 'success', action: verNoCalendario })
    }
  }, [aplicarStatus, states])

  /** Mudar só o horário de um card já programado: o agendamento anda junto, com as mesmas redes e descrição. */
  const remarcar = useCallback(async (id: number, ts: number) => {
    updateItem(id, { programadoPara: ts, horaPostagem: horaDe(ts) })
    const r = await remarcarNoInstagram(id, ts)
    if (!r.ok) setSnack({ msg: `Horário mudou para ${textoDoMomento(ts)}, mas o agendamento da publicação não acompanhou: ${r.error ?? 'erro'}`, severity: 'warning' })
    else if (r.movidos) setSnack({ msg: `Publicação remarcada para ${textoDoMomento(ts)}.`, severity: 'success' })
  }, [updateItem])

  const setStatus = useCallback((id: number, status: Status) => {
    const de = states[id]?.status ?? allItems.find(i => i.i === id)?.s ?? 0
    if (!podeMover(currentUser, de, status)) {
      setSnack({ msg: motivoDoBloqueio(currentUser, de, status), severity: 'warning' })
      return
    }
    // "Apenas entrega" não é publicado: programar ou publicar é concluir a entrega.
    if (ehApenasEntrega(states[id]) && (status === 9 || status === 7)) {
      aplicarStatus(id, 7, {}, { semEngajamento: true })
      setSnack({ msg: 'Entrega concluída — este conteúdo é só para entregar, sem publicação.', severity: 'success' })
      return
    }
    // Programar sempre passa pela revisão: conteúdo, descrição, redes, perfil, colab, dia e hora.
    if (status === 9 && de !== 9) { setProgramarId(id); return }
    // Saiu de Programado (voltou, ou foi marcado Publicado à mão): o agendamento
    // cai junto, senão o post sairia de um card que não está mais lá.
    if (de === 9 && status !== 9) cancelarNoInstagram(id)
    aplicarStatus(id, status)
  }, [states, allItems, currentUser, aplicarStatus])

  // Diagnóstico de sincronização (só com localStorage.ds_debug_sync = '1'): o
  // teste de persistência move cards e edita campos pelo mesmo caminho da tela.
  useEffect(() => {
    if (!debugSyncOn()) return
    const w = window as Window & { __ds?: Record<string, unknown> }
    w.__ds = { ...(w.__ds ?? {}), setStatus, updateItem, status: (id: number) => statesRef.current[id]?.status }
  }, [setStatus, updateItem])

  /** Mudar a hora do card. Se já está programado, o horário marcado e o agendamento andam juntos. */
  const mudarHoraPostagem = useCallback((id: number, hora: string) => {
    const st = states[id]
    const patch = patchDaHora(st, hora)
    if (st?.status === 9 && patch.programadoPara) { remarcar(id, patch.programadoPara); return }
    updateItem(id, patch)
  }, [states, updateItem, remarcar])

  // ── Migração de fluxo: "Pronto" (8) → Revisão interna (2) ──────────────
  // A coluna Pronto saiu (2026-07-27) e o gatilho da esteira virou "card em
  // Produção + arquivo detectado". Todo card que estava em Pronto sobe para
  // Revisão interna preservando tudo (data, responsável, comentários, arquivo,
  // histórico), com um registro no próprio histórico. Roda para QUALQUER 8 que
  // apareça — inclusive um que chegue pelo sync de um aparelho ainda não
  // migrado — e é idempotente: depois da conversão não sobra 8 nenhum, e o
  // carimbo de histórico só é adicionado uma vez por card.
  useEffect(() => {
    const MIGRATION_ACTION = 'Migrado de Pronto para Revisão interna pela atualização do fluxo'
    const hasEight = Object.values(states).some(s => s.status === 8)
    if (!hasEight) return
    setStates(prev => {
      let changed = false
      const next = { ...prev }
      for (const [idStr, cur] of Object.entries(prev)) {
        if (cur.status !== 8) continue
        const already = (cur.history ?? []).some(h => h.action === MIGRATION_ACTION)
        next[Number(idStr)] = {
          ...cur,
          status: 2,
          history: already
            ? cur.history
            : [...(cur.history ?? []), { action: MIGRATION_ACTION, ts: Date.now(), user: currentUserRef.current || undefined }],
        }
        changed = true
      }
      if (!changed) return prev
      localStorage.setItem('sm_states', JSON.stringify(next))
      syncToCloud('sm_states', next)
      return next
    })
  }, [states])

  // ── Aviso no celular quando o cliente aprova ou reprova ────────────────
  // (Até 2026-09-30 este efeito também AGENDAVA no Instagram na aprovação do
  // cliente, às 9h ou dali a 10 min — sem o Social aprovar. Saiu: publicar é
  // decisão do Social, no "Aprovar e programar".)
  useEffect(() => {
    const cur = states
    const prev = prevStatesRef.current

    Object.entries(cur).forEach(([idStr, s]) => {
      const id = Number(idStr)
      const p = prev[id]
      if (!p || p.status === s.status) return

      // ── Push notification quando cliente aprova ou reprova ─────────────
      const item = allItems.find(i => i.i === id)
      if (item && 'Notification' in window && Notification.permission === 'granted') {
        if (s.status === 5) {
          new Notification(`✅ Cliente aprovou — ${item.c}`, {
            body: s.title || item.n,
            icon: '/logotipo.png',
            tag: `approved-${id}`,
          })
        } else if (s.status === 6) {
          new Notification(`🔄 Cliente reprovou — ${item.c}`, {
            body: `${s.title || item.n}${s.rejectionText ? `\n"${s.rejectionText}"` : ''}`,
            icon: '/logotipo.png',
            tag: `rejected-${id}`,
          })
        }
      }

    })

    prevStatesRef.current = cur
  }, [states, allItems])

  // A publicação no Instagram NÃO roda aqui: publicar pela aba de cada pessoa
  // saía em duplicidade com a equipe logada. Quem publica é o servidor (cron →
  // /api/instagram 'run'); o painel só agenda e cancela (lib/instagram).

  // ── ENVIO AO CLIENTE — a rotina ÚNICA (2026-10-02) ───────────────────────
  // Botão do card, arrastar para "Enviado", envio em lote e o diálogo de lote
  // chegam todos aqui. Ela: confere quem envia, pega o link do material (fonte
  // única: linkDoMaterial), recusa conteúdo sem link (nada de mensagem quebrada
  // nem nome de arquivo no lugar), monta a mensagem padrão, move para Enviado (4),
  // copia e abre o WhatsApp/grupo do cliente. Sem portal: a aprovação volta pelo
  // Social, que marca "Cliente ok".
  const envioRecenteRef = useRef(new Map<number, number>())
  const enviarAoCliente = useCallback(async (clientName: string, itemIds: number[], isTraffic?: boolean) => {
    const quem = currentUserRef.current
    if (!isSocio(quem) && cargoDe(quem) !== 'social') {
      setSnack({ msg: 'Só o Social envia ao cliente.', severity: 'warning' })
      return
    }
    // Um clique = uma execução: o mesmo card não dispara de novo em 5s.
    const agora = Date.now()
    const ids = itemIds.filter(id => agora - (envioRecenteRef.current.get(id) ?? 0) > 5000)
    if (!ids.length) return

    const comLink = ids.filter(id => linkDoMaterial(states[id]))
    const semLink = ids.length - comLink.length
    if (!comLink.length) {
      setSnack({ msg: ids.length === 1 ? 'Falta o link do material — cole o link do vídeo/arte final no card antes de enviar.' : 'Nenhum dos cards tem link do material — cole o link antes de enviar.', severity: 'warning' })
      return
    }
    comLink.forEach(id => envioRecenteRef.current.set(id, agora))

    comLink.forEach(id => updateItem(id, { status: 4, sentToClientAt: agora, rejectionText: undefined, approvedByClientAt: undefined }))

    const titulo = (id: number) => states[id]?.title || allItems.find(i => i.i === id)?.n || `Item ${id}`
    const trafego = isTraffic ?? (comLink.length === 1 ? states[comLink[0]]?.isTraffic : undefined)
    const message = mensagemDeAprovacao(clientName, comLink.map(id => ({ titulo: titulo(id), link: linkDoMaterial(states[id]) })), trafego)
    const copiada = await copiarTexto(message)

    const rawContact = clientPhones[clientName] || cadastro.find(c => c.name === clientName)?.whatsapp
    const phone = rawContact && !isGroupLink(rawContact) ? rawContact : undefined
    const group = clientGroups[clientName] || (rawContact && isGroupLink(rawContact) ? rawContact : undefined)
    const aviso = semLink ? ` ${semLink} sem link do material ficaram de fora.` : ''

    if (phone) {
      window.open(buildWhatsAppUrl(phone, message), '_blank', 'noopener,noreferrer')
      setSnack({ msg: `Mensagem copiada e WhatsApp aberto para ${clientName}.${aviso}`, severity: semLink ? 'warning' : 'success' })
      if (group) setTimeout(() => setGroupSendDialog({ groupUrl: group, message, clientName }), 1500)
    } else if (group) {
      setGroupSendDialog({ groupUrl: group, message, clientName })
      if (semLink) setSnack({ msg: aviso.trim(), severity: 'warning' })
    } else {
      setSnack({
        msg: (copiada ? 'Mensagem copiada — cole no WhatsApp do cliente.' : 'Não deu para copiar a mensagem. Use "Copiar mensagem p/ cliente" no card.') + aviso,
        severity: copiada && !semLink ? 'success' : 'warning',
      })
    }
  }, [states, allItems, clientPhones, clientGroups, cadastro, updateItem])

  const sendToClientNow = useCallback((itemId: number, clientName: string, isTraffic?: boolean) =>
    enviarAoCliente(clientName, [itemId], isTraffic), [enviarAoCliente])


  // ── Revisão interna: card arrastado pra Revisão vai pro grupo da agência ────
  const handleSendToReview = useCallback(async (itemId: number, clientName: string) => {
    // Mandar o link do criativo ao grupo de revisão é do Social (e dos sócios) —
    // editor/designer entregam no card, não avisam o grupo.
    const quem = currentUserRef.current
    if (!isSocio(quem) && cargoDe(quem) !== 'social') {
      setSnack({ msg: 'Só o Social envia o link para a revisão.', severity: 'warning' })
      return
    }
    const itemState    = states[itemId]
    const contentTitle = itemState?.title || allItems.find(i => i.i === itemId)?.n || `Item ${itemId}`

    // O grupo de revisão é sempre o interno (cliente "Digital Scale"), não o do cliente do card.
    // O cadastro é manual: o nome pode variar no caixa/acento e o link pode vir sem protocolo,
    // então varremos todos os campos de contato do cliente de revisão, inclusive os ocultos.
    const reviewNames = new Set(
      [...CLIENTS, ...extraClients].map(c => c.name).filter(isReviewClientName)
    )
    Object.keys(clientGroups).filter(isReviewClientName).forEach(n => reviewNames.add(n))
    Object.keys(clientPhones).filter(isReviewClientName).forEach(n => reviewNames.add(n))

    const group = findReviewGroupLink([...reviewNames].flatMap(n => [
      clientGroups[n],
      clientPhones[n],
      [...CLIENTS, ...extraClients].find(c => c.name === n)?.whatsapp,
    ]))

    if (!group) {
      const msg = reviewNames.size === 0
        ? `⚠ Nenhum cliente "${REVIEW_CLIENT}" encontrado. Crie-o na aba Clientes com o link do grupo.`
        : `⚠ O cliente "${[...reviewNames][0]}" existe, mas sem link de grupo válido (https://chat.whatsapp.com/...). Confira o campo 💬 GRUPO WHATSAPP na aba Clientes.`
      setSnack({ msg, severity: 'warning' })
      return
    }

    let token: string | undefined
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', itemId }),
      })
      const data = await res.json() as { ok: boolean; token?: string }
      if (data.ok && data.token) token = data.token
    } catch { /* offline — cai no aviso abaixo */ }

    if (!token) {
      setSnack({ msg: '⚠ Sem conexão para gerar o link de revisão. Tente de novo.', severity: 'warning' })
      return
    }

    const message = generateReviewMessage(clientName, contentTitle, generateReviewUrl(token, itemId), getDisplayName(currentUserRef.current))
    setGroupSendDialog({ groupUrl: group, message, clientName: `${REVIEW_CLIENT} · Revisão` })
  }, [states, allItems, clientPhones, clientGroups, extraClients])

  /**
   * Notificação da revisão sem dialog — usada pela esteira da coluna "Pronto".
   *
   * Recebe a aba que o board reservou no gesto do arraste: navegadores só deixam
   * abrir aba nova dentro do clique/drop do usuário, e a automação leva alguns
   * segundos (listar Drive + validar o vídeo). Reservar antes e navegar depois é
   * o que evita o bloqueio de popup.
   *
   * Devolve `true` só quando a conversa realmente abriu.
   */
  const handleReviewNotify = useCallback(async (
    itemId: number, clientName: string, reservedTab?: Window | null,
  ): Promise<boolean> => {
    const closeTab = () => { try { reservedTab?.close() } catch { /* aba já fechada */ } }

    const quem = currentUserRef.current
    if (!isSocio(quem) && cargoDe(quem) !== 'social') {
      closeTab()
      setSnack({ msg: 'Só o Social envia o link para a revisão.', severity: 'warning' })
      return false
    }

    const contentTitle = states[itemId]?.title || allItems.find(i => i.i === itemId)?.n || `Item ${itemId}`

    const reviewNames = new Set(
      [...CLIENTS, ...extraClients].map(c => c.name).filter(isReviewClientName)
    )
    Object.keys(clientGroups).filter(isReviewClientName).forEach(n => reviewNames.add(n))
    Object.keys(clientPhones).filter(isReviewClientName).forEach(n => reviewNames.add(n))

    const group = findReviewGroupLink([...reviewNames].flatMap(n => [
      clientGroups[n],
      clientPhones[n],
      [...CLIENTS, ...extraClients].find(c => c.name === n)?.whatsapp,
    ]))
    // Telefone individual do contato de revisão (nunca o do cliente final: a
    // página de revisão tem os botões internos de aprovar/pedir ajuste).
    const phone = [...reviewNames]
      .map(n => clientPhones[n])
      .find(v => v && !isGroupLink(v))

    if (!group && !phone) {
      closeTab()
      setSnack({
        msg: `⚠ Configure o WhatsApp de "${REVIEW_CLIENT}" na aba Clientes para a revisão abrir sozinha.`,
        severity: 'warning',
      })
      return false
    }

    let token: string | undefined
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', itemId }),
      })
      const data = await res.json() as { ok: boolean; token?: string }
      if (data.ok && data.token) token = data.token
    } catch (e) {
      console.error('[revisao] falha ao gerar token', e)
    }

    if (!token) {
      closeTab()
      setSnack({ msg: '⚠ Sem conexão para gerar o link de revisão. O card está em Revisão — reenvie pelo card.', severity: 'warning' })
      return false
    }

    const reviewUrl = generateReviewUrl(token, itemId)
    const message = group
      ? generateReviewMessage(clientName, contentTitle, reviewUrl, getDisplayName(currentUserRef.current))
      : `Olá! O vídeo "${contentTitle}" está pronto para revisão:\n${reviewUrl}`

    // Grupo não aceita texto pré-preenchido no link — copiamos para colar.
    if (group) { try { await navigator.clipboard.writeText(message) } catch { /* sem permissão */ } }

    const target = group ?? buildWhatsAppUrl(phone!, message)
    if (reservedTab && !reservedTab.closed) {
      reservedTab.location.href = target
    } else {
      // Sem aba reservada (retry, botão do modal) a abertura vem depois de um
      // await e costuma ser bloqueada. Bloqueou = ninguém foi avisado: devolve
      // false para o card não ficar marcado como notificado.
      const win = window.open(target, '_blank', 'noopener,noreferrer')
      if (!win) {
        try { await navigator.clipboard.writeText(group ? message : reviewUrl) } catch { /* sem permissão */ }
        setSnack({ msg: '⚠ O navegador bloqueou a aba do WhatsApp. O link da revisão está copiado.', severity: 'warning' })
        return false
      }
    }

    setSnack({
      msg: group ? '👁 Revisão no WhatsApp — mensagem copiada, é só colar no grupo.' : '👁 Revisão enviada no WhatsApp.',
      severity: 'success',
    })
    return true
  }, [states, allItems, clientPhones, clientGroups, extraClients])

  // ── Envio automático (sem dialog) — disparado pelo auto-link do Drive ────────
  // ── Criativo detectado no Drive ─────────────────────────────────────────────
  // O vídeo já foi vinculado ao card pelo auto-link (DriveVideoInbox grava
  // link/footageLink). Aqui só avisamos: o card FICA em produção e quem decide o
  // próximo passo é o usuário, arrastando para Revisão ou pelo atalho abaixo.
  // Antes disto o app mandava o card direto ao cliente num countdown de 5s — o
  // que pulava a revisão interna, criada depois deste fluxo.
  // Mesma coisa que arrastar o card para a coluna Revisão.
  const handleSendToReviewNow = useCallback((itemId: number, clientName: string) => {
    setAutoDetectedNotif(null)
    setStatus(itemId, 2)
    handleSendToReview(itemId, clientName)
  }, [setStatus, handleSendToReview])

  // O vídeo já foi vinculado ao card certo (por ID no nome do arquivo ou por ser
  // o único candidato — o Inbox pergunta quando não sabe). Então segue sozinho
  // para a revisão: o estrago máximo de um engano é interno e se resolve com uma
  // mensagem no grupo. O envio ao CLIENTE nunca é automático — é a porta pra rua.
  const handleAutoDetected = useCallback(async (info: {
    itemId: number; clientName: string; itemName: string; videoName: string; driveUrl: string
  }) => {
    playDetectionSound()

    // Vídeo privado quebra a prévia do ReviewViewer: quem abre pelo WhatsApp
    // dificilmente está logado na conta do Drive da agência. Aí vale parar e avisar.
    const fileId = extractDriveFileId(info.driveUrl)
    if (fileId && !(await checkDriveFilePublic(fileId))) {
      setAutoDetectedNotif({ ...info, shareWarning: true })
      return
    }
    handleSendToReviewNow(info.itemId, info.clientName)
  }, [handleSendToReviewNow])

  // ── Lembrete ao cliente (card já em status 4) ────────────
  const handleRemindClient = useCallback((itemId: number, clientName: string) => {
    const itemState = states[itemId]
    const approvalUrl = linkDoMaterial(itemState)
    if (!approvalUrl) {
      setSnack({ msg: 'Este card não tem link do material para reforçar.', severity: 'warning' })
      return
    }
    const contentTitle = itemState?.title || allItems.find(i => i.i === itemId)?.n || `Item ${itemId}`
    const rawContact = clientPhones[clientName] || cadastro.find(c => c.name === clientName)?.whatsapp
    const phone = rawContact && !isGroupLink(rawContact) ? rawContact : undefined
    const group = clientGroups[clientName] || (rawContact && isGroupLink(rawContact) ? rawContact : undefined)
    const message = `Olá, ${clientName}! 😊 Passando para reforçar o link do criativo que está aguardando sua aprovação:\n\n*${contentTitle}*\n${approvalUrl}\n\nQualquer dúvida estou por aqui! 🙏`
    if (phone) {
      window.open(buildWhatsAppUrl(phone, message), '_blank', 'noopener,noreferrer')
      setSnack({ msg: `🔔 Lembrete enviado para ${clientName}!`, severity: 'success' })
    } else if (group) {
      setGroupSendDialog({ groupUrl: group, message, clientName })
    } else {
      void copiarTexto(message)
      setSnack({ msg: 'Lembrete copiado — cole no WhatsApp do cliente.', severity: 'success' })
    }
  }, [states, allItems, clientPhones, clientGroups, cadastro])

  const handleSendReminderFor = useCallback((itemId: number, clientName: string) => {
    handleRemindClient(itemId, clientName)
    updateItem(itemId, { lastReminderAt: Date.now() })
  }, [handleRemindClient, updateItem])

  // ── Bulk send to client (WhatsApp em lote por cliente) ───
  const handleBulkSendToClient = useCallback((clientName: string, itemIds: number[]) =>
    enviarAoCliente(clientName, itemIds), [enviarAoCliente])

  const deleteItem = useCallback((id: number) => {
    const item = allItems.find(i => i.i === id)
    if (item && currentUser) {
      logActivity({
        user: currentUser,
        action: 'excluiu',
        itemId: id,
        itemTitle: states[id]?.title || item.n,
        clientName: item.c,
        ts: Date.now(),
      })
    }
    setDeletedIds(prev => {
      const next = [...prev, id]
      localStorage.setItem('sm_deleted', JSON.stringify(next))
      syncToCloud('sm_deleted', next)
      return next
    })
  }, [allItems, states, currentUser])

  const editItem = useCallback((id: number, patch: ItemEditPatch) => {
    const isCustom = customItems.some(i => i.i === id)
    if (isCustom) {
      setCustomItems(prev => {
        const idx = prev.findIndex(i => i.i === id)
        if (idx < 0) return prev
        const next = [...prev]
        next[idx] = {
          ...next[idx],
          ...(patch.tp ? { tp: patch.tp } : {}),
          ...(patch.n !== undefined ? { n: patch.n } : {}),
          ...(patch.c ? { c: patch.c } : {}),
          dt: patch.dt ?? next[idx].dt,
        }
        const serialized = next.map(serializeItem)
        localStorage.setItem('sm_custom', JSON.stringify(serialized))
        syncToCloud('sm_custom', serialized)
        return next
      })
    } else {
      setEditedItems(prev => {
        const cur = prev[id] ?? {}
        const next = {
          ...prev,
          [id]: {
            ...cur,
            ...(patch.tp ? { tp: patch.tp } : {}),
            ...(patch.n !== undefined ? { n: patch.n } : {}),
            ...(patch.dt ? { dt: patch.dt.toISOString() } : {}),
          },
        }
        localStorage.setItem('sm_edits', JSON.stringify(next))
        syncToCloud('sm_edits', next)
        return next
      })
    }
  }, [customItems])

  // ── Adicionar item avulso ─────────────────────────────
  const ultimoIdRef = useRef(0)

  const addItem = useCallback((clientName: string, title: string, type: import('./types').ContentType, date: Date, status: Status, responsible?: string, notes?: string, footageLink?: string, roteiroLink?: string, deliveryDate?: number, horaPostagem?: string, apenasEntrega?: boolean) => {
    // Id pelo relógio, mas nunca repetido: o "Distribuir mês" cria vários cards
    // no mesmo milissegundo, e dois com o mesmo id virariam um só.
    const newId = Math.max(Date.now(), ultimoIdRef.current + 1)
    ultimoIdRef.current = newId
    const newItem: ContentItem = { i: newId, c: clientName, dt: date, tp: type, n: title, s: status, custom: true }
    // Mesmo motivo do `updateItem`: deps `[]` congelam o `currentUser` da
    // primeira renderização, que numa aba nova é vazio — e "criou" sumia do log.
    const author = currentUserRef.current
    if (author) {
      logActivity({
        user: author, action: 'criou',
        itemId: newId, itemTitle: title, clientName,
        detail: `${type} · ${date.toLocaleDateString('pt-BR')}`,
        ts: Date.now(),
      })
    }
    setCustomItems(prev => {
      const next = [...prev, newItem]
      const serialized = next.map(serializeItem)
      localStorage.setItem('sm_custom', JSON.stringify(serialized))
      syncToCloud('sm_custom', serialized)
      return next
    })
    setStates(prev => {
      const next = { ...prev, [newId]: { status, title, link: '', caption: '', notes: notes ?? '', ...(responsible ? { responsible } : {}), ...(footageLink ? { footageLink } : {}), ...(roteiroLink ? { roteiroLink } : {}), ...(deliveryDate ? { deliveryDate } : {}), ...(horaPostagem ? { horaPostagem } : {}), ...(apenasEntrega ? { apenasEntrega } : {}) } }
      localStorage.setItem('sm_states', JSON.stringify(next))
      syncToCloud('sm_states', next)
      return next
    })
    // Cliente com designer fixo: a arte nasce na gaveta dele. Quem cria e escolhe
    // outra gaveta logo depois (Produção) sobrescreve — a escolha vence. Só card
    // que ainda vai ser produzido: post criado já pronto ("Criar publicação")
    // viraria entrega do designer sem ele ter feito.
    const fixo = responsible || (status !== 0 && status !== 1) ? null : designerFixo(clientName, type)
    if (fixo) {
      const antes = carregarAtribuicoes()
      salvarMudancaAtribuicoes(antes, atribuirAoMembro(antes, carregarPaineis(), [newId], fixo, 'des'))
    }
    // Devolve o id para quem criou poder agir sobre o card recém-nascido — é
    // assim que o Produções o coloca na gaveta do editor escolhido no diálogo.
    return newId
  }, [])

  // ── Hashtags por cliente ──────────────────────────────

  const setClientHashtags = useCallback((clientName: string, tags: string[]) => {
    setClientHashtagsState(prev => {
      const next = { ...prev, [clientName]: tags }
      localStorage.setItem('sm_client_hashtags', JSON.stringify(next))
      syncToCloud('sm_client_hashtags', next)
      return next
    })
  }, [])

  const setCaptionTemplates = useCallback((clientName: string, templates: string[]) => {
    setCaptionTemplatesState(prev => {
      const next = { ...prev, [clientName]: templates }
      localStorage.setItem('sm_caption_templates', JSON.stringify(next))
      syncToCloud('sm_caption_templates', next)
      return next
    })
  }, [])

  // ── Cor do cliente ────────────────────────────────────

  const setClientColor = useCallback((clientName: string, color: string) => {
    setClientColorsState(prev => {
      const next = { ...prev, [clientName]: color }
      localStorage.setItem('sm_client_colors', JSON.stringify(next))
      syncToCloud('sm_client_colors', next)
      return next
    })
  }, [])

  // ── Telefone WhatsApp do cliente ──────────────────────

  const setClientPhone = useCallback((clientName: string, phone: string) => {
    setClientPhones(prev => {
      const next = { ...prev, [clientName]: phone }
      localStorage.setItem('sm_client_phones', JSON.stringify(next))
      syncToCloud('sm_client_phones', next)
      return next
    })
  }, [])

  const setClientGroup = useCallback((clientName: string, groupUrl: string) => {
    setClientGroups(prev => {
      const next = { ...prev, [clientName]: groupUrl }
      localStorage.setItem('sm_client_groups', JSON.stringify(next))
      syncToCloud('sm_client_groups', next)
      return next
    })
  }, [])

  // ── Pasta Publicar (Drive Monitor) ───────────────────

  const setPublishFolder = useCallback((clientName: string, url: string) => {
    setPublishFolders(prev => {
      const next = url
        ? { ...prev, [clientName]: url }
        : Object.fromEntries(Object.entries(prev).filter(([k]) => k !== clientName))
      localStorage.setItem('sm_publish_folders', JSON.stringify(next))
      syncToCloud('sm_publish_folders', next)
      return next
    })
    // Register / unregister in D1 drive_folders table (best-effort)
    if (url) {
      fetch('/api/drive-folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_name: clientName, folder_url: url }),
      }).catch(() => {})
    } else {
      fetch(`/api/drive-folders?client=${encodeURIComponent(clientName)}`, { method: 'DELETE' }).catch(() => {})
    }
  }, [])

  // ── Duplicar item ─────────────────────────────────────

  const duplicateItem = useCallback((id: number) => {
    const original = allItems.find(i => i.i === id)
    if (!original) return
    const newId = Date.now()
    const newItem: ContentItem = {
      ...original,
      i: newId,
      n: `${original.n} (cópia)`,
      custom: true,
    }
    const origState = states[id]
    setCustomItems(prev => {
      const next = [...prev, newItem]
      const serialized = next.map(serializeItem)
      localStorage.setItem('sm_custom', JSON.stringify(serialized))
      syncToCloud('sm_custom', serialized)
      return next
    })
    setStates(prev => {
      const next = { ...prev, [newId]: { ...origState, title: origState?.title ? `${origState.title} (cópia)` : '' } }
      localStorage.setItem('sm_states', JSON.stringify(next))
      syncToCloud('sm_states', next)
      return next
    })
  }, [allItems, states])

  // ── Pasta Drive do cliente ────────────────────────────

  const setClientFolder = useCallback((clientName: string, url: string) => {
    setClientFolders(prev => {
      const next = { ...prev, [clientName]: url }
      localStorage.setItem('sm_client_folders', JSON.stringify(next))
      syncToCloud('sm_client_folders', next)
      return next
    })
  }, [])

  // ── Roteiros — adicionar e distribuir automaticamente ──

  const applyDistribution = useCallback((
    clientName: string,
    roteiroList: Roteiro[],
    year: number,
    month: number,
  ) => {
    const { newItems, newStates } = buildDistribution(clientName, roteiroList, customItems, year, month)

    setCustomItems(prev => {
      const filtered = prev.filter(
        i => !(i.c === clientName && i.custom && i.dt.getFullYear() === year && i.dt.getMonth() === month)
      )
      const next = [...filtered, ...newItems]
      const serialized = next.map(serializeItem)
      localStorage.setItem('sm_custom', JSON.stringify(serialized))
      syncToCloud('sm_custom', serialized)
      return next
    })

    setStates(prev => {
      const next = { ...prev, ...newStates }
      localStorage.setItem('sm_states', JSON.stringify(next))
      syncToCloud('sm_states', next)
      return next
    })
  }, [customItems])

  // Adicionar roteiro → redistribuir automaticamente
  const addRoteiroAndDistribute = useCallback((
    clientName: string,
    r: Omit<Roteiro, 'id' | 'clientName' | 'distributed'>,
    year: number,
    month: number,
  ) => {
    const newRoteiro: Roteiro = { ...r, id: crypto.randomUUID(), clientName, distributed: true, year, month }
    const existingForMonth = (roteiros[clientName] ?? []).filter(rot => rot.year === year && rot.month === month)
    const fullList = [...existingForMonth, newRoteiro]

    setRoteiros(prev => {
      const next = { ...prev, [clientName]: [...(prev[clientName] ?? []), newRoteiro] }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })

    applyDistribution(clientName, fullList, year, month)
  }, [roteiros, applyDistribution])

  // Adicionar múltiplos roteiros de uma vez → redistribuir (evita stale state em chamadas sequenciais)
  const addManyRoteirosAndDistribute = useCallback((
    clientName: string,
    list: Omit<Roteiro, 'id' | 'clientName' | 'distributed'>[],
    year: number,
    month: number,
  ) => {
    const newRoteiros: Roteiro[] = list.map(r => ({
      ...r, id: crypto.randomUUID(), clientName, distributed: true, year, month,
    }))
    // Usa apenas os roteiros do mesmo mês (não acumula meses anteriores)
    const existingForMonth = (roteiros[clientName] ?? []).filter(rot => rot.year === year && rot.month === month)
    const fullList = [...existingForMonth, ...newRoteiros]

    setRoteiros(prev => {
      const next = { ...prev, [clientName]: [...(prev[clientName] ?? []), ...newRoteiros] }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })

    applyDistribution(clientName, fullList, year, month)
  }, [roteiros, applyDistribution])

  // Remover roteiro → redistribuir apenas o mês afetado
  const removeRoteiroAndRedistribute = useCallback((clientName: string, roteiroId: string) => {
    setRoteiros(prev => {
      const allForClient = prev[clientName] ?? []
      const target = allForClient.find(r => r.id === roteiroId)
      const year  = target?.year  ?? now.getFullYear()
      const month = target?.month ?? now.getMonth()

      const newList = allForClient.filter(r => r.id !== roteiroId)
      const listForMonth = newList.filter(r => r.year === year && r.month === month)
      const next = { ...prev, [clientName]: newList }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)

      const { newItems, newStates } = buildDistribution(clientName, listForMonth, customItems, year, month)

      setCustomItems(c => {
        const filtered = c.filter(
          i => !(i.c === clientName && i.custom && i.dt.getFullYear() === year && i.dt.getMonth() === month)
        )
        const updated = [...filtered, ...newItems]
        const serialized = updated.map(serializeItem)
        localStorage.setItem('sm_custom', JSON.stringify(serialized))
        syncToCloud('sm_custom', serialized)
        return updated
      })

      setStates(s => {
        const updated = { ...s, ...newStates }
        localStorage.setItem('sm_states', JSON.stringify(updated))
        syncToCloud('sm_states', updated)
        return updated
      })

      return next
    })
  }, [roteiros, customItems, now])

  // Remover vários roteiros de uma vez (sem redistribuir — exclusão em massa)
  const deleteManyRoteiros = useCallback((ids: string[]) => {
    const idSet = new Set(ids)
    setRoteiros(prev => {
      const next: Record<string, Roteiro[]> = {}
      Object.keys(prev).forEach(client => {
        next[client] = (prev[client] ?? []).filter(r => !idSet.has(r.id))
      })
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })
  }, [])

  // Redistribuir manualmente (só o mês selecionado)
  const redistributeClient = useCallback((clientName: string, year: number, month: number) => {
    const listForMonth = (roteiros[clientName] ?? []).filter(r => r.year === year && r.month === month)
    applyDistribution(clientName, listForMonth, year, month)
    setRoteiros(prev => {
      const next = {
        ...prev,
        [clientName]: (prev[clientName] ?? []).map(r =>
          (r.year === year && r.month === month) ? { ...r, distributed: true } : r,
        ),
      }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })
  }, [roteiros, applyDistribution])

  const updateRoteiro = useCallback((clientName: string, roteiroId: string, patch: Partial<Pick<Roteiro, 'title' | 'type' | 'driveLink' | 'docsLink' | 'refLink' | 'deadline' | 'status'>>) => {
    setRoteiros(prev => {
      const next = {
        ...prev,
        [clientName]: (prev[clientName] ?? []).map(r =>
          r.id === roteiroId ? { ...r, ...patch } : r,
        ),
      }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })
  }, [])

  const importRoteiroBatch = useCallback((
    clientName: string,
    items: Array<{ title: string; type: import('./types').ContentType; docsLink: string }>,
    year: number,
    month: number,
  ) => {
    setRoteiros(prev => {
      const existing = prev[clientName] ?? []
      const existingTitles = new Set(
        existing
          .filter(r => r.year === year && r.month === month)
          .map(r => r.title.toLowerCase().trim()),
      )
      const newOnes: Roteiro[] = items
        .filter(item => !existingTitles.has(item.title.toLowerCase().trim()))
        .map(item => ({
          id: crypto.randomUUID(),
          clientName,
          title: item.title,
          type: item.type,
          docsLink: item.docsLink,
          distributed: false,
          year,
          month,
        }))
      if (!newOnes.length) return prev
      const next = { ...prev, [clientName]: [...existing, ...newOnes] }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })
  }, [])

  const clearDistribution = useCallback((clientName: string, year: number, month: number) => {
    setCustomItems(prev => {
      const next = prev.filter(
        i => !(i.c === clientName && i.custom && i.dt.getFullYear() === year && i.dt.getMonth() === month)
      )
      const serialized = next.map(serializeItem)
      localStorage.setItem('sm_custom', JSON.stringify(serialized))
      syncToCloud('sm_custom', serialized)
      return next
    })
    setRoteiros(prev => {
      const next = {
        ...prev,
        [clientName]: (prev[clientName] ?? []).map(r =>
          (r.year === year && r.month === month) ? { ...r, distributed: false } : r,
        ),
      }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })
  }, [])

  // IA: criar roteiros genéricos e distribuir em massa (substitui apenas o mês alvo)
  const createAndDistributeMany = useCallback((clientName: string, posts: number, reels: number, year?: number, month?: number) => {
    const y = year ?? now.getFullYear()
    const m = month ?? now.getMonth()
    const folderLink = clientFolders[clientName]

    const newRoteiros: Roteiro[] = [
      ...Array.from({ length: posts }, (_, i) => ({
        id: crypto.randomUUID(), clientName,
        title: `Post ${i + 1}`, type: 'Post' as ContentType,
        driveLink: folderLink, distributed: true, year: y, month: m,
      })),
      ...Array.from({ length: reels }, (_, i) => ({
        id: crypto.randomUUID(), clientName,
        title: `Reel ${i + 1}`, type: 'Reel' as ContentType,
        driveLink: folderLink, distributed: true, year: y, month: m,
      })),
    ]

    setRoteiros(prev => {
      // Mantém roteiros de outros meses, substitui apenas o mês alvo
      const othersForClient = (prev[clientName] ?? []).filter(r => !(r.year === y && r.month === m))
      const next = { ...prev, [clientName]: [...othersForClient, ...newRoteiros] }
      localStorage.setItem('sm_roteiros', JSON.stringify(next))
      syncToCloud('sm_roteiros', next)
      return next
    })

    applyDistribution(clientName, newRoteiros, y, m)
  }, [now, clientFolders, applyDistribution])

  // ── Adicionar novo cliente ────────────────────────────

  const addClient = useCallback((client: import('./types').Client) => {
    setExtraClients(prev => {
      const next = [...prev, client]
      localStorage.setItem('sm_extra_clients', JSON.stringify(next))
      syncToCloud('sm_extra_clients', next)
      return next
    })
    // Cliente novo → onboarding automático de 15 dias + Health Score inicial 100
    createOnboardingForClient(client.name, currentUserRef.current ?? '', client.subnicho)
    initHealthForClient(client.name, currentUserRef.current ?? '')
    setOnboardingSyncVersion(v => v + 1)
    // Cliente novo → card dele em "A fazer" na esteira de Roteiros (sem duplicar). No
    // mês atual, ou no mês de ENTRADA se ele só entra depois — por isso depois do
    // tick: quem cadastra grava a carteira (com a entrada) logo em seguida.
    setTimeout(() => {
      const hoje = new Date()
      const atual = chaveDoMes(hoje.getFullYear(), hoje.getMonth())
      const entrada = carregarCarteira()[client.name]?.entrada
      const esteira = carregarEsteira()
      const comCard = garantirCardDoCliente(esteira, client.name, entrada && entrada > atual ? entrada : atual, Date.now())
      if (comCard !== esteira) salvarEsteira(comCard)
    }, 0)
  }, [])

  // ── Desativar / ativar cliente (some de todo o painel; nada é apagado) ──
  const mudarAtivacao = useCallback((ids: string[], desativar: boolean) => {
    setDesativados(prev => {
      const next = marcarDesativado(mesclarDesativados(prev, carregarDesativados()), ids, desativar, currentUser ?? undefined, Date.now())
      salvarDesativados(next)
      return next
    })
  }, [currentUser])

  /**
   * Reativar pela lista "Todos os clientes". Quem tinha sido excluído do cadastro
   * antigo não tem mais entrada na lista — ela volta aqui, com a mesma chave dos
   * conteúdos dele. (A saída da carteira quem limpa é a aba Clientes.)
   */
  const reativarCliente = useCallback((nome: string) => {
    mudarAtivacao([nome], false)
    setExtraClients(prev => {
      if ([...CLIENTS, ...prev].some(c => clientKey(c.name) === clientKey(nome))) return prev
      const next = [...prev, { name: nome, postsPerMonth: 0, reelsPerMonth: 0 }]
      localStorage.setItem('sm_extra_clients', JSON.stringify(next))
      syncToCloud('sm_extra_clients', next)
      return next
    })
  }, [mudarAtivacao])

  // ── Distribuir todos os clientes de uma vez ───────────

  const distributeAll = useCallback((year: number, month: number) => {
    allClients.forEach(client => {
      createAndDistributeMany(client.name, client.postsPerMonth, client.reelsPerMonth, year, month)
    })
  }, [allClients, createAndDistributeMany])

  // ── Iniciar novo mês: usa roteiros se existirem, senão cria genéricos ──

  const startNewMonth = useCallback((year: number, month: number) => {
    allClients.forEach(client => {
      const roteiroList = roteiros[client.name] ?? []
      if (roteiroList.length > 0) {
        applyDistribution(client.name, roteiroList, year, month)
      } else {
        createAndDistributeMany(client.name, client.postsPerMonth, client.reelsPerMonth, year, month)
      }
    })
  }, [allClients, roteiros, applyDistribution, createAndDistributeMany])

  // ── Reagen dar item (drag no calendário) ─────────────

  const rescheduleItem = useCallback((id: number, newDate: Date) => {
    editItem(id, { dt: newDate })
  }, [editItem])

  /**
   * Fila inteligente de entrega (Calendário, lib/datasEntrega): a publicação mais
   * próxima entrega primeiro, encaixada na capacidade de cada frente (vídeo e
   * design). Só conteúdo de verdade (não os semeados nunca tocados) e só o que
   * publica de 30 dias atrás em diante — card abandonado em "A fazer" há meses
   * lotaria a fila de hoje. `recolocar`: cards novos ou com publicação mudada.
   */
  const reordenarFila = useCallback((modo: 'completo' | 'empurrar', capacidade?: Capacidade, recolocar?: number[]): number => {
    const st = statesRef.current
    const limite = Date.now() - 30 * 86_400_000
    const itens = soPostagem(allItemsRef.current, st).filter(it => isRealWork(it, st[it.i]) && it.dt.getTime() >= limite)
    const lista = reordenarEntregas({ itens, states: st, capacidade: capacidade ?? carregarCapacidade(), hoje: new Date(), modo, recolocar: new Set(recolocar ?? []) })
    for (const x of lista) updateItem(x.id, { deliveryDate: x.entrega })
    return lista.length
  }, [updateItem])

  /** Mudou a publicação: a entrega se recoloca na fila pela nova prioridade (e empurra o necessário). */
  const entregaAcompanha = useCallback((id: number, _dt: Date) => {
    const s = (statesRef.current[id]?.status ?? allItemsRef.current.find(i => i.i === id)?.s ?? 0) as Status
    if (!STATUS_NA_FILA.includes(s)) return
    // Depois que o React aplicar a data nova (os refs são atualizados no commit).
    setTimeout(() => reordenarFila('empurrar', undefined, [id]), 400)
  }, [reordenarFila])

  /**
   * Conteúdo novo pelo Calendário (o mesmo card da Produção). Etapa inicial à
   * escolha — conteúdo cadastrado depois nasce onde já está. Entrega: a fixada à
   * mão vale; sem ela, a fila encaixa pela publicação e empurra só o necessário.
   */
  const adicionarNoCalendario = useCallback((lista: NovoConteudo[]) => {
    const naFila: number[] = []
    const comDono: { id: number; membro: string }[] = []
    for (const x of lista) {
      const id = addItem(x.cliente, x.titulo, x.tipo, x.data, x.status, undefined, undefined, undefined, undefined, x.entrega?.getTime(), x.hora)
      if (typeof id !== 'number') continue
      if (!x.entrega && STATUS_NA_FILA.includes(x.status)) naFila.push(id)
      if (x.responsavel) comDono.push({ id, membro: x.responsavel })
    }
    setTimeout(() => {
      for (const d of comDono) reatribuir([d.id], d.membro)
      if (naFila.length) reordenarFila('empurrar', undefined, naFila)
    }, 400)
  }, [addItem, reordenarFila, reatribuir])

  useEffect(() => {
    if (!debugSyncOn()) return
    const w = window as Window & { __ds?: Record<string, unknown> }
    w.__ds = { ...(w.__ds ?? {}), adicionar: adicionarNoCalendario }
  }, [adicionarNoCalendario])

  /** Arquivados → de volta ao trabalho (sai da lista de arquivados, nada mais muda). */
  const restaurarItem = useCallback((id: number) => {
    setDeletedIds(prev => {
      const next = prev.filter(x => x !== id)
      localStorage.setItem('sm_deleted', JSON.stringify(next))
      syncToCloud('sm_deleted', next)
      return next
    })
  }, [])

  /**
   * Exclusão DEFINITIVA (só sócio, a partir de Arquivados): o card sai da lista
   * de conteúdos. O id continua em `sm_deleted` de propósito — um aparelho com
   * cópia velha que ainda o tenha não consegue fazê-lo reaparecer.
   */
  const excluirDefinitivo = useCallback((id: number) => {
    const item = customItems.find(i => i.i === id)
    if (!item) return
    if (currentUser) logActivity({ user: currentUser, action: 'excluiu', itemId: id, itemTitle: states[id]?.title || item.n, clientName: item.c, detail: 'exclusão definitiva', ts: Date.now() })
    setDeletedIds(prev => {
      if (prev.includes(id)) return prev
      const next = [...prev, id]
      localStorage.setItem('sm_deleted', JSON.stringify(next))
      syncToCloud('sm_deleted', next)
      return next
    })
    setCustomItems(prev => {
      const next = prev.filter(i => i.i !== id)
      const serialized = next.map(serializeItem)
      localStorage.setItem('sm_custom', JSON.stringify(serialized))
      syncToCloud('sm_custom', serialized)
      return next
    })
  }, [customItems, states, currentUser])

  /**
   * "Criar publicação": post que não veio da esteira. Nasce em "Cliente ok" (5)
   * com a mídia anexada e abre a revisão. Espera o sync subir antes: a prévia e
   * o agendamento leem o card no servidor, e sem ele lá dariam "não encontrado".
   */
  const criarPublicacao = useCallback(async (p: NovaPublicacao) => {
    const hoje = new Date(); hoje.setHours(12, 0, 0, 0)
    const id = addItem(p.cliente, p.titulo, p.tipo, hoje, 5)
    if (typeof id !== 'number') return
    const extra: Partial<ItemState> = {}
    if (p.anexos.length) { extra.anexos = p.anexos; extra.link = p.anexos[0].url }
    if (p.legenda.trim()) extra.caption = p.legenda
    updateItem(id, extra)
    setSnack({ msg: 'Publicação criada — agora revise e programe.', severity: 'info' })
    await forceSync().catch(() => {})
    setProgramarId(id)
  }, [addItem, updateItem])

  /**
   * "Publiquei manualmente": o post saiu fora do painel. O card vai para
   * Publicado e o DIA DA PAUTA passa a ser o dia em que saiu — é assim que o
   * Calendário de postagem mostra onde ele realmente foi ao ar. A publicação
   * automática que estivesse agendada cai junto, senão sairia duplicada.
   */
  const publicadoManual = useCallback((id: number, quando: number, link?: string) => {
    const de = states[id]?.status ?? allItems.find(i => i.i === id)?.s ?? 0
    if (!podeMover(currentUser, de, 7)) {
      setSnack({ msg: motivoDoBloqueio(currentUser, de, 7), severity: 'warning' })
      return
    }
    cancelarNoInstagram(id)
    const d = new Date(quando)
    rescheduleItem(id, new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12))
    const extra: Partial<ItemState> = { publishedAt: quando, horaPostagem: horaDe(quando), publicadoManual: true, programadoPara: undefined }
    const url = link?.trim()
    if (url && /instagram\.com/i.test(url)) extra.igPermalink = url
    else if (url && /facebook\.com|fb\.watch/i.test(url)) extra.fbPermalink = url
    aplicarStatus(id, 7, extra, { semEngajamento: true })
    setSnack({ msg: `Registrado como publicado em ${textoDoMomento(quando)}.`, severity: 'success', action: { label: 'Ver no calendário', onClick: () => setTab(32) } })
  }, [states, allItems, currentUser, rescheduleItem, aplicarStatus])

  // ── Estatísticas do header ────────────────────────────

  const headerStats = useMemo(() => {
    const today = new Date(now); today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today.getTime() + 86_400_000)
    // `hasBeenTouched` filtra o calendário semeado que ninguém abriu — sem ele
    // este chip anunciava 452 no topo de TODA tela do painel, o dia inteiro.
    const late = allItems.filter(i =>
      statusBefore(states[i.i]?.status ?? i.s, 3) && i.dt < today && isRealWork(i, states[i.i]),
    ).length
    const todayTotal = allItems.filter(i => i.dt >= today && i.dt < tomorrow).length
    const todayDone  = allItems.filter(i => i.dt >= today && i.dt < tomorrow && (states[i.i]?.status ?? i.s) === 3).length
    return { late, todayTotal, todayDone }
  }, [allItems, states, now])

  // ── Contexto para IA ──────────────────────────────────

  const aiContext = useMemo(() => {
    const today = new Date(now); today.setHours(0, 0, 0, 0)
    return {
      clients: [...new Set(allItems.map(i => i.c))].sort(),
      totalItems: allItems.length,
      published: allItems.filter(i => (states[i.i]?.status ?? i.s) === 3).length,
      pending: allItems.filter(i => (states[i.i]?.status ?? i.s) === 0).length,
      // Vai para o contexto da Scale AI. Informar 452 aqui faz a IA dar conselho
      // sobre um incêndio que não existe.
      late: allItems.filter(i =>
        statusBefore(states[i.i]?.status ?? i.s, 3) && i.dt < today && isRealWork(i, states[i.i]),
      ).length,
      roteiros: Object.fromEntries(Object.entries(roteiros).map(([c, rs]) => [c, rs.length])),
      clientFolders,
    }
  }, [allItems, states, roteiros, clientFolders, now])

  // ── Props compartilhadas ──────────────────────────────

  const hiddenSet = useMemo(() => new Set(hiddenClients), [hiddenClients])
  const filteredItems = useMemo(() => allItems.filter(i => !hiddenSet.has(i.c)), [allItems, hiddenSet])

  const handleSelectUser = (name: string) => {
    sessionStorage.setItem('sm_tab_user', name)
    setCurrentUser(name)
  }

  const handleLogout = () => {
    // Encerra também no SERVIDOR. Antes limpava só o navegador e o cookie
    // continuava valendo: quem sentasse naquela máquina depois ainda tinha
    // sessão ativa, bastando abrir o painel.
    fetch('/api/auth', { method: 'DELETE', credentials: 'include' }).catch(() => {})
    sessionStorage.removeItem('sm_tab_user')
    setCurrentUser('')
    setShowSplash(true)
  }

  /**
   * O servidor recusou por falta de sessão. Volta para a tela de login em vez de
   * deixar a pessoa trabalhando numa aba que não salva mais nada — é o caso de
   * quem tinha o usuário guardado na aba e entrava sem nunca passar pelo login.
   *
   * O trabalho já feito não se perde: continua no `localStorage` e sobe assim
   * que a sessão voltar.
   */
  const handleSessionExpired = useCallback(() => {
    setSnack({ msg: '🔒 Sua sessão expirou. Entre de novo para continuar salvando.', severity: 'warning' })
    sessionStorage.removeItem('sm_tab_user')
    setCurrentUser('')
    setShowSplash(true)
  }, [])

  // Acesso bloqueado (lib/access): quem estava com o painel aberto sai na hora,
  // sem esperar a sessão expirar.
  useEffect(() => {
    if (!acessoBloqueado(currentUser)) return
    fetch('/api/auth', { method: 'DELETE', credentials: 'include' }).catch(() => {})
    sessionStorage.removeItem('sm_tab_user')
    setCurrentUser('')
    setShowSplash(true)
    setSnack({ msg: 'Acesso bloqueado. Fale com um sócio.', severity: 'error' })
  }, [currentUser])

  // O mesmo tratamento quando quem detecta o 401 é a fila de gravação.
  useEffect(() => onSessionExpired(handleSessionExpired), [handleSessionExpired])

  /**
   * Confere com o SERVIDOR se a sessão existe, em vez de confiar no que está
   * guardado no navegador.
   *
   * Era a causa raiz dos acessos sem credencial: bastava ter `sm_tab_user` no
   * `sessionStorage` para o painel abrir, mesmo que a pessoa nunca tivesse
   * passado pelo login — o caso de uma aba deixada aberta desde antes do portão
   * existir. Medido: 694 acessos assim em dez minutos.
   *
   * Só derruba quando o servidor **afirma** que não há sessão. Falha de rede não
   * expulsa ninguém: sem internet a pessoa continua trabalhando offline, que é o
   * comportamento que o painel sempre teve.
   */
  useEffect(() => {
    if (!currentUser) return
    let vivo = true
    fetch('/api/auth', { credentials: 'include' })
      .then(r => r.json() as Promise<{ ok: boolean }>)
      .then(d => {
        if (!vivo || d.ok) return
        // Sem sessão E com login configurado: manda entrar de novo.
        if (GOOGLE_LOGIN_ATIVO) handleSessionExpired()
      })
      .catch(() => { /* offline: não é motivo para expulsar */ })
    return () => { vivo = false }
    // Só na montagem: a checagem contínua fica por conta do 401 do /api/sync.
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const sharedProps = {
    items: filteredItems, states,
    onStatusChange: setStatus,
    onUpdate: updateItem,
    onDelete: perms.canDelete ? deleteItem : undefined,
    onEdit: editItem,
    onDuplicate: duplicateItem,
    onAddItem: perms.canAddItems ? addItem : undefined,
    clientColors,
    clientHashtags,
    onSaveHashtags: setClientHashtags,
    captionTemplates,
    onSaveTemplates: setCaptionTemplates,
    allClients,
    now,
    currentUser,
  }

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return []
    const q = searchQuery.toLowerCase()
    return allItems.filter(i =>
      i.c.toLowerCase().includes(q) ||
      i.n.toLowerCase().includes(q) ||
      (states[i.i]?.title ?? '').toLowerCase().includes(q)
    ).slice(0, 30)
  }, [searchQuery, allItems, states])

  // Mobile premium ativa abaixo de 768px; desktop (>=768) permanece idêntico
  const isDesktop = useMediaQuery('(min-width:768px)')

  // ── Esteira em segundo plano ──────────────────────────────────────────
  // A detecção do Drive e a revarredura da coluna Pronto moravam dentro do
  // ProducaoTab: quem estivesse em qualquer outra aba não recebia arquivo
  // nenhum, e o vídeo exportado esperava alguém abrir Produções. Agora elas
  // rodam aqui, uma única vez, enquanto o painel estiver aberto — os boards
  // apenas consomem o resultado (`enableSweep: false` nos dois).
  const esteiraLigada = !!currentUser && !showSplash
  /** Board pedido pelo toast — Inbox é o 5 em BOARDS (ProducaoTab). */
  const [producaoBoard, setProducaoBoard] = useState<number | null>(null)
  const clearProducaoBoard = useCallback(() => setProducaoBoard(null), [])

  const handleInboxNewFiles = useCallback((novos: DriveVideo[]) => {
    setSnack({
      severity: 'info',
      msg: novos.length === 1
        ? '📥 Novo arquivo recebido na Inbox.'
        : `📥 ${novos.length} novos arquivos recebidos na Inbox.`,
      action: isDesktop
        ? { label: 'Abrir Inbox', onClick: () => { setTab(4); setProducaoBoard(5) } }
        : undefined,
    })
    haptic('selection')
  }, [isDesktop])

  const driveInbox = useDriveInbox({
    items: allItems,
    onNewFiles: handleInboxNewFiles,
    enabled: esteiraLigada,
  })

  const handleDriveAutoLinked = useCallback((info: {
    itemId: number
    clientName: string
    itemName: string
    filename: string
    movedToReview: boolean
  }) => {
    haptic('success')
    setSnack({
      severity: 'success',
      msg: info.movedToReview
        ? '🎬 Prévia detectada e card movido para Revisão interna.'
        : '🎬 Prévia detectada e vinculada ao card em Revisão. Já pode enviar no WhatsApp.',
      action: isDesktop
        ? {
            label: 'Ver card',
            onClick: () => {
              const tp = allItemsRef.current.find(item => item.i === info.itemId)?.tp
              setTab(4)
              setProducaoBoard(tp ? BOARD_BY_TYPE[tp] : 0)
            },
          }
        : undefined,
    })
  }, [isDesktop])

  useDriveAutoLink({
    videos: driveInbox.videos,
    items: allItems,
    states,
    enabled: esteiraLigada,
    onStatusChange: setStatus,
    onUpdateState: updateItem,
    onAppendHistory: appendHistory,
    onLinked: handleDriveAutoLinked,
  })

  useReadyEsteira({
    items: allItems, states,
    onStatusChange: setStatus, onUpdateState: updateItem, onAppendHistory: appendHistory,
    enableSweep: esteiraLigada,
    // Detecção auto-move o card de Produção para Revisão interna (sem WhatsApp).
    // O aviso só informa — quem envia ao grupo é o botão manual na Revisão.
    onFoundInBackground: ({ clientName, itemId }) => {
      haptic('success')
      setSnack({
        severity: 'success',
        msg: `🎬 Prévia detectada para ${clientName} — card movido para Revisão interna.`,
        action: isDesktop
          ? {
              label: 'Ver card',
              onClick: () => {
                const tp = allItemsRef.current.find(i => i.i === itemId)?.tp
                setTab(4)
                setProducaoBoard(tp ? BOARD_BY_TYPE[tp] : 0)
              },
            }
          : undefined,
      })
    },
  })

  // Informações do usuário logado (cargo, emoji, cor) — derivadas do nome
  const userInfo    = getUserInfo(currentUser)
  const displayName = getDisplayName(currentUser)

  // ── Badge counts per tab ─────────────────────────────
  const navBadges = useMemo(() => {
    const todayDate = new Date(); todayDate.setHours(0, 0, 0, 0)
    const todayEnd  = new Date(todayDate.getTime() + 86_400_000)
    // Estes viram BADGE na sidebar. Com os fantasmas, todo item de menu nascia
    // com número vermelho e todos os 17 clientes apareciam em alerta — badge que
    // está sempre aceso não informa nada.
    const late       = realLateItems(allItems, states, todayDate).length
    const todayPend  = allItems.filter(i => i.dt >= todayDate && i.dt < todayEnd && (states[i.i]?.status ?? i.s) !== 7).length
    const rejected   = allItems.filter(i => (states[i.i]?.status ?? i.s) === 6).length
    const awaitingInt= allItems.filter(i => (states[i.i]?.status ?? i.s) === 2).length
    const clientsAlert = allClients.filter(c => {
      const ci = allItems.filter(i => i.c === c.name)
      return ci.some(i => (states[i.i]?.status ?? i.s) === 6) ||
             ci.some(i => isRealLate(i, states[i.i], todayDate))
    }).length
    // Alertas internos visíveis para o usuário atual (não dispensados hoje)
    const allAlerts  = computeAlerts(allItems, states, allClients, now)
    const userAlerts = alertsForUser(allAlerts, currentUser)
    const dismissed  = pruneOldDismissals(loadDismissed(), allAlerts.map(a => a.id))
    const alertCount = userAlerts.filter(a => !dismissed.has(a.id)).length
    const badges = [
      alertCount,         // 0 Meu Dia — badge = alertas ativos do usuário
      late + todayPend,   // 1 Hoje
      0,                  // 2 Agenda
      rejected,           // 3 Kanban
      0,                  // 4 Produções
      0,                  // 5 Calendário
      clientsAlert,       // 6 Clientes
      0,                  // 7 Dashboard
      0,                  // 8 Timeline
      0,                  // 9 Gravações
      0,                  // 10 Editor
      0,                  // 11 Financeiro
      0,                  // 12 Equipe
      awaitingInt,        // 13 IA
    ]
    // 33 Aprovar e programar: quantos o cliente aprovou e esperam o Social.
    badges[33] = aguardandoSocial(itensPostagem, states).length
    return badges
    // `currentUser` e `now` entram na conta (o badge de "Meu Dia" é o alerta
    // DAQUELE usuário): sem eles, quem entrasse via troca de usuário continuava
    // vendo o número calculado para o anterior até o próximo render por outro
    // motivo.
  }, [allItems, states, allClients, currentUser, now])

  // ── Risco operacional por cliente ─────────────────────
  const clientRisk = useMemo(() => {
    const todayMs = new Date().setHours(0, 0, 0, 0)
    const risk: Record<string, 'critico' | 'atencao' | 'saudavel'> = {}
    allClients.forEach(c => {
      const ci = allItems.filter(i => i.c === c.name)
      const late = ci.filter(i => {
        const s = states[i.i]?.status ?? i.s
        return s !== 7 && s !== 5 && new Date(i.dt).setHours(0, 0, 0, 0) < todayMs
      }).length
      const reprovados = ci.filter(i => (states[i.i]?.status ?? i.s) === 6).length
      if (late >= 3 || reprovados >= 2) risk[c.name] = 'critico'
      else if (late >= 1 || reprovados >= 1) risk[c.name] = 'atencao'
      else risk[c.name] = 'saudavel'
    })
    return risk
  }, [allItems, states, allClients])

  // mobileHidden: true = só aparece no desktop (sidebar); nunca no bottom nav mobile
  const navItems = [
    { label: 'Meu Dia',    icon: <PersonIcon />,         mobileOnly: false, hidden: false, mobileHidden: false }, // 0
    { label: 'Hoje',       icon: <HomeIcon />,           mobileOnly: false, hidden: false, mobileHidden: false }, // 1
    { label: 'Agenda',     icon: <ViewAgendaIcon />,     mobileOnly: false, hidden: false, mobileHidden: true  }, // 2 — desktop only (Meu Dia cobre no mobile)
    { label: 'Kanban',     icon: <ViewKanbanIcon />,     mobileOnly: false, hidden: true,  mobileHidden: true  }, // 3
    { label: 'Produções',  icon: <AccountTreeIcon />,    mobileOnly: false, hidden: false, mobileHidden: false, highlight: true }, // 4
    { label: 'Calendário', icon: <CalendarMonthIcon />,  mobileOnly: false, hidden: true,  mobileHidden: false }, // 5 — removida do painel (2026-09-29)
    { label: 'Clientes',   icon: <PeopleIcon />,         mobileOnly: false, hidden: false, mobileHidden: false }, // 6
    { label: 'Dashboard',  icon: <BarChartIcon />,       mobileOnly: false, hidden: false, mobileHidden: true  }, // 7 — desktop only no mobile
    { label: 'Timeline',   icon: <TimelineIcon />,       mobileOnly: true,  hidden: true,  mobileHidden: true  }, // 8
    { label: 'Gravações',  icon: <VideocamIcon />,       mobileOnly: false, hidden: false, mobileHidden: false }, // 9
    { label: 'Editor',     icon: <MovieFilterIcon />,    mobileOnly: false, hidden: true,  mobileHidden: true  }, // 10 — removida do painel (2026-09-29)
    { label: 'Financeiro', icon: <AttachMoneyIcon />,    mobileOnly: false, hidden: true,  mobileHidden: true  }, // 11 — removida do painel (2026-09-28)
    { label: 'Equipe',     icon: <GroupIcon />,          mobileOnly: false, hidden: false, mobileHidden: true  }, // 12
    { label: 'IA',         icon: <PsychologyIcon />,     mobileOnly: false, hidden: true,  mobileHidden: true  }, // 13 — removida do painel (2026-09-28)
    { label: 'Roteiros',   icon: <AutoStoriesIcon />,    mobileOnly: false, hidden: true,  mobileHidden: true  }, // 14
    { label: 'Tráfego',    icon: <CampaignIcon />,       mobileOnly: false, hidden: true,  mobileHidden: true  }, // 15 — removida do painel (2026-09-28)
    { label: 'Design',     icon: <BrushIcon />,          mobileOnly: false, hidden: true,  mobileHidden: true  }, // 16 — removida do painel (2026-09-29)
    { label: 'Prospecção', icon: <TravelExploreIcon />,  mobileOnly: false, hidden: true,  mobileHidden: false }, // 17 — removida do painel (2026-09-28)
    { label: 'Studio',      icon: <AutoFixHighIcon />,   mobileOnly: false, hidden: true,  mobileHidden: true  }, // 18 — removida do painel (2026-09-28)
    { label: 'Performance', icon: <QueryStatsIcon />,    mobileOnly: false, hidden: true,  mobileHidden: true  }, // 19 — removida do painel (2026-09-28)
    { label: 'Datas',       icon: <CelebrationIcon />,  mobileOnly: false, hidden: true,  mobileHidden: true  }, // 20 — removida do painel (2026-09-28)
    { label: 'Radar',       icon: <RadarIcon />,        mobileOnly: false, hidden: true,  mobileHidden: true, highlight: false  }, // 21 — removida do painel (2026-12-16)
    { label: 'Onboarding',  icon: <RocketLaunchIcon />, mobileOnly: false, hidden: true,  mobileHidden: true  }, // 22
    { label: 'Entregas',    icon: <PhonelinkIcon />,   mobileOnly: false, hidden: true,  mobileHidden: true  }, // 23 — removida do painel (2026-12-16)
    // 24 — ambiente de marca do PESQ. O ícone é a própria logo: na sidebar ela
    // é o que diferencia "uma aba do painel" de "a área daquele cliente".
    { label: 'PESQ',        icon: <PesqNavIcon />,     mobileOnly: false, hidden: true,  mobileHidden: false }, // 24 — removida do painel (2026-09-28)
    // 25 — produção dos designers (Julio × Jhones). Visível só para quem tem a
    // permissão (Mateus Testa e Arthur): o `hidden` dinâmico esconde a aba da
    // sidebar, do mobile e dos atalhos de dígito para todos os outros.
    { label: 'Entregas do time', icon: <EmojiEventsIcon />, mobileOnly: false, hidden: !canViewDesignerManagement(currentUser ?? ''), mobileHidden: true }, // 25
    // 26 — produção de vídeo do Kaique em tempo real, para a liderança (sócios +
    // head). Nasce da cobrança do Pradox por "quantos vídeos foram feitos"; o
    // `hidden` dinâmico esconde a aba de todos os outros. Mostra no mobile ("Mais").
    { label: 'Vídeos dos editores', icon: <OndemandVideoIcon />, mobileOnly: false, hidden: true, mobileHidden: true }, // 26 — removida do painel (2026-12-16)
    // 27 e 28 — produção de artes por designer (Jhones, Julio), em tempo real, para
    // os sócios (Pradox e Testa). Mesmo formato da aba de vídeo do Kaique; conta
    // artes APROVADAS. `hidden` dinâmico esconde de todos os outros.
    { label: 'Artes Jhones', icon: <PaletteIcon />, mobileOnly: false, hidden: true, mobileHidden: true }, // 27 — removida do painel (2026-12-16)
    { label: 'Artes Julio',  icon: <PaletteIcon />, mobileOnly: false, hidden: !canViewArtesJulio(currentUser ?? ''), mobileHidden: false }, // 28 — sócios + Arthur (roles.ts)
    // 29 — fechamento do mês dos designers (trava o montante p/ pagamento).
    // Mesma liderança das abas de produção.
    { label: 'Fechamento', icon: <EventAvailableIcon />, mobileOnly: false, hidden: !canViewProducaoDesigners(currentUser ?? ''), mobileHidden: false }, // 29
    // 30 — Central de Briefings: envia o link por cliente (WhatsApp), acompanha
    // quem preencheu e lê o briefing. O cliente preenchendo volta como
    // notificação para a equipe toda (type 'briefing').
    { label: 'Briefings', icon: <AssignmentIndIcon />, mobileOnly: false, hidden: false, mobileHidden: true }, // 30
    // 31 — a esteira PESSOAL de quem produz (2026-09-28): Vídeo do Editor, Design
    // do Designer, Roteiros da Copy. Só aparece para esses cargos (roles.ts).
    { label: 'Minha esteira', icon: <ViewKanbanIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 31
    // 32 — calendário da DATA DE POSTAGEM (2026-09-29): o mesmo card, visto por dia.
    { label: 'Calendário de postagem', icon: <CalendarMonthIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 32
    // 33 — fila do que o CLIENTE já aprovou (2026-09-30): o Social revisa e
    // programa; programado, o card passa a viver no Calendário de postagem.
    { label: 'Agendamento', icon: <EventAvailableIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 33
    // 34 — o Painel de Tráfego (painel-facebook) embutido (2026-10-02): sócios + gestor de tráfego.
    { label: 'Painel de Tráfego', icon: <InsightsIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 34
    // 35 — gerador de propostas comerciais embutido (2026-10-02): só sócios.
    { label: 'Proposta', icon: <RequestQuoteIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 35
    // 36 — cronograma de postagens do cliente no mês (2026-10-06): lê os cards do Calendário.
    { label: 'Cronograma', icon: <ViewListIcon />, mobileOnly: false, hidden: false, mobileHidden: true }, // 36
    // 37 — esteira dos roteiros do mês (2026-10-20): um card por cliente por mês, A fazer → Prontos.
    { label: 'Roteiros', icon: <AutoStoriesIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 37
    // 38 — última postagem de cada cliente (2026-10-20): o aviso para nenhum ficar sem post. Sócios + Social.
    { label: 'Última postagem', icon: <HistoryIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 38
    // 39 — atalho para o DS Financeiro (cobranças, 2026-11-12): só sócios. Abre em aba nova
    // porque o login do Cloudflare Access não aceita moldura (X-Frame-Options: DENY).
    { label: 'Financeiro', icon: <RequestQuoteIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 39
    // 40 — contratos dos clientes (2026-12-21): lista, novo contrato, dados da agência. Só sócios.
    { label: 'Contratos', icon: <DescriptionOutlinedIcon />, mobileOnly: false, hidden: false, mobileHidden: false }, // 40
  ]

  // Mantém os atalhos de dígito (1–9) fora das abas ocultas e das restritas
  // pelo cargo — a sidebar já filtra, o atalho precisa filtrar igual.
  const blockedTabs = new Set([
    ...navItems.flatMap((it, i) => (it.hidden ? [i] : [])),
    ...perms.hiddenTabs,
  ])
  blockedTabsRef.current = blockedTabs

  // Aba escondida não abre por NENHUM caminho — não só pela sidebar. Botão
  // antigo, alerta, busca ou atalho que ainda aponte para ela cai no Meu Dia.
  const tabBlocked = tab !== 0 && blockedTabs.has(tab)
  useEffect(() => {
    if (tabBlocked) setTab(0)
  }, [tabBlocked])

  // Grupos do sidebar — define ordem e agrupamento visual
  const NAV_GROUPS = [
    // "Hoje" (1) sai da sidebar — "Meu Dia" (0) é a tela canônica; Hoje segue acessível
    // pelo alerta "Ver Hoje →" (alerts.ts ctaTab:1) e pela busca ⌘K
    //
    // 2026-09-28: saíram do painel IA (13), Studio (18), Financeiro (11), Datas (20),
    // PESQ (24), Tráfego (15), Prospecção (17) e Performance (19) — e com elas os
    // grupos Marketing, Inteligência e Administração. As abas seguem no `navItems`
    // com `hidden: true` (os índices são posicionais); voltar é desfazer o `hidden`
    // e devolver o índice a um grupo.
    // 2026-09-29: saíram Calendário (5), Editor (10) e Design (16) — o trabalho
    // deles vive em Produções (filtros Tipo/Encarregado) e na "Minha esteira".
    // Mesmo dia: saiu Onboarding (22), a pedido do dono.
    { key: 'operacao',  label: 'Operação',     tabs: [31, 7, 0, 4, 37, 33, 32, 36, 9] },
    // 2026-12-16: saíram Radar (21), Entregas (23), Vídeos dos editores (26) e Artes Jhones (27).
    { key: 'clientes',  label: 'Clientes',     tabs: [6, 38, 30] },
    { key: 'equipe',    label: 'Equipe',       tabs: [12, 25, 28, 29] },
    { key: 'trafego',   label: 'Tráfego',      tabs: [34] },
    { key: 'comercial', label: 'Comercial',    tabs: [35, 40, 39] },
  ]

  // Mobile: barra inferior com 4 abas fixas; o resto vai pro menu "Mais"
  const MOBILE_BAR = [0, 4, 9, 6] // Meu Dia · Produções · Gravações · Clientes

  const renderTab = () => {
    // Enquanto o efeito acima não devolve ao Meu Dia, a aba bloqueada não pisca.
    switch (tabBlocked ? 0 : tab) {
      case 0:  return <MeuDiaTab items={allItems} itensProducao={itensProducao} states={states} allClients={allClients} currentUser={currentUser} now={now} roteiros={roteiros} clientFolders={clientFolders} clientHashtags={clientHashtags} onStatusChange={setStatus} onUpdate={updateItem} onTabChange={setTab} onQuickAddClient={(name) => { const n = name.trim(); if (n && !cadastro.some(c => clientKey(c.name) === clientKey(n))) addClient({ name: n, postsPerMonth: 0, reelsPerMonth: 0 }) }} />
      case 1:  return <TodayTab    {...sharedProps} now={now} onBulkSendToClient={handleBulkSendToClient} clientPhones={clientPhones} />
      case 2:  return <AgendaTab   {...sharedProps} now={now} />
      case 3:  return <KanbanTab   items={allItems} states={states} onStatusChange={setStatus} onDelete={deleteItem} onEdit={editItem} onUpdateState={updateItem} onAddItem={addItem} allClients={allClients} onSendToClient={sendToClientNow} onBulkSendToClient={handleBulkSendToClient} clientColors={clientColors} clientPhones={clientPhones} />
      case 4:  return <ProducaoTab semVisaoEquipe={!isSocio(currentUser)} items={allItems} states={states} onStatusChange={setStatus} onDelete={deleteItem} onEdit={editItem} onUpdateState={updateItem} onAddItem={addItem} onDuplicate={duplicateItem} allClients={allClients} onSendToClient={sendToClientNow} onSendToReview={handleSendToReview} onAutoDetected={handleAutoDetected} onReviewNotify={handleReviewNotify} onAppendHistory={appendHistory} boardRequest={producaoBoard} onBoardRequestDone={clearProducaoBoard} publishFolders={publishFolders} onBulkSendToClient={handleBulkSendToClient} onRemindClient={handleRemindClient} clientColors={clientColors} clientHashtags={clientHashtags} captionTemplates={captionTemplates} onSaveHashtags={setClientHashtags} onSaveTemplates={setCaptionTemplates} currentUser={currentUser} roteiros={roteiros} clientFolders={clientFolders} onUpdateRoteiro={updateRoteiro} onImportRoteiroBatch={importRoteiroBatch} onDeleteManyRoteiros={deleteManyRoteiros} onAddRoteiro={addRoteiroAndDistribute} onAddManyRoteiros={(cn, list, y, m) => addManyRoteirosAndDistribute(cn, list, y, m)} />
      case 5:  return <CalendarTab items={filteredItems} states={states} now={now} onStatusChange={setStatus} onUpdate={updateItem} onDelete={deleteItem} onEdit={editItem} onDuplicate={duplicateItem} clientColors={clientColors} clientHashtags={clientHashtags} onSaveHashtags={setClientHashtags} onReschedule={rescheduleItem} onAddItem={addItem} allClients={allClients} />
      case 6:  return <ClientsTab  items={itensPostagem} states={states} roteiros={roteiros} clientFolders={clientFolders} clientColors={clientColors} allClients={cadastro} onAddRoteiro={addRoteiroAndDistribute} onAddManyRoteiros={addManyRoteirosAndDistribute} onBulkCreate={createAndDistributeMany} onDistributeAll={distributeAll} onStartNewMonth={startNewMonth} onAddClient={addClient} todos={{ base: CLIENTS, extras: extraClients, foraDoPainel, reativados }} podeDesativar={isSocio(currentUser) || cargoDe(currentUser) === 'social'} podeContrato={isSocio(currentUser)} onDesativar={id => mudarAtivacao([id], true)} onReativar={reativarCliente} onRemoveRoteiro={removeRoteiroAndRedistribute} onRedistribute={redistributeClient} onClearDistribution={clearDistribution} onSetClientFolder={setClientFolder} onSetClientColor={setClientColor} onClientFocus={setFocusClient} onStatusChange={setStatus} onBulkSendToClient={handleBulkSendToClient} clientPhones={clientPhones} onSetClientPhone={setClientPhone} clientGroups={clientGroups} onSetClientGroup={setClientGroup} publishFolders={publishFolders} onSetPublishFolder={setPublishFolder} />
      case 7:
        // Dashboard por cargo (2026-09-28): sócio vê a operação inteira; Social
        // Media, o Resumo sem visão de equipe; quem produz, o dashboard PRÓPRIO.
        if (currentUser && !isSocio(currentUser) && cargoDe(currentUser) !== 'social') {
          return <MeuDashboard user={currentUser} items={itensProducao} states={states} roteiros={roteiros} now={now} onAbrirEsteira={() => setTab(31)} />
        }
        if (currentUser && !isSocio(currentUser)) {
          return <DashboardResumo semVisaoEquipe items={allItems} states={states} allClients={allClients} now={now} onTabChange={setTab} onDetalhado={() => undefined} />
        }
        return dashDetalhado
        ? (
          <>
            <Box sx={{ px: { xs: 2, md: 3 }, pt: 2 }}>
              <Button size="small" onClick={() => setDashDetalhado(false)} sx={{ fontSize: '0.72rem', textTransform: 'none', color: DS.t2, '&:hover': { color: DS.accent } }}>
                ← Voltar ao resumo
              </Button>
            </Box>
            <KaiqueTab      items={allItems} states={states} allClients={allClients} now={now} onTabChange={setTab} onTVMode={() => setTvMode(true)} clientRisk={clientRisk} currentUser={currentUser} />
          </>
        )
        : <DashboardResumo items={allItems} states={states} allClients={allClients} now={now} onTabChange={setTab} onDetalhado={() => setDashDetalhado(true)} />
      case 8:  return <TimelineTab    items={allItems} states={states} now={now} />
      case 9:  return <RecordingCenter allClients={allClients.map(c => c.name)} />
      case 10: return <EditorMode items={allItems} states={states} onStatusChange={setStatus} onUpdate={updateItem} roteiros={roteiros} clientFolders={clientFolders} now={now} currentUser={currentUser} />
      case 11: return perms.canViewFinanceiro
        ? <FinanceiroTab allClients={allClients} now={now} items={allItems} states={states} syncVersion={financeiroSyncVersion} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente Sócios e Head têm acesso ao Financeiro.</Typography>
          </Box>
      case 12: return <EquipeTab items={allItems} states={states} currentUser={currentUser} />
      case 13: return <IATab allClients={allClients} items={allItems} states={states} />
      case 14: return <RoteirosIdeaTab allClients={allClients} onAddManyRoteiros={addManyRoteirosAndDistribute} />
      case 15: return <TrafegoTab allClients={allClients} />
      case 16: return <DesignTab items={allItems} states={states} onStatusChange={setStatus} clientFolders={clientFolders} now={now} />
      case 17: return <ProspeccaoTab />
      case 18: return <CreativeStudio allClients={allClients} />
      case 19: return <PerformanceTab items={allItems} states={states} allClients={allClients} clientPhones={clientPhones} now={now} onUpdate={updateItem} />
      case 20: return <DatasTab />
      case 21: return <ClientRadar items={allItems} states={states} allClients={allClients} now={now} />
      case 22: return <OnboardingTab allClients={allClients} currentUser={currentUser ?? ''} now={now} syncVersion={onboardingSyncVersion} onAddClient={addClient} />
      case 23: return <EntregasTab items={allItems} states={states} now={now} />
      case 24: return <PesqCentral currentUser={currentUser ?? ''} syncVersion={pesqSyncVersion} restaurando={restoringData} />
      case 25: return canViewDesignerManagement(currentUser ?? '')
        ? <DesignersTab items={itensProducao} states={states} allClients={cadastro} now={now} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente os sócios e quem eles liberaram veem as entregas do time.</Typography>
          </Box>
      case 26: return canViewProducaoKaique(currentUser ?? '')
        ? <ProducaoKaiqueTab items={itensProducao} states={states} allClients={allClients} now={now} currentUser={currentUser ?? ''} onReatribuir={(id, m) => reatribuir([id], m)} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente a liderança vê a produção de vídeo do Kaique.</Typography>
          </Box>
      case 27: return canViewProducaoDesigners(currentUser ?? '')
        ? <ProducaoArtesTab items={itensProducao} states={states} allClients={allClients} now={now} currentUser={currentUser ?? ''} designer="jhones" onReatribuir={(id, m) => reatribuir([id], m)} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente os sócios veem a produção de artes.</Typography>
          </Box>
      case 28: return canViewArtesJulio(currentUser ?? '')
        ? <ProducaoArtesTab items={itensProducao} states={states} allClients={allClients} now={now} currentUser={currentUser ?? ''} designer="julio" onReatribuir={(id, m) => reatribuir([id], m)} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente os sócios veem a produção de artes.</Typography>
          </Box>
      case 29: return canViewProducaoDesigners(currentUser ?? '')
        ? <FechamentoTab items={itensProducao} states={states} now={now} currentUser={currentUser ?? ''} />
        : <Box sx={{ display:'flex', alignItems:'center', justifyContent:'center', height:'50vh', flexDirection:'column', gap:2 }}>
            <Typography sx={{ fontSize:'2rem' }}>🔒</Typography>
            <Typography sx={{ fontWeight:700, color:'text.secondary' }}>Acesso restrito</Typography>
            <Typography sx={{ fontSize:'0.78rem', color:'text.disabled' }}>Somente a liderança fecha o mês da produção.</Typography>
          </Box>
      case 34:
        return <PainelTrafegoTab />
      case 35:
        return <PropostaTab />
      case 40:
        return (
          <ContratosTab
            clientes={cadastro.map(c => c.name).sort((a, b) => a.localeCompare(b, 'pt-BR'))}
            inicioDe={nome => {
              const c = cadastro.find(x => x.name === nome)
              const cart = carteira[nome]
              return { segmento: cart?.segmento ?? c?.subnicho, cidade: cart?.cidade, videos: c?.reelsPerMonth, posts: c?.postsPerMonth }
            }}
          />
        )
      case 39:
        return <FinanceiroAtalhoTab />
      case 38:
        return <UltimaPostagemTab items={itensPostagem} states={states} clients={allClients.map(c => c.name)} now={now} />
      case 37:
        return <EsteiraRoteirosTab clients={allClients.map(c => c.name)} now={now} />
      case 36:
        return <CronogramaTab items={itensPostagem} states={states} clients={cadastro.map(c => c.name)} now={now} />
      case 33:
        return (
          <AgendamentoTab
            items={itensPostagem} states={states}
            clients={allClients.map(c => c.name).sort()}
            podeConectar={isSocio(currentUser)}
            onProgramar={id => setStatus(id, 9)}
            onRevisar={id => setProgramarId(id)}
            onDesagendar={id => setStatus(id, 5)}
            onPubliqueiManual={publicadoManual}
            onCriarPublicacao={criarPublicacao}
            onAbrirCalendario={() => setTab(32)}
          />
        )
      case 32: {
        // Programado tem hora marcada: remarcar move a hora junto, senão o card
        // continuaria no dia antigo (o calendário lê programadoPara). A entrega
        // se recoloca na fila pela nova publicação — a não ser que, na mesma
        // edição, alguém tenha fixado a entrega à mão.
        const remarcarNoCalendario = (id: number, dt: Date, fila = true) => {
          const st = states[id]
          if (st?.status === 9 && st.programadoPara) {
            const h = new Date(st.programadoPara)
            remarcar(id, new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), h.getHours(), h.getMinutes()).getTime())
          }
          rescheduleItem(id, dt)
          if (fila) entregaAcompanha(id, dt)
        }
        const editarConteudo = (id: number, e: EdicaoConteudo) => {
          const patchItem: ItemEditPatch = {}
          if (e.cliente) patchItem.c = e.cliente
          if (e.tipo) patchItem.tp = e.tipo
          if (e.nome) patchItem.n = e.nome
          if (Object.keys(patchItem).length) editItem(id, patchItem)
          const patch: Partial<ItemState> = {}
          if (e.nome) patch.title = e.nome
          if (e.notas !== undefined) patch.notes = e.notas
          if (e.etiquetas) patch.tags = e.etiquetas
          // Entrega manual: independente da postagem. null = volta para a fila decidir.
          if (e.entrega !== undefined) patch.deliveryDate = e.entrega ? e.entrega.getTime() : undefined
          if (Object.keys(patch).length || e.entrega !== undefined) updateItem(id, patch)
          if (e.responsavel) reatribuir([id], e.responsavel)
          if (e.data) remarcarNoCalendario(id, e.data, e.entrega === undefined)
          if (e.hora !== undefined) mudarHoraPostagem(id, e.hora)
          if (e.status !== undefined) setStatus(id, e.status)
        }
        return (
          <CalendarioPostagem
            items={itensPostagem} states={states} now={now}
            clients={cadastro.map(c => c.name).sort()}
            podeRemarcar={isSocio(currentUser) || cargoDe(currentUser) === 'social'}
            onReschedule={remarcarNoCalendario}
            onEditarConteudo={editarConteudo}
            onAdicionarVarios={adicionarNoCalendario}
            onReordenar={reordenarFila}
            idsCriadosAMao={new Set(customItems.map(i => i.i))}
            onAbrirProducao={() => setTab(4)}
            planos={cadastro}
            podeExcluirTudo={isSocio(currentUser)}
            onAdicionar={n => adicionarNoCalendario([n])}
            arquivados={soPostagem(customItems.filter(i => deletedSet.has(i.i)), states)}
            onRestaurar={restaurarItem}
            onExcluirDefinitivo={isSocio(currentUser) ? excluirDefinitivo : undefined}
            onProgramar={id => setStatus(id, 9)}
            onMudarHora={mudarHoraPostagem}
            onReprogramar={id => setProgramarId(id)}
            onAbrirFila={() => setTab(33)}
            onMudarTipo={(id, tipo) => editItem(id, { tp: tipo })}
            onArquivar={deleteItem}
          />
        )
      }
      case 31: {
        const cargo = cargoDe(currentUser)
        // O cadastro de Encarregados manda: editor → Vídeo, designer → Design, os dois → tudo.
        const edita = minhasFuncoes.includes('editor') || (!minhasFuncoes.length && cargo === 'editor')
        const desenha = minhasFuncoes.includes('design') || (!minhasFuncoes.length && cargo === 'design')
        const board = edita ? 0 : desenha ? 1 : cargo === 'copy' ? 4 : null
        if (board === null) return null
        const copy = cargo === 'copy'
        return (
          <ProducaoTab
            boardFixo={board} tituloEsteira="Minha esteira" semVisaoEquipe
            esteiraTodosTipos={edita && desenha} esteiraDe={isIsolado(currentUser) ? undefined : currentUser ?? undefined}
            items={allItems} states={states} onStatusChange={setStatus}
            onEdit={editItem} onUpdateState={updateItem}
            allClients={allClients}
            onSendToReview={handleSendToReview} onAutoDetected={handleAutoDetected} onReviewNotify={handleReviewNotify}
            onAppendHistory={appendHistory}
            publishFolders={publishFolders}
            clientColors={clientColors} clientHashtags={clientHashtags} captionTemplates={captionTemplates}
            onSaveHashtags={setClientHashtags} onSaveTemplates={setCaptionTemplates}
            currentUser={currentUser} roteiros={roteiros} clientFolders={clientFolders}
            onUpdateRoteiro={updateRoteiro}
            {...(copy ? {
              onImportRoteiroBatch: importRoteiroBatch,
              onAddRoteiro: addRoteiroAndDistribute,
            } : {})}
          />
        )
      }
      case 30: return <BriefingsTab allClients={allClients} clientPhones={clientPhones} clientColors={clientColors} />
      default: return null
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AgradecimentoKaique key={currentUser ?? ''} currentUser={currentUser} />
      <ProgramarPostDialog
        item={programarId !== null ? allItems.find(i => i.i === programarId) ?? null : null}
        state={programarId !== null ? states[programarId] : undefined}
        onClose={() => setProgramarId(null)}
        onConfirm={c => { if (programarId !== null) programar(programarId, c); setProgramarId(null) }}
      />
      <AccessManager open={accessManagerOpen} onClose={() => setAccessManagerOpen(false)} currentUser={currentUser || undefined} />
      <OnboardingWizard open={onboardingOpen} onClose={() => setOnboardingOpen(false)} currentUser={currentUser || undefined} totalClients={allClients.length} />
      {isDesktop && currentUser && (
        <AssignmentNotification
          currentUser={currentUser}
          checkTrigger={assignmentTrigger}
          onViewItem={(itemId) => {
            setTab(4) // Vai para Produções
            // Pequeno delay para o tab renderizar antes de abrir o drawer
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent('ds:openCard', { detail: { itemId } }))
            }, 300)
          }}
        />
      )}
      {showSplash && (
        <SplashScreen
          showLogin={!currentUser}
          onLogin={handleSelectUser}
          onFinish={() => setShowSplash(false)}
          currentUser={currentUser ?? undefined}
        />
      )}
      <PresentationMode
        open={presentationOpen}
        onClose={() => setPresentationOpen(false)}
        items={allItems}
        states={states}
        clientColors={clientColors}
      />
      <ScaleAI
        open={scaleAIOpen}
        onClose={() => setScaleAIOpen(false)}
        context={aiContext}
      />
      <GlobalSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={allItems}
        states={states}
        onNavigate={(tabIdx) => { setTab(tabIdx); setSearchOpen(false) }}
        onUpdateStatus={(itemId, newStatus) => updateItem(itemId, { status: newStatus })}
      />
      <HelpOverlay open={helpOpen} onClose={() => setHelpOpen(false)} />
      <EngagementDialog
        open={engagementItemId !== null}
        itemId={engagementItemId}
        items={allItems}
        states={states}
        onSave={(id, eng) => updateItem(id, { engagement: { ...(states[id]?.engagement ?? {}), ...eng } })}
        onClose={() => setEngagementItemId(null)}
      />
      {/* ── Overlay de restauração de dados ──────────────── */}
      {restoringData && (
        <Box sx={{
          position: 'fixed', inset: 0, zIndex: 99999,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          bgcolor: DS.bg, gap: 2,
        }}>
          <Box component="img" src="/logotipo.png" sx={{ height: 52, opacity: 0.7 }} />
          <CircularProgress size={28} sx={{ color: 'primary.main' }} />
          <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', letterSpacing: '0.04em' }}>
            Restaurando dados do servidor…
          </Typography>
          <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>
            Cache limpo detectado — recuperando do backup D1
          </Typography>
        </Box>
      )}

      {/* ── App mobile premium (camada nova — substitui o layout desktop em <600px) ── */}
      {!isDesktop && currentUser && !showSplash && (
        <Suspense fallback={null}>
          <MobileShell
            items={allItems}
            states={states}
            now={now}
            currentUser={currentUser}
            clientColors={clientColors}
            allClients={allClients}
            hiddenTabs={perms.hiddenTabs}
            onStatusChange={setStatus}
            onUpdate={updateItem}
            onSendToClient={sendToClientNow}
            onBulkSendToClient={handleBulkSendToClient}
            onRemindClient={handleSendReminderFor}
            onAddItem={perms.canAddItems ? addItem : undefined}
            onAppendHistory={appendHistory}
            onReviewNotify={handleReviewNotify}
            onEdit={editItem}
            renderTab={renderTab}
            tab={tab}
            setTab={setTab}
            navItems={navItems}
            navGroups={NAV_GROUPS}
            onRefresh={() => forceSync().catch(() => {})}
            onLogout={handleLogout}
            userInfo={userInfo ? { name: displayName, role: userInfo.role, emoji: userInfo.initials, color: userInfo.color } : undefined}
            notifications={notifications}
            assignmentTrigger={assignmentTrigger}
            onMarkNotificationRead={id => setNotifications(prev => prev.map(notification => notification.id === id ? { ...notification, read: true } : notification))}
            onMarkAllNotificationsRead={() => setNotifications(prev => prev.map(notification => ({ ...notification, read: true })))}
          />
        </Suspense>
      )}

      {/* ── Toast geral (WhatsApp, esteira, Inbox) ─────────────────────────
          Ficava dentro do bloco desktop, então o celular não via aviso nenhum —
          e agora a esteira também roda lá. Fica acima da bottom nav no mobile. */}
      <Snackbar
        open={!!snack}
        autoHideDuration={snack?.action ? 10000 : 4500}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, md: 24 } }}
      >
        <Alert
          severity={snack?.severity ?? 'info'}
          onClose={() => setSnack(null)}
          action={snack?.action ? (
            <Button
              size="small" color="inherit"
              onClick={() => { snack.action?.onClick(); setSnack(null) }}
              sx={{ fontWeight: 800, fontSize: '0.68rem' }}
            >
              {snack.action.label}
            </Button>
          ) : undefined}
          sx={{ fontSize: '0.78rem', fontWeight: 600 }}
        >
          {snack?.msg}
        </Alert>
      </Snackbar>

      {isDesktop && (
      <Box sx={{ display: 'flex', height: '100dvh', bgcolor: 'background.default', position: 'relative', overflow: 'hidden' }}>

        {/* ── Skip link (acessibilidade — primeiro foco) ──── */}
        <Box
          component="a"
          href="#conteudo-principal"
          sx={{
            position: 'absolute', left: 8, top: 8, zIndex: 2000,
            px: 2, py: 1, borderRadius: '8px',
            bgcolor: DS.accent, color: DS.onAccent, fontWeight: 700, fontSize: '0.8rem',
            textDecoration: 'none',
            transform: 'translateY(-150%)', opacity: 0, pointerEvents: 'none',
            transition: 'transform 0.15s ease, opacity 0.15s ease',
            '&:focus': { transform: 'translateY(0)', opacity: 1, pointerEvents: 'auto' },
          }}
        >
          Pular para o conteúdo
        </Box>

        {/* ── Mesh gradient background ────────────────────── */}
        <Box sx={{
          position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden',
          '@keyframes mFloat1': { '0%,100%': { transform: 'translate(0,0) scale(1)' },       '50%': { transform: 'translate(40px,-25px) scale(1.06)' } },
          '@keyframes mFloat2': { '0%,100%': { transform: 'translate(0,0) scale(1)' },       '50%': { transform: 'translate(-30px,35px) scale(1.09)' } },
          '@keyframes mFloat3': { '0%,100%': { transform: 'translate(0,0) scale(1)' },       '50%': { transform: 'translate(25px,18px) scale(1.04)' } },
        }}>
        </Box>

        {/* ── Sidebar desktop ───────────────────────────── */}
        {isDesktop && (
          <Box component="nav" aria-label="Navegação principal" sx={{
            position: 'relative', zIndex: 2,
            width: sidebarCollapsed ? 74 : { md: 236, lg: 260, xl: 300 },
            flexShrink: 0,
            display: 'flex', flexDirection: 'column',
            borderRight: `1px solid ${DS.border}`,
            background: DS.bgSidebar,
            overflowX: 'hidden',
            overflowY: 'hidden',
            transition: 'width 0.22s cubic-bezier(0.16,1,0.3,1)',
          }}>

            {/* ── Toggle recolher/expandir ── */}
            <Tooltip title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'} placement="right">
              <Box
                {...clickable(toggleSidebar)}
                aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
                sx={{
                  position: 'absolute', top: 14, right: sidebarCollapsed ? 0 : 8, zIndex: 5,
                  width: 22, height: 22, borderRadius: '7px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: 'rgba(247,247,245,0.05)', border: `1px solid ${DS.border}`,
                  color: 'rgba(247,247,245,0.4)',
                  transition: 'all 0.18s ease',
                  '&:hover': { bgcolor: 'rgba(255,122,0,0.12)', borderColor: 'rgba(255,122,0,0.35)', color: DS.accent },
                  ...(sidebarCollapsed && { left: '50%', transform: 'translateX(-50%)', right: 'auto' }),
                }}
              >
                {sidebarCollapsed ? <ChevronRightIcon sx={{ fontSize: 16 }} /> : <ChevronLeftIcon sx={{ fontSize: 16 }} />}
              </Box>
            </Tooltip>

            {/* ── Logo hero ── */}
            <Box sx={{ borderBottom: `1px solid ${DS.border}`, flexShrink: 0, display: 'flex', justifyContent: sidebarCollapsed ? 'center' : 'flex-start', overflow: 'hidden' }}>
              {sidebarCollapsed ? (
                <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }}>
                  <img src="/logotipo.png" alt="DS HUB" style={{ height: 34, width: 'auto', objectFit: 'contain' }} />
                </Box>
              ) : (
                <Logo size="sidebar" />
              )}
            </Box>

            {/* ── ⌘K Search hint ── */}
            <Tooltip title={sidebarCollapsed ? 'Buscar' : ''} placement="right" disableHoverListener={!sidebarCollapsed}>
              <Box
                {...clickable(() => setCmdOpen(true))}
                aria-label="Abrir busca"
                sx={{
                  mx: 1.5, my: 1.2, px: sidebarCollapsed ? 0 : 1.2, py: 0.75, flexShrink: 0,
                  borderRadius: '10px', cursor: 'pointer',
                  bgcolor: 'rgba(247,247,245,0.04)',
                  border: '1px solid rgba(247,247,245,0.07)',
                  display: 'flex', alignItems: 'center', justifyContent: sidebarCollapsed ? 'center' : 'flex-start', gap: 1,
                  transition: 'all 0.18s ease',
                  '&:hover': { bgcolor: 'rgba(247,247,245,0.07)', borderColor: 'rgba(255,122,0,0.3)' },
                }}
              >
                <Box sx={{ fontSize: '0.7rem', color: 'rgba(247,247,245,0.2)', lineHeight: 1 }}>🔍</Box>
                {!sidebarCollapsed && <>
                  <Typography sx={{ fontSize: '0.7rem', color: 'rgba(247,247,245,0.22)', flex: 1 }}>Buscar…</Typography>
                  <Box sx={{ px: 0.6, py: 0.2, borderRadius: '5px', bgcolor: 'rgba(247,247,245,0.06)', border: '1px solid rgba(247,247,245,0.08)' }}>
                    <Typography sx={{ fontSize: '0.5rem', color: 'rgba(247,247,245,0.25)', fontWeight: 700, lineHeight: 1 }}>⌘K</Typography>
                  </Box>
                </>}
              </Box>
            </Tooltip>

            {/* ── Nav items por grupo ── */}
            <Box sx={{
              flex: 1, px: 1, pt: 0, pb: 0.5,
              display: 'flex', flexDirection: 'column',
              overflowY: 'auto',
              '&::-webkit-scrollbar': { width: 3 },
              '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(247,247,245,0.08)', borderRadius: 2 },
            }}>
              {NAV_GROUPS.map((group, gi) => {
                const visibleTabs = group.tabs.filter(idx => {
                  const item = navItems[idx]
                  if (!item) return false
                  if (perms.hiddenTabs.includes(idx)) return false
                  if (item.hidden) return false
                  return true
                })
                if (visibleTabs.length === 0) return null
                return (
                  <Box key={group.key} sx={{ mb: gi < NAV_GROUPS.length - 1 ? 0.5 : 0 }}>
                    {sidebarCollapsed ? (
                      gi > 0 && <Box sx={{ height: '1px', bgcolor: DS.border, mx: 1.2, my: 0.8 }} />
                    ) : (
                      <Typography sx={{
                        fontSize: '0.48rem', fontWeight: 700, color: 'rgba(247,247,245,0.22)',
                        textTransform: 'uppercase', letterSpacing: '0.12em',
                        px: 1.4, pt: gi === 0 ? 0.2 : 1.4, pb: 0.4,
                      }}>
                        {group.label}
                      </Typography>
                    )}
                    {visibleTabs.map(idx => {
                      const { label, icon, highlight } = navItems[idx]
                      const selected = tab === idx
                      const isHighlight = !!(highlight as boolean | undefined)
                      return (
                        <Tooltip key={idx} title={sidebarCollapsed ? label : ''} placement="right" disableHoverListener={!sidebarCollapsed}>
                        <Box
                          {...clickable(() => setTab(idx))}
                          aria-label={label}
                          sx={{
                            display: 'flex', alignItems: 'center', gap: 1.2,
                            px: 1.4, py: { md: 0.75, xl: 0.85 }, borderRadius: '9px', cursor: 'pointer',
                            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                            transition: 'all 0.15s ease',
                            position: 'relative',
                            bgcolor: selected ? 'rgba(255,122,0,0.1)' : 'transparent',
                            '&:hover': {
                              bgcolor: selected ? 'rgba(255,122,0,0.14)' : 'rgba(247,247,245,0.04)',
                            },
                          }}
                        >
                          {selected && (
                            <Box sx={{
                              position: 'absolute', left: 0, top: '18%', bottom: '18%',
                              width: 2.5, borderRadius: '0 3px 3px 0',
                              background: `linear-gradient(180deg, ${DS.accent}, ${DS.cyan})`,
                              boxShadow: '0 0 8px rgba(255,122,0,0.6)',
                            }} />
                          )}
                          <Box sx={{
                            color: selected ? DS.accent : isHighlight ? 'rgba(255,122,0,0.55)' : 'rgba(247,247,245,0.28)',
                            fontSize: { md: '0.95rem', xl: '1.05rem' },
                            display: 'flex', alignItems: 'center',
                            transition: 'color 0.15s',
                            position: 'relative',
                          }}>
                            {icon}
                            {sidebarCollapsed && navBadges[idx] > 0 && !selected && (
                              <Box sx={{ position: 'absolute', top: -3, right: -4, width: 7, height: 7, borderRadius: '50%', bgcolor: DS.accent, border: `1.5px solid ${DS.bgSidebar}` }} />
                            )}
                          </Box>
                          {!sidebarCollapsed && <>
                            <Typography sx={{
                              fontSize: { md: '0.78rem', xl: '0.86rem' },
                              fontWeight: selected ? 600 : 400,
                              color: selected ? 'rgba(247,247,245,0.92)' : 'rgba(247,247,245,0.50)',
                              flex: 1, transition: 'color 0.15s',
                            }}>
                              {label}
                            </Typography>
                            {navBadges[idx] > 0 && !selected && (
                              <Box sx={{
                                minWidth: 16, height: 16, borderRadius: '50%', px: 0.3,
                                bgcolor: DS.accent,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                              }}>
                                <Typography sx={{ fontSize: '0.45rem', fontWeight: 900, color: DS.onAccent, lineHeight: 1 }}>
                                  {navBadges[idx] > 99 ? '99+' : navBadges[idx]}
                                </Typography>
                              </Box>
                            )}
                          </>}
                        </Box>
                        </Tooltip>
                      )
                    })}
                  </Box>
                )
              })}
            </Box>

            {/* ── Footer: saudação + cargo + ações ── */}
            <Box sx={{ px: sidebarCollapsed ? 0.8 : 1.8, pt: 1.2, pb: 1.4, borderTop: `1px solid ${DS.border}`, display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0, alignItems: sidebarCollapsed ? 'center' : 'stretch' }}>

              {/* Cartão de usuário — somente leitura, sem troca de função */}
              {currentUser && userInfo ? (
                <Tooltip title={sidebarCollapsed ? `${displayName} · ${userInfo.role}` : ''} placement="right" disableHoverListener={!sidebarCollapsed}>
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 1,
                  flexDirection: sidebarCollapsed ? 'column' : 'row',
                  p: 1, borderRadius: 2,
                  bgcolor: `${userInfo.color}08`,
                  border: `1px solid ${userInfo.color}20`,
                }}>
                  {/* Emoji avatar */}
                  <Box sx={{
                    width: 34, height: 34, borderRadius: '10px', flexShrink: 0,
                    bgcolor: `${userInfo.color}14`,
                    border: `1.5px solid ${userInfo.color}35`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Typography sx={{ fontSize: '1.1rem', lineHeight: 1 }}>{userInfo.initials}</Typography>
                  </Box>
                  {/* Nome + cargo */}
                  {!sidebarCollapsed && (
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: { md: '0.82rem', xl: '0.92rem' }, fontWeight: 800, color: '#fff', lineHeight: 1.25 }} noWrap>
                      {displayName}
                    </Typography>
                    <Typography sx={{ fontSize: { md: '0.68rem', xl: '0.75rem' }, color: userInfo.color, fontWeight: 700, lineHeight: 1.3, opacity: 0.9 }} noWrap>
                      {userInfo.role}
                    </Typography>
                  </Box>
                  )}
                  {/* Workspace settings (todos os usuários) */}
                  {!sidebarCollapsed && (
                  <Tooltip title="Configurações do Workspace" placement="right">
                    <Box
                      onClick={() => setOnboardingOpen(true)}
                      sx={{
                        p: 0.5, borderRadius: 1, cursor: 'pointer', display: 'flex', flexShrink: 0,
                        color: 'rgba(247,247,245,0.25)',
                        '&:hover': { color: DS.accent, bgcolor: 'rgba(255,122,0,0.1)' },
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <TuneIcon sx={{ fontSize: 15 }} />
                    </Box>
                  </Tooltip>
                  )}
                  {/* Gerenciar Senhas (Kaique + Sócios) */}
                  {!sidebarCollapsed && perms.canManagePasswords && (
                    <Tooltip title="Gerenciar Senhas da Equipe" placement="right">
                      <Box
                        onClick={() => setAccessManagerOpen(true)}
                        aria-label="Gerenciar senhas da equipe"
                        sx={{
                          p: 0.5, borderRadius: 1, cursor: 'pointer', display: 'flex', flexShrink: 0,
                          color: 'rgba(255,181,46,0.55)',
                          '&:hover': { color: DS.amber, bgcolor: 'rgba(255,181,46,0.1)' },
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <AdminPanelSettingsIcon sx={{ fontSize: 15 }} />
                      </Box>
                    </Tooltip>
                  )}
                  {/* Sino de handoffs */}
                  {(() => {
                    const unread = handoffs.filter(n => n.to === currentUser && !n.readBy.includes(currentUser ?? ''))
                    return (
                      <Tooltip title={unread.length > 0 ? `${unread.length} notificação${unread.length !== 1 ? 'ões' : ''} da equipe` : 'Notificações da equipe'} placement="right">
                        <Box
                          ref={el => { handoffsAnchorRef.current = el as HTMLElement }}
                          onClick={() => setHandoffsOpen(v => !v)}
                          sx={{
                            p: 0.5, borderRadius: 1, cursor: 'pointer', display: 'flex', flexShrink: 0,
                            color: unread.length > 0 ? DS.accent : 'rgba(247,247,245,0.2)',
                            '&:hover': { color: DS.accent, bgcolor: 'rgba(255,122,0,0.1)' },
                            transition: 'all 0.2s ease',
                            position: 'relative',
                          }}
                        >
                          <Badge
                            badgeContent={unread.length || undefined}
                            color="error"
                            sx={{ '& .MuiBadge-badge': { fontSize: '0.5rem', minWidth: 13, height: 13, top: -2, right: -2 } }}
                          >
                            <NotificationsIcon sx={{ fontSize: 15 }} />
                          </Badge>
                        </Box>
                      </Tooltip>
                    )
                  })()}
                  {/* Logout */}
                  <Box
                    onClick={handleLogout}
                    title="Sair"
                    sx={{ p: 0.5, borderRadius: 1, cursor: 'pointer', color: 'rgba(247,247,245,0.2)', '&:hover': { color: DS.red, bgcolor: 'rgba(239,68,68,0.08)' }, display: 'flex', flexShrink: 0 }}
                  >
                    <LogoutIcon sx={{ fontSize: 14 }} />
                  </Box>
                </Box>
                </Tooltip>
              ) : !currentUser ? (
                <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.2)' }}>DS HUB</Typography>
              ) : null}

              {/* Sync status + forçar sync */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, px: 0.5 }}>
                <SyncIndicator />
                {!sidebarCollapsed && (
                <Box
                  onClick={() => forceSync().then(() => setSnack({ msg: '✅ Dados sincronizados com o servidor', severity: 'success' }))}
                  sx={{ ml: 'auto', fontSize: '0.52rem', color: DS.t3, cursor: 'pointer', letterSpacing: '0.04em',
                    '&:hover': { color: 'primary.main' }, transition: 'color 0.15s' }}
                >
                  Forçar sync
                </Box>
                )}
              </Box>

              {/* Botões de ação */}
              {!sidebarCollapsed && (
              <Box sx={{ display: 'flex', gap: 0.6 }}>
                {[
                  { label: 'Apresentar', icon: <Box component="span" sx={{ fontSize: 12, lineHeight: 1 }}>🎯</Box>, color: 'rgba(247,247,245,0.5)', onClick: () => setPresentationOpen(true) },
                  { label: 'Relatório',  icon: <BarChartIcon sx={{ fontSize: 13 }} />,      color: 'rgba(247,247,245,0.5)', onClick: () => setReportOpen(true) },
                  { label: 'WhatsApp',   icon: <Box component="span" sx={{ fontSize: 12, lineHeight: 1 }}>📱</Box>, color: 'rgba(247,247,245,0.5)', onClick: () => setWaReportOpen(true) },
                ].map(btn => (
                  <Box
                    key={btn.label}
                    onClick={btn.onClick}
                    sx={{
                      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.35,
                      py: 0.75, borderRadius: 2, cursor: 'pointer',
                      bgcolor: 'rgba(247,247,245,0.04)',
                      border: '1px solid rgba(247,247,245,0.07)',
                      color: btn.color,
                      transition: 'all 0.18s ease',
                      '&:hover': { bgcolor: 'rgba(247,247,245,0.08)', borderColor: 'rgba(247,247,245,0.13)', transform: 'translateY(-1px)' },
                    }}
                  >
                    {btn.icon}
                    <Typography sx={{ fontSize: { md: '0.58rem', xl: '0.64rem' }, fontWeight: 600, lineHeight: 1, color: 'inherit' }}>
                      {btn.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
              )}
            </Box>
          </Box>
        )}

        {/* ── Main area ─────────────────────────────────── */}
        <Box component="main" id="conteudo-principal" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative', zIndex: 1 }}>

          {/* ── Header ──────────────────────────────────── */}
          <Paper elevation={0} square sx={{
            px: { xs: 2, md: 3 }, pt: { xs: 1.2, md: 1.5 }, pb: { xs: 1, md: 1.2 },
            borderBottom: `1px solid ${DS.border}`,
            background: DS.surfaceAlt,
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: { xs: 0.8, md: 0 } }}>
              {/* Mobile: avatar + DIGITAL SCALE em gradiente; Desktop: nome da aba */}
              {!isDesktop ? (
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 1.2,
                }}>
                  {/* Circular avatar — stays visible at any zoom */}
                  <Box sx={{
                    width: 36, height: 36, borderRadius: '12px', flexShrink: 0,
                    background: `linear-gradient(135deg, ${DS.accent}, ${DS.cyan})`,
                    p: '2px',
                  }}>
                    <Box sx={{
                      width: '100%', height: '100%', borderRadius: '10px',
                      bgcolor: DS.surface,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      overflow: 'hidden',
                    }}>
                      <img src="/logotipo.png" alt="DS" style={{ width: '84%', height: '84%', objectFit: 'contain' }} />
                    </Box>
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 900, fontSize: '1.2rem', lineHeight: 1, letterSpacing: '-0.01em', color: 'rgba(247,247,245,0.9)' }}>
                      DS HUB
                    </Typography>
                    <Typography sx={{ fontSize: '0.55rem', color: 'text.secondary', letterSpacing: '0.06em', textTransform: 'uppercase', mt: 0.15 }}>
                      Digital Scale
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <Typography sx={{
                    fontFamily: DS.fontDisplay, fontWeight: 400, textTransform: 'uppercase',
                    fontSize: { md: '1.35rem', lg: '1.6rem', xl: '1.9rem' },
                    color: DS.t1, letterSpacing: '0.01em', lineHeight: 1,
                  }}>
                    {navItems[tab]?.label}
                  </Typography>
                  <Foguete tamanho={34} />
                </Box>
              )}

              {/* ── Frase do dia — só desktop ── */}
              {isDesktop && (() => {
                const phrase = getDailyPhrase()
                return (
                  <Box sx={{
                    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                    mx: 2, minWidth: 0, overflow: 'hidden',
                  }}>
                    <Typography sx={{
                      fontSize: { md: '0.7rem', lg: '0.75rem', xl: '0.82rem' },
                      color: 'rgba(247,247,245,0.45)',
                      fontStyle: 'italic',
                      letterSpacing: '0.01em',
                      lineHeight: 1.3,
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%',
                    }}>
                      "{phrase.text}"
                    </Typography>
                    <Typography sx={{
                      fontSize: { md: '0.54rem', lg: '0.58rem' },
                      color: DS.t3,
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      mt: 0.2,
                      textTransform: 'uppercase',
                    }}>
                      — {phrase.ref}
                    </Typography>
                  </Box>
                )
              })()}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {/* Desktop stats inline */}
                {isDesktop && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    {headerStats.late > 0 && (
                      <Chip icon={<WarningAmberIcon />} label={`${headerStats.late} atrasado${headerStats.late > 1 ? 's' : ''}`} size="small" color="error" variant="outlined" sx={{ fontSize: '0.68rem', height: 24, '& .MuiChip-icon': { fontSize: 12 } }} />
                    )}
                    {/* Progresso circular do dia */}
                    <Box sx={{ position: 'relative', width: 40, height: 40, cursor: 'default' }} title={`${headerStats.todayDone} de ${headerStats.todayTotal} publicados hoje`}>
                      <CircularProgress
                        variant="determinate"
                        value={100}
                        size={40} thickness={3.5}
                        sx={{ color: 'rgba(247,247,245,0.07)', position: 'absolute', top: 0, left: 0 }}
                      />
                      <CircularProgress
                        variant="determinate"
                        value={headerStats.todayTotal > 0 ? (headerStats.todayDone / headerStats.todayTotal) * 100 : 0}
                        size={40} thickness={3.5}
                        sx={{ color: headerStats.todayDone === headerStats.todayTotal && headerStats.todayTotal > 0 ? 'success.main' : 'primary.main', position: 'absolute', top: 0, left: 0 }}
                      />
                      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography sx={{ fontSize: '0.55rem', fontWeight: 900, lineHeight: 1, color: headerStats.todayDone === headerStats.todayTotal && headerStats.todayTotal > 0 ? 'success.main' : 'primary.main' }}>
                          {headerStats.todayDone}/{headerStats.todayTotal}
                        </Typography>
                        <Typography sx={{ fontSize: '0.42rem', color: 'text.disabled', lineHeight: 1, textTransform: 'uppercase', letterSpacing: 0.3 }}>hoje</Typography>
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Sync status */}
                <SyncIndicator />

                {/* Notification center */}
                <NotificationCenter
                  notifications={notifications}
                  onMarkRead={id => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
                  onMarkAllRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                  onNavigateToItem={_itemId => { setTab(2); setSearchQuery('') }}
                />

                {/* Cmd+K hint chip — desktop only */}
                {isDesktop && (
                  <Tooltip title="Central de comando (⌘K)">
                    <Chip
                      icon={<SearchIcon sx={{ fontSize: 14 }} />}
                      label="⌘K"
                      size="small"
                      onClick={() => setCmdOpen(true)}
                      sx={{
                        fontSize: '0.6rem', fontFamily: 'monospace', cursor: 'pointer',
                        bgcolor: 'rgba(247,247,245,0.05)', border: '1px solid rgba(247,247,245,0.1)',
                        color: 'rgba(247,247,245,0.35)',
                        '&:hover': { bgcolor: DS.border, borderColor: DS.borderHov, color: DS.accent },
                      }}
                    />
                  </Tooltip>
                )}

                {/* Search toggle */}
                <Box
                  onClick={() => { setSearchOpen(v => !v); if (searchOpen) setSearchQuery('') }}
                  sx={{ cursor: 'pointer', color: searchOpen ? 'primary.main' : 'text.secondary', display: 'flex', alignItems: 'center' }}
                >
                  {searchOpen ? <CloseIcon sx={{ fontSize: { xs: 18, md: 20 } }} /> : <SearchIcon sx={{ fontSize: { xs: 18, md: 20 } }} />}
                </Box>

                {/* Mobile clock */}
                {!isDesktop && (
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', display: 'block' }}>{getGreeting()}</Typography>
                    <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: '1.05rem', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                      {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>

            {/* ── Campo de busca ── */}
            <Collapse in={searchOpen}>
              <Box sx={{ mt: { xs: 0, md: 1 }, mb: 0.8 }}>
                <InputBase
                  autoFocus
                  fullWidth
                  placeholder="Buscar cliente ou conteúdo..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  sx={{
                    fontSize: { xs: '0.85rem', md: '0.95rem' },
                    px: 1.5, py: 0.6, borderRadius: 2,
                    bgcolor: 'rgba(247,247,245,0.06)',
                    border: '1px solid rgba(247,247,245,0.1)',
                    color: 'text.primary',
                  }}
                />
                {searchResults.length > 0 && (
                  <Paper sx={{ mt: 0.5, maxHeight: 280, overflowY: 'auto', border: '1px solid rgba(247,247,245,0.08)', borderRadius: 2 }}>
                    <List dense disablePadding>
                      {searchResults.map(item => {
                        const st = states[item.i]?.status ?? item.s
                        const scfg = STATUS_CONFIG[st as Status] ?? STATUS_CONFIG[0]
                        return (
                          <ListItem key={item.i} divider sx={{ py: 0.5, px: 1.5 }}>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                                  <Typography sx={{ fontSize: '0.65rem', color: 'primary.main', fontWeight: 700 }} noWrap>{item.c}</Typography>
                                  <Chip label={item.tp} size="small" sx={{ height: 14, fontSize: '0.52rem' }} />
                                  <Typography sx={{ fontSize: '0.65rem', color: scfg.color, ml: 'auto' }}>
                                    {scfg.shortLabel}
                                  </Typography>
                                </Box>
                              }
                              secondary={
                                <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.primary' }} noWrap>
                                  {states[item.i]?.title || item.n}
                                </Typography>
                              }
                            />
                          </ListItem>
                        )
                      })}
                    </List>
                  </Paper>
                )}
                {searchQuery && searchResults.length === 0 && (
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled', mt: 0.5, px: 0.5 }}>Nenhum resultado para "{searchQuery}"</Typography>
                )}
              </Box>
            </Collapse>

            {/* Mobile chips row */}
            {!isDesktop && (
              <Box sx={{ display: 'flex', gap: 0.8 }}>
                {headerStats.late > 0 && (
                  <Chip icon={<WarningAmberIcon />} label={`${headerStats.late} atrasado${headerStats.late > 1 ? 's' : ''}`} size="small" color="error" variant="outlined" sx={{ fontSize: '0.6rem', height: 20, '& .MuiChip-icon': { fontSize: 11 } }} />
                )}
                <Chip icon={<CheckCircleIcon />} label={`Hoje: ${headerStats.todayDone}/${headerStats.todayTotal}`} size="small" color={headerStats.todayDone === headerStats.todayTotal && headerStats.todayTotal > 0 ? 'success' : 'default'} variant="outlined" sx={{ fontSize: '0.6rem', height: 20, '& .MuiChip-icon': { fontSize: 11 } }} />
                <Chip label={now.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 20, ml: 'auto', borderColor: 'rgba(247,247,245,0.1)', color: 'text.secondary' }} />
              </Box>
            )}
          </Paper>

          {/* ── Conteúdo da aba ────────────────────────── */}
          <Box
            key={tab}
            sx={{
              flex: 1, overflow: 'auto',
              '@keyframes tabEnter': {
                from: { opacity: 0, transform: 'translateY(14px) scale(0.988)' },
                to:   { opacity: 1, transform: 'translateY(0) scale(1)' },
              },
              animation: 'tabEnter 0.4s cubic-bezier(0.16,1,0.3,1)',
            }}
          >
            <ErrorBoundary tabName={navItems[tab]?.label}>
              <Suspense fallback={
                <Box sx={{ p: { xs: 1.5, md: 2.5 }, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {/* Header skeleton */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    {[140, 90, 110].map((w, i) => (
                      <Skeleton key={i} variant="rounded" width={w} height={30}
                        sx={{ bgcolor: 'rgba(247,247,245,0.05)', borderRadius: 2, animationDelay: `${i * 80}ms` }} />
                    ))}
                  </Box>
                  {/* Card skeletons com bordas coloridas simulando clientes */}
                  {(['rgba(255,122,0,0.5)','rgba(255,122,0,0.5)','rgba(32,216,120,0.5)','rgba(200,206,216,0.5)','rgba(200,206,216,0.5)','rgba(255,181,46,0.5)'].map((color, i) => (
                    <Box key={i} sx={{
                      p: 1.5, borderRadius: 2, borderLeft: `4px solid ${color}`,
                      bgcolor: `${color.slice(0,-4)}0d)`.replace('rgba(','rgba(').replace(',0.5,','0d,'),
                      background: 'rgba(247,247,245,0.025)',
                      border: '1px solid rgba(247,247,245,0.05)',
                      animation: `fadeInUp 0.25s ease ${i * 45}ms both`,
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.8 }}>
                        <Skeleton variant="rounded" width={90} height={12} sx={{ bgcolor: `${color}`, opacity: 0.3, borderRadius: 1 }} />
                        <Box sx={{ flex: 1 }} />
                        <Skeleton variant="rounded" width={60} height={20} sx={{ bgcolor: 'rgba(247,247,245,0.05)', borderRadius: 4 }} />
                      </Box>
                      <Skeleton variant="text" width={`${55 + i * 7}%`} height={16} sx={{ bgcolor: 'rgba(247,247,245,0.07)' }} />
                      <Skeleton variant="text" width={`${30 + i * 5}%`} height={13} sx={{ bgcolor: 'rgba(247,247,245,0.04)', mt: 0.3 }} />
                    </Box>
                  )))}
                </Box>
              }>
                <Box key={tab} sx={{
                  flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
                  animation: 'fadeInScale 0.18s cubic-bezier(0.16,1,0.3,1) both',
                }}>
                  {renderTab()}
                </Box>
                {tvMode && (
                  <Suspense fallback={null}>
                    <TVMode
                      items={allItems}
                      states={states}
                      allClients={allClients}
                      now={now}
                      onClose={() => setTvMode(false)}
                    />
                  </Suspense>
                )}
              </Suspense>
            </ErrorBoundary>
          </Box>

          {/* ── Navegação inferior (mobile only — primeiros 6) ─── */}
          {!isDesktop && (
            <Paper elevation={8} square sx={{
              borderTop: '1px solid rgba(247,247,245,0.06)',
              background: 'rgba(9,10,15,0.99)',
            }}>
              <BottomNavigation
                showLabels
                value={MOBILE_BAR.includes(tab) ? tab : 'more'}
                onChange={(_, v) => { if (v === 'more') setMoreOpen(true); else setTab(v) }}
                sx={{
                  bgcolor: 'transparent', height: 68,
                }}
              >
                {MOBILE_BAR.map(idx => {
                  const navItem = navItems[idx]
                  if (!navItem || perms.hiddenTabs.includes(idx) || navItem.hidden) return null
                  const selected = tab === idx
                  const badgeCount = navBadges[idx] ?? 0
                  return (
                    <BottomNavigationAction
                      key={navItem.label}
                      label={navItem.label}
                      value={idx}
                      icon={
                        badgeCount > 0 && !selected ? (
                          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                            {navItem.icon}
                            <Box sx={{
                              position: 'absolute', top: -4, right: -6,
                              minWidth: 14, height: 14, borderRadius: 7, px: 0.3,
                              bgcolor: idx === 2 ? DS.red : 'primary.main',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <Typography sx={{ fontSize: '0.42rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>
                                {badgeCount > 9 ? '9+' : badgeCount}
                              </Typography>
                            </Box>
                          </Box>
                        ) : navItem.icon
                      }
                      sx={{
                        minWidth: 0, px: 0.5,
                        color: selected ? 'primary.main' : 'rgba(247,247,245,0.35)',
                        transition: 'color 0.2s',
                        '& .MuiBottomNavigationAction-label': {
                          fontSize: '0.55rem',
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          mt: 0.4,
                          opacity: selected ? '1 !important' : '0 !important',
                          maxHeight: selected ? 16 : 0,
                          overflow: 'hidden',
                          transition: 'opacity 0.2s, max-height 0.2s',
                          ...(selected && { color: DS.accent }),
                        },
                        '& .MuiSvgIcon-root': {
                          fontSize: selected ? '1.5rem' : '1.4rem',
                          transition: 'all 0.2s',
                          ...(selected && { color: DS.accent }),
                        },
                        '&.Mui-selected': { color: 'primary.main' },
                      }}
                    />
                  )
                })}
                {(() => {
                  const selected = !MOBILE_BAR.includes(tab)
                  return (
                    <BottomNavigationAction
                      key="more"
                      label="Mais"
                      value="more"
                      icon={<MoreHorizIcon />}
                      sx={{
                        minWidth: 0, px: 0.5,
                        color: selected ? 'primary.main' : 'rgba(247,247,245,0.35)',
                        transition: 'color 0.2s',
                        '& .MuiBottomNavigationAction-label': {
                          fontSize: '0.55rem',
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          mt: 0.4,
                          opacity: selected ? '1 !important' : '0 !important',
                          maxHeight: selected ? 16 : 0,
                          overflow: 'hidden',
                          transition: 'opacity 0.2s, max-height 0.2s',
                          ...(selected && { color: DS.accent }),
                        },
                        '& .MuiSvgIcon-root': {
                          fontSize: selected ? '1.5rem' : '1.4rem',
                          transition: 'all 0.2s',
                          ...(selected && { color: DS.accent }),
                        },
                        '&.Mui-selected': { color: 'primary.main' },
                      }}
                    />
                  )
                })()}
              </BottomNavigation>
            </Paper>
          )}

          {/* ── Menu "Mais" (mobile): todas as seções, respeitando permissões ── */}
          <Drawer
            anchor="bottom"
            open={moreOpen}
            onClose={() => setMoreOpen(false)}
            PaperProps={{ sx: {
              bgcolor: 'rgba(10,10,12,0.98)', backdropFilter: 'blur(28px)',
              borderTopLeftRadius: 20, borderTopRightRadius: 20,
              borderTop: '1px solid rgba(247,247,245,0.08)',
              maxHeight: '82vh', px: 1.5, pt: 1,
              pb: 'max(env(safe-area-inset-bottom), 16px)',
            } }}
          >
            <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'rgba(247,247,245,0.18)', mx: 'auto', mb: 1.5 }} />
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(247,247,245,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', px: 1, mb: 1 }}>
              Todas as seções
            </Typography>
            {NAV_GROUPS.map(group => {
              const visibleTabs = group.tabs.filter(idx => {
                const it = navItems[idx]
                if (!it) return false
                if (perms.hiddenTabs.includes(idx)) return false
                if (it.hidden) return false
                return true
              })
              if (visibleTabs.length === 0) return null
              return (
                <Box key={group.key} sx={{ mb: 1.2 }}>
                  <Typography sx={{ fontSize: '0.5rem', fontWeight: 700, color: 'rgba(247,247,245,0.3)', textTransform: 'uppercase', letterSpacing: '0.12em', px: 1, mb: 0.6 }}>
                    {group.label}
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0.8 }}>
                    {visibleTabs.map(idx => {
                      const { label, icon, highlight } = navItems[idx]
                      const selected = tab === idx
                      const isHighlight = !!(highlight as boolean | undefined)
                      return (
                        <Box key={idx} onClick={() => { setTab(idx); setMoreOpen(false) }}
                          sx={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
                            py: 1.3, borderRadius: 2.5, cursor: 'pointer',
                            bgcolor: selected ? 'rgba(255,122,0,0.12)' : 'rgba(247,247,245,0.03)',
                            border: `1px solid ${selected ? 'rgba(255,122,0,0.4)' : isHighlight ? 'rgba(255,122,0,0.25)' : 'rgba(247,247,245,0.06)'}`,
                            transition: 'transform 0.12s, background-color 0.15s',
                            '&:active': { transform: 'scale(0.94)' },
                            '& .MuiSvgIcon-root': { fontSize: '1.45rem', color: selected ? DS.accent : 'rgba(247,247,245,0.62)' },
                          }}>
                          {icon}
                          <Typography sx={{ fontSize: '0.54rem', fontWeight: 700, color: selected ? DS.accent : 'rgba(247,247,245,0.72)', textAlign: 'center', lineHeight: 1.1 }}>
                            {label}
                          </Typography>
                        </Box>
                      )
                    })}
                  </Box>
                </Box>
              )
            })}
          </Drawer>
        </Box>

        {/* ── Command Bar (⌘K) ──────────────────────────── */}
        <Suspense fallback={null}>
          <CommandBar
            open={cmdOpen}
            onClose={() => setCmdOpen(false)}
            items={allItems}
            states={states}
            allClients={allClients}
            currentUser={currentUser}
            onTabChange={(t) => { setTab(t); setCmdOpen(false) }}
            onStatusChange={setStatus}
            onOpenReport={() => { setReportInitialClient(undefined); setReportOpen(true); setCmdOpen(false) }}
            onOpenReportClient={(name) => { setReportInitialClient(name); setReportOpen(true); setCmdOpen(false) }}
          />
        </Suspense>

        {/* ── Relatório Mensal ─────────────────────────── */}
        <MonthlyReportModal
          open={reportOpen}
          onClose={() => { setReportOpen(false); setReportInitialClient(undefined) }}
          items={itensPostagem}
          states={states}
          allClients={allClients}
          clientPhones={clientPhones}
          now={now}
          initialClient={reportInitialClient}
        />

        {/* ── Relatório Visual WhatsApp ─────────────────── */}
        <Suspense fallback={null}>
          <WhatsAppReportCard
            open={waReportOpen}
            onClose={() => setWaReportOpen(false)}
            items={itensPostagem}
            states={states}
            allClients={allClients}
            clientPhones={clientPhones}
            now={now}
          />
        </Suspense>

        {/* ── ClientFocusModal ─────────────────────────── */}
        <ClientFocusModal
          client={focusClient ? (cadastro.find(c => c.name === focusClient) ?? null) : null}
          items={allItems}
          states={states}
          clientFolders={clientFolders}
          clientColors={clientColors}
          onClose={() => setFocusClient(null)}
          onStatusChange={setStatus}
          onUpdate={updateItem}
          onDelete={deleteItem}
          onEdit={editItem}
          onDuplicate={duplicateItem}
          now={now}
          currentUser={currentUser ?? ''}
        />

        {/* Agente de IA (robô flutuante) e Scale AI saíram do painel em 2026-09-29. */}

        {/* ── Alerta: cliente reprovou criativo ────────────── */}
        {clientNotifs.map((n, i) => (
          <Snackbar
            key={n.id}
            open
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            sx={{ top: `${72 + i * 64}px !important` }}
            onClose={() => setClientNotifs(prev => prev.filter(p => p.id !== n.id))}
            autoHideDuration={12000}
          >
            <Alert
              severity="error"
              variant="filled"
              onClose={() => setClientNotifs(prev => prev.filter(p => p.id !== n.id))}
              action={
                <Button size="small" color="inherit" sx={{ fontWeight: 700, fontSize: '0.68rem' }}
                  onClick={() => { setTab(3); setClientNotifs(prev => prev.filter(p => p.id !== n.id)) }}>
                  Ver Kanban
                </Button>
              }
              sx={{ fontSize: '0.75rem', alignItems: 'center' }}
            >
              ⚠ Cliente reprovou: <strong>{n.title}</strong>
            </Alert>
          </Snackbar>
        ))}

        {/* ── Prompt de notificação ─────────────────────── */}
        <Snackbar
          open={showNotifPrompt}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          sx={{ top: '72px !important' }}
        >
          <Alert
            severity="info"
            icon={<NotificationsActiveIcon fontSize="small" />}
            action={
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Button size="small" color="inherit" onClick={() => setShowNotifPrompt(false)}>Agora não</Button>
                <Button
                  size="small" variant="contained" color="primary"
                  onClick={() => {
                    Notification.requestPermission().then(p => {
                      setNotifPermission(p)
                      setShowNotifPrompt(false)
                      if (p === 'granted') {
                        // Dispara uma notificação de boas-vindas imediatamente
                        setTimeout(() => {
                          new Notification('🔔 DS HUB — notificações ativas!', {
                            body: 'Você receberá um resumo personalizado todo dia às 7h.',
                            icon: '/logo.png',
                            tag: 'ds-hub-welcome',
                          })
                        }, 1000)
                      }
                    })
                  }}
                  sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                >
                  Ativar
                </Button>
              </Box>
            }
            sx={{ fontSize: '0.72rem', alignItems: 'center' }}
          >
            {currentUser
              ? `Ativar resumo diário às 7h, ${currentUser.charAt(0).toUpperCase() + currentUser.slice(1)}?`
              : 'Ativar notificações diárias às 7h?'
            }
          </Alert>
        </Snackbar>

        {/* ── WhatsApp alert: aprovação/reprovação do cliente ── */}
        <Snackbar
          open={!!waAlert}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={() => setWaAlert(null)}
          autoHideDuration={18000}
          sx={{ bottom: { xs: 80, md: 24 } }}
        >
          <Alert
            onClose={() => setWaAlert(null)}
            severity="info"
            icon={false}
            sx={{
              bgcolor: `${waAlert?.color ?? DS.green}14`,
              border: `1.5px solid ${waAlert?.color ?? DS.green}40`,
              color: waAlert?.color,
              fontWeight: 700,
              fontSize: '0.78rem',
              alignItems: 'center',
              '.MuiAlert-message': { display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' },
            }}
            action={
              <Button
                size="small"
                onClick={() => { window.open(waAlert?.waUrl, '_blank', 'noopener,noreferrer'); setWaAlert(null) }}
                sx={{
                  fontWeight: 800, fontSize: '0.68rem', py: 0.4, px: 1.2,
                  bgcolor: `${waAlert?.color ?? DS.green}20`,
                  color: waAlert?.color,
                  border: `1px solid ${waAlert?.color ?? DS.green}40`,
                  borderRadius: 1.5,
                  '&:hover': { bgcolor: `${waAlert?.color ?? DS.green}32` },
                }}
              >
                {waAlert?.label}
              </Button>
            }
          >
            {waAlert?.color === DS.red ? '⚠ Cliente reprovou um conteúdo' : '✅ Cliente aprovou um conteúdo!'}
          </Alert>
        </Snackbar>

        {/* ── Overlay: criativo auto-detectado ─────────────── */}
        {autoDetectedNotif && (
          <Box sx={{
            position: 'fixed', inset: 0, zIndex: 3000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            p: 2,
            bgcolor: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(12px)',
            '@keyframes popIn': {
              '0%': { transform: 'scale(0.85)', opacity: 0 },
              '60%': { transform: 'scale(1.03)' },
              '100%': { transform: 'scale(1)', opacity: 1 },
            },
          }}>
            <Box sx={{
              width: '100%', maxWidth: 440, borderRadius: '24px',
              background: 'rgba(8,8,8,0.98)', backdropFilter: 'blur(40px)',
              border: autoDetectedNotif.shareWarning ? '1.5px solid rgba(255,170,0,0.45)' : '1.5px solid rgba(32,216,120,0.35)',
              boxShadow: autoDetectedNotif.shareWarning
                ? '0 0 60px rgba(255,170,0,0.15), 0 32px 80px rgba(0,0,0,0.8)'
                : '0 0 60px rgba(32,216,120,0.18), 0 32px 80px rgba(0,0,0,0.8)',
              overflow: 'hidden',
              animation: 'popIn 0.4s cubic-bezier(0.16,1,0.3,1) both',
            }}>
              {/* Único motivo de interromper: o Drive está privado e a prévia da
                  revisão não vai abrir. Fora isso o vídeo segue sozinho. */}
              <Box sx={{ px: 3, pt: 2.5, pb: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{
                        width: 48, height: 48, borderRadius: '14px', flexShrink: 0,
                        background: 'rgba(255,170,0,0.12)', border: '1.5px solid rgba(255,170,0,0.35)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.6rem',
                      }}>⚠</Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.62rem', fontWeight: 700, color: DS.amber, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                          Verificar compartilhamento
                        </Typography>
                        <Typography sx={{ fontSize: '1rem', fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
                          {autoDetectedNotif.clientName}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ px: 1.5, py: 1.2, borderRadius: '12px', bgcolor: 'rgba(247,247,245,0.04)', border: '1px solid rgba(247,247,245,0.07)' }}>
                      <Typography sx={{ fontSize: '0.62rem', color: 'rgba(247,247,245,0.35)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.4 }}>Conteúdo</Typography>
                      <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'rgba(247,247,245,0.9)', lineHeight: 1.3 }} noWrap>
                        {autoDetectedNotif.itemName}
                      </Typography>
                    </Box>

                    <Box sx={{ px: 1.5, py: 1.2, borderRadius: '12px', bgcolor: 'rgba(255,170,0,0.06)', border: '1px solid rgba(255,170,0,0.2)' }}>
                      <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.6)', lineHeight: 1.6 }}>
                        O vídeo no Drive parece estar <strong>privado</strong>. Quem abrir o link da revisão
                        pelo WhatsApp verá "Acesso negado" no lugar da prévia.
                        <br />Abra o Drive e mude para <strong>"Qualquer pessoa com o link"</strong>.
                      </Typography>
                    </Box>

                    {autoDetectedNotif.driveUrl && (
                      <Box
                        component="a"
                        href={autoDetectedNotif.driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1,
                          py: 1.2, borderRadius: '12px', cursor: 'pointer', textDecoration: 'none',
                          background: 'rgba(255,170,0,0.12)', border: '1.5px solid rgba(255,170,0,0.35)',
                          color: DS.amber, fontSize: '0.82rem', fontWeight: 800,
                          transition: 'all 0.2s',
                          '&:hover': { background: 'rgba(255,170,0,0.22)', transform: 'translateY(-1px)' },
                        }}
                      >
                        📂 Abrir no Drive para compartilhar
                      </Box>
                    )}

                    <Box
                      {...clickable(() => handleSendToReviewNow(autoDetectedNotif.itemId, autoDetectedNotif.clientName))}
                      sx={{
                        py: 1.1, borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                        bgcolor: 'rgba(32,216,120,0.08)', border: '1px solid rgba(32,216,120,0.25)',
                        color: DS.green, fontSize: '0.75rem', fontWeight: 700,
                        transition: 'all 0.2s', userSelect: 'none',
                        '&:hover': { bgcolor: 'rgba(32,216,120,0.16)' },
                      }}
                    >
                      Mandar pra revisão mesmo assim
                    </Box>

                    <Box
                      onClick={() => setAutoDetectedNotif(null)}
                      sx={{
                        py: 0.9, borderRadius: '10px', cursor: 'pointer', textAlign: 'center',
                        bgcolor: 'rgba(247,247,245,0.04)', border: '1px solid rgba(247,247,245,0.08)',
                        color: 'rgba(247,247,245,0.3)', fontSize: '0.65rem', fontWeight: 700,
                        transition: 'all 0.2s', userSelect: 'none',
                        '&:hover': { bgcolor: 'rgba(239,68,68,0.1)', color: DS.red, borderColor: 'rgba(239,68,68,0.2)' },
                      }}
                    >
                      ✕ Cancelar
                    </Box>
              </Box>
            </Box>
          </Box>
        )}

        {/* ── Badge flutuante: lembretes pendentes ──────────── */}
        {currentUser && pendingReminders.length > 0 && (
          <Chip
            label={`⏰ ${pendingReminders.length} sem aprovação`}
            onClick={() => setRemindersDialogOpen(true)}
            size="small"
            sx={{
              position: 'fixed',
              bottom: { xs: 76, md: 24 },
              right: 16,
              zIndex: 1400,
              bgcolor: 'rgba(255,122,0,0.12)',
              border: '1px solid rgba(255,122,0,0.4)',
              color: DS.accent,
              fontWeight: 700,
              fontSize: '0.68rem',
              cursor: 'pointer',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 4px 20px rgba(255,122,0,0.2), 0 2px 8px rgba(0,0,0,0.5)',
              height: 30,
              transition: 'all 0.2s ease',
              '@keyframes reminderGlow': {
                '0%, 100%': { boxShadow: '0 4px 20px rgba(255,122,0,0.2), 0 2px 8px rgba(0,0,0,0.5)' },
                '50%':       { boxShadow: '0 4px 28px rgba(255,122,0,0.42), 0 2px 8px rgba(0,0,0,0.5)' },
              },
              animation: 'none',
              '&:hover': { bgcolor: 'rgba(255,122,0,0.22)', transform: 'translateY(-1px)' },
            }}
          />
        )}

        {/* ── Dialog: lembretes automáticos ─────────────────── */}
        <Dialog
          open={remindersDialogOpen}
          onClose={() => setRemindersDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          slotProps={{
            paper: {
              sx: {
                background: 'rgba(11,11,11,0.97)',
                backdropFilter: 'blur(40px)',
                border: '1px solid rgba(247,247,245,0.07)',
                borderRadius: '20px',
                maxHeight: '80vh',
              },
            },
          }}
        >
          <DialogTitle sx={{ pb: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>⏰ Clientes aguardando aprovação</Typography>
                <Typography sx={{ fontSize: '0.7rem', color: 'rgba(247,247,245,0.38)', mt: 0.3 }}>
                  {pendingReminders.length} conteúdo{pendingReminders.length !== 1 ? 's' : ''} sem resposta há mais de 2 dias
                </Typography>
              </Box>
              <IconButton size="small" onClick={() => setRemindersDialogOpen(false)} sx={{ color: 'rgba(247,247,245,0.3)', '&:hover': { color: '#fff' }, mt: -0.5 }}>
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent sx={{
            pt: 1.5, pb: 0,
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(247,247,245,0.16)', borderRadius: 2 },
          }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.7 }}>
              {pendingReminders.map((r, i) => (
                <Box key={r.itemId}>
                  {(i === 0 || pendingReminders[i - 1].clientName !== r.clientName) && (
                    <Typography sx={{
                      fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase',
                      letterSpacing: '0.09em', color: 'primary.main',
                      mb: 0.5, mt: i === 0 ? 0 : 1.2,
                    }}>
                      {r.clientName}
                    </Typography>
                  )}
                  <Box sx={{
                    display: 'flex', alignItems: 'center', gap: 1.2,
                    px: 1.5, py: 0.9, borderRadius: '10px',
                    bgcolor: 'rgba(247,247,245,0.03)',
                    border: '1px solid rgba(247,247,245,0.06)',
                    transition: 'all 0.2s',
                    '&:hover': { bgcolor: 'rgba(247,247,245,0.05)', borderColor: 'rgba(255,122,0,0.2)' },
                  }}>
                    <Typography noWrap sx={{ flex: 1, fontSize: '0.78rem', fontWeight: 600, color: 'rgba(247,247,245,0.86)' }}>
                      {r.title}
                    </Typography>
                    <Chip
                      label={`${r.daysSince}d`}
                      size="small"
                      sx={{
                        height: 20, fontSize: '0.6rem', fontWeight: 700, flexShrink: 0,
                        bgcolor: r.daysSince >= 5 ? 'rgba(239,68,68,0.12)' : r.daysSince >= 3 ? 'rgba(255,181,46,0.1)' : 'rgba(255,122,0,0.1)',
                        color:   r.daysSince >= 5 ? DS.red              : r.daysSince >= 3 ? DS.amber             : DS.accent,
                        border: `1px solid ${r.daysSince >= 5 ? 'rgba(239,68,68,0.3)' : r.daysSince >= 3 ? 'rgba(255,181,46,0.28)' : 'rgba(255,122,0,0.28)'}`,
                      }}
                    />
                    <Button
                      size="small"
                      startIcon={<WhatsAppIcon sx={{ fontSize: '13px !important' }} />}
                      onClick={() => handleSendReminderFor(r.itemId, r.clientName)}
                      sx={{
                        flexShrink: 0, fontSize: '0.65rem', fontWeight: 700,
                        height: 26, py: 0, px: 1.2, borderRadius: '8px',
                        bgcolor: 'rgba(37,211,102,0.1)',
                        color: BRAND.whatsapp,
                        border: '1px solid rgba(37,211,102,0.25)',
                        '&:hover': { bgcolor: 'rgba(37,211,102,0.2)' },
                      }}
                    >
                      Enviar
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
            <Box sx={{ height: 10 }} />
          </DialogContent>

          <DialogActions sx={{ px: 2.5, pb: 2, pt: 1.2, borderTop: '1px solid rgba(247,247,245,0.06)', gap: 1 }}>
            <Typography sx={{ flex: 1, fontSize: '0.6rem', color: 'rgba(247,247,245,0.24)' }}>
              Após enviar, o item desaparece por 24h
            </Typography>
            <Button
              size="small"
              onClick={() => setRemindersDialogOpen(false)}
              sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.4)', borderRadius: '10px' }}
            >
              Fechar
            </Button>
          </DialogActions>
        </Dialog>

        {/* ── Popover: notificações de handoff da equipe ──────── */}
        <Popover
          open={handoffsOpen}
          anchorEl={handoffsAnchorRef.current}
          onClose={() => setHandoffsOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{
            paper: {
              sx: {
                background: 'rgba(11,11,11,0.97)',
                backdropFilter: 'blur(40px)',
                border: '1px solid rgba(247,247,245,0.08)',
                borderRadius: '16px',
                boxShadow: '0 16px 60px rgba(0,0,0,0.7)',
                width: 320,
                maxHeight: 420,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              },
            },
          }}
        >
          {/* Header */}
          <Box sx={{
            px: 2, py: 1.4, borderBottom: '1px solid rgba(247,247,245,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: '#fff' }}>
              Notificações da equipe
            </Typography>
            {(() => {
              const unread = handoffs.filter(n => n.to === currentUser && !n.readBy.includes(currentUser ?? ''))
              return unread.length > 0 ? (
                <Button
                  size="small"
                  onClick={() => {
                    const user = currentUser ?? ''
                    setHandoffs(prev => {
                      const updated = prev.map(n =>
                        n.to === user && !n.readBy.includes(user)
                          ? { ...n, readBy: [...n.readBy, user] }
                          : n
                      )
                      localStorage.setItem('sm_handoffs', JSON.stringify(updated))
                      return updated
                    })
                  }}
                  sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.35)', textTransform: 'none', p: 0, minWidth: 0, '&:hover': { color: DS.accent } }}
                >
                  Marcar todas como lidas
                </Button>
              ) : null
            })()}
          </Box>

          {/* Lista */}
          <Box sx={{
            flex: 1, overflowY: 'auto',
            scrollbarWidth: 'thin', scrollbarColor: 'rgba(247,247,245,0.16) transparent',
            '&::-webkit-scrollbar': { width: 3 },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(247,247,245,0.16)', borderRadius: 2 },
          }}>
            {(() => {
              const mine = handoffs
                .filter(n => n.to === currentUser)
                .sort((a, b) => b.ts - a.ts)
              if (!mine.length) {
                return (
                  <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '1.4rem', mb: 0.5 }}>🔔</Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.3)' }}>
                      Nenhuma notificação ainda
                    </Typography>
                  </Box>
                )
              }
              return mine.map(n => {
                const isUnread = !n.readBy.includes(currentUser ?? '')
                const cfg = STATUS_CONFIG[n.newStatus]
                const isImp = n.kind === 'impediment'
                const byUser = NAME_MAP[n.by as keyof typeof NAME_MAP]
                const elapsed = Date.now() - n.ts
                const mins = Math.floor(elapsed / 60000)
                const hours = Math.floor(elapsed / 3600000)
                const days = Math.floor(elapsed / 86400000)
                const ago = days > 0 ? `${days}d` : hours > 0 ? `${hours}h` : mins > 0 ? `${mins}m` : 'agora'
                return (
                  <Box
                    key={n.id}
                    sx={{
                      px: 2, py: 1.2,
                      borderBottom: '1px solid rgba(247,247,245,0.04)',
                      bgcolor: isUnread ? 'rgba(255,122,0,0.04)' : 'transparent',
                      display: 'flex', gap: 1.2, alignItems: 'flex-start',
                      cursor: 'default',
                      '&:hover': { bgcolor: 'rgba(247,247,245,0.03)' },
                      transition: 'background 0.15s',
                    }}
                  >
                    {/* Dot não lido */}
                    <Box sx={{
                      width: 6, height: 6, borderRadius: '50%', flexShrink: 0, mt: 0.7,
                      bgcolor: isUnread ? DS.accent : 'transparent',
                      boxShadow: isUnread ? '0 0 6px rgba(255,122,0,0.6)' : 'none',
                    }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, mb: 0.3 }}>
                        <Box sx={{
                          px: 0.8, py: 0.15, borderRadius: '6px', fontSize: '0.58rem', fontWeight: 700,
                          bgcolor: isImp ? `${DS.amber}18` : `${cfg.color}18`,
                          color: isImp ? DS.amber : cfg.color,
                          border: `1px solid ${isImp ? `${DS.amber}35` : `${cfg.color}35`}`,
                        }}>
                          {isImp ? '🚩 Impedimento' : `${cfg.emoji} ${cfg.shortLabel}`}
                        </Box>
                        <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.25)', ml: 'auto' }}>
                          {ago}
                        </Typography>
                      </Box>
                      <Typography noWrap sx={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(247,247,245,0.85)' }}>
                        {n.itemTitle || `Item #${n.itemId}`}
                      </Typography>
                      <Typography sx={{ fontSize: '0.62rem', color: 'rgba(247,247,245,0.38)', mt: 0.15 }}>
                        {n.clientName} · por {n.by}
                      </Typography>
                      {isImp && n.note && (
                        <Typography sx={{ mt: 0.35, fontSize: '0.64rem', fontWeight: 600, color: DS.amber, lineHeight: 1.35 }}>
                          “{n.note}”
                        </Typography>
                      )}
                    </Box>
                    {/* Botão dispensar */}
                    {isUnread && (
                      <Box
                        onClick={() => {
                          const user = currentUser ?? ''
                          setHandoffs(prev => {
                            const updated = prev.map(h =>
                              h.id === n.id ? { ...h, readBy: [...h.readBy, user] } : h
                            )
                            localStorage.setItem('sm_handoffs', JSON.stringify(updated))
                            return updated
                          })
                        }}
                        sx={{
                          flexShrink: 0, width: 20, height: 20, borderRadius: '6px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          bgcolor: 'rgba(247,247,245,0.05)', cursor: 'pointer',
                          color: 'rgba(247,247,245,0.3)', fontSize: '0.65rem',
                          '&:hover': { bgcolor: 'rgba(247,247,245,0.1)', color: '#fff' },
                          transition: 'all 0.15s', mt: 0.25,
                        }}
                        title="Marcar como lida"
                      >
                        ✓
                      </Box>
                    )}
                  </Box>
                )
              })
            })()}
          </Box>
        </Popover>

        {/* ── Dialog: envio para grupo WhatsApp ─────────────── */}
        {groupSendDialog && (() => {
          const { groupUrl, message, clientName } = groupSendDialog
          return (
            <Box sx={{
              position: 'fixed', inset: 0, zIndex: 2000,
              bgcolor: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
            }} onClick={() => setGroupSendDialog(null)}>
              <Box onClick={e => e.stopPropagation()} sx={{
                width: '100%', maxWidth: 480, borderRadius: '20px',
                bgcolor: 'rgba(11,11,11,0.97)', backdropFilter: 'blur(40px)',
                border: '1px solid rgba(247,247,245,0.08)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
                overflow: 'hidden',
              }}>
                {/* Header */}
                <Box sx={{ px: 2.5, pt: 2.2, pb: 1.5, borderBottom: '1px solid rgba(247,247,245,0.06)', display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <Box sx={{ fontSize: '1.4rem', lineHeight: 1 }}>💬</Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff', lineHeight: 1 }}>Enviar para grupo</Typography>
                    <Typography sx={{ fontSize: '0.62rem', color: 'rgba(247,247,245,0.4)', mt: 0.3 }}>{clientName}</Typography>
                  </Box>
                  <Box onClick={() => setGroupSendDialog(null)} sx={{ cursor: 'pointer', color: 'rgba(247,247,245,0.3)', fontSize: '1.1rem', lineHeight: 1, px: 0.5, '&:hover': { color: '#fff' } }}>✕</Box>
                </Box>

                {/* Mensagem preview */}
                <Box sx={{ px: 2.5, py: 1.8 }}>
                  <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(247,247,245,0.3)', mb: 0.8 }}>Mensagem</Typography>
                  <Box sx={{
                    px: 1.5, py: 1.2, borderRadius: '12px',
                    bgcolor: 'rgba(247,247,245,0.04)', border: '1px solid rgba(247,247,245,0.07)',
                    maxHeight: 180, overflowY: 'auto',
                    scrollbarWidth: 'thin', scrollbarColor: 'rgba(247,247,245,0.16) transparent',
                  }}>
                    <Typography sx={{ fontSize: '0.7rem', color: 'rgba(247,247,245,0.78)', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {message}
                    </Typography>
                  </Box>

                  <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.3)', mt: 1.2, textAlign: 'center' }}>
                    Copie a mensagem e cole no grupo com <Box component="kbd" sx={{ px: 0.6, py: 0.1, borderRadius: '4px', bgcolor: 'rgba(247,247,245,0.1)', fontSize: '0.62rem', fontFamily: 'monospace' }}>Ctrl+V</Box>
                  </Typography>
                </Box>

                {/* Botões */}
                <Box sx={{ px: 2.5, pb: 2.5, display: 'flex', gap: 1 }}>
                  <Button fullWidth variant="outlined" onClick={async () => {
                    await navigator.clipboard.writeText(message).catch(() => {})
                    setGroupMsgCopied(true)
                    setTimeout(() => setGroupMsgCopied(false), 3000)
                  }} sx={{
                    height: 42, fontSize: '0.72rem', fontWeight: 700, borderRadius: '10px',
                    borderColor: groupMsgCopied ? 'rgba(32,216,120,0.5)' : 'rgba(247,247,245,0.15)',
                    color: groupMsgCopied ? DS.green : 'rgba(247,247,245,0.7)',
                    bgcolor: groupMsgCopied ? 'rgba(32,216,120,0.08)' : 'transparent',
                    transition: 'all 0.2s',
                    '&:hover': { borderColor: groupMsgCopied ? 'rgba(32,216,120,0.6)' : 'rgba(247,247,245,0.3)', bgcolor: groupMsgCopied ? 'rgba(32,216,120,0.12)' : 'rgba(247,247,245,0.04)' },
                  }}>
                    {groupMsgCopied ? '✓ Copiado!' : '📋 Copiar mensagem'}
                  </Button>
                  <Button fullWidth variant="contained" onClick={async () => {
                    await navigator.clipboard.writeText(message).catch(() => {})
                    window.open(groupUrl, '_blank', 'noopener,noreferrer')
                    setGroupSendDialog(null)
                    setGroupMsgCopied(false)
                    setSnack({ msg: `💬 Grupo aberto — cole a mensagem (Ctrl+V)`, severity: 'success' })
                  }} sx={{
                    height: 42, fontSize: '0.72rem', fontWeight: 800, borderRadius: '10px',
                    background: `linear-gradient(135deg, ${BRAND.whatsapp}, ${BRAND.whatsappDark})`,
                    color: '#fff',
                    boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
                    '&:hover': { filter: 'brightness(1.08)', transform: 'translateY(-1px)' },
                  }}>
                    💬 Abrir grupo
                  </Button>
                </Box>
              </Box>
            </Box>
          )
        })()}
      </Box>
      )}
    </ThemeProvider>
  )
}

