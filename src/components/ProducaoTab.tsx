import { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import {
  DndContext, DragOverlay, PointerSensor, TouchSensor,
  useSensor, useSensors, useDroppable, useDraggable,
  type DragEndEvent, type DragStartEvent,
  closestCenter, pointerWithin,
  type CollisionDetection,
} from '@dnd-kit/core'
import {
  useSortable, SortableContext, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { snapCenterToCursor } from '@dnd-kit/modifiers'
import {
  Box, Typography, Paper, Chip, Tooltip, Badge, Menu,
  Button, TextField, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  ToggleButtonGroup, ToggleButton, IconButton, Drawer, Autocomplete, Portal, Snackbar, Alert, Popover, useMediaQuery,
} from '@mui/material'
import ContentCard from './ContentCard'
import EditItemDialog from './EditItemDialog'
import { shouldShowDelivery } from '../lib/cardDate'
import PlanejamentoDialog from './PlanejamentoDialog'
import FilterListIcon from '@mui/icons-material/FilterList'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'
import AddIcon from '@mui/icons-material/Add'
import SendIcon from '@mui/icons-material/Send'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import SortIcon from '@mui/icons-material/Sort'
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline'
import SearchIcon from '@mui/icons-material/Search'
import ViewListIcon from '@mui/icons-material/ViewList'
import GridViewIcon from '@mui/icons-material/GridView'
import GroupsIcon from '@mui/icons-material/Groups'
import { podeMover } from '../lib/fluxo'
import type { Client, ContentItem, ContentType, ItemEditPatch, ItemState, RoteiroStatus, Status } from '../types'
import { STATUS_CONFIG, isOpenStatus, isPreClientStatus, statusRank, STATUS_ORDER } from '../types'
import { clickable } from '../shared/a11y'
import { BRAND, DS, typeColor, ctaGradient } from '../theme'
import { TIPOS_CRIACAO } from '../lib/padraoEditorial'
import { useEsteira } from './producao/useEsteira'
import { linkDoMaterial } from '../lib/linkMaterial'
import { loadUploadTasks, type UploadTask } from './EditorMode'
import { syncToCloud, forceSync, onSyncStatus } from '../lib/storage'
import { carregarCarteira } from '../lib/planejamentoMes'
import { nomeDoCliente, resolverCliente } from '../lib/clientes'
import { clienteForaDoPainel } from '../lib/clientesDesativados'
import { ehApenasEntrega } from '../lib/finalidade'
import EntreguesDoMesDialog, { useEntreguesDoMes } from './producao/EntreguesDoMesDialog'
import { NAME_MAP } from '../lib/users'
import { cargoDe, donoDoCard, isIsolado, isSocio, membrosDoCargo } from '../lib/access'
import { cardEhDoEncarregado, chaveDoEncarregado, chavesDoGrupo, encarregadoDoPerfil, EVENTO_EQUIPE, listaGrupos, nomeDoResponsavel, responsaveisDaArea } from '../lib/equipeProducao'
import { useEquipe } from '../lib/useEquipe'
import EquipeProducaoDialog from './producao/EquipeProducaoDialog'
import DriveVideoInbox from './DriveVideoInbox'
import DriveInboxDrawer from './DriveInboxDrawer'
import AutomationHealthPanel from './AutomationHealthPanel'
import ProblemsPanel from './ProblemsPanel'
import { computeProductionIssues, type ProductionIssue } from '../lib/productionIssues'
import LinkVideoDialog from './LinkVideoDialog'
import InboxIcon from '@mui/icons-material/MoveToInbox'
import { useDriveInbox, type DriveVideo } from '../lib/useDriveInbox'
import { getCardPreview, upsertMediaLink, removeMediaLinkForFile } from '../lib/mediaLinks'
import { useMediaLinks } from '../lib/useMediaLinks'
import { useReadyAutomation } from '../lib/useReadyAutomation'
import { useViewerEvents, shortPlatform, type ViewerSummary } from '../lib/useViewerEvents'
import { justArrived, ARRIVAL_DURATION_MS } from '../lib/cardPulse'
import { useReadyEsteira, mirrorFile } from '../lib/useReadyEsteira'
import {
  runReadyAutomation, getReadyState, patchReadyState, clearReadyState, isLocked,
  validateMediaPreview, isStalePhase, PHASE_MESSAGE,
  type ReadyAutomationState, type DriveFilesResponse,
} from '../lib/readyAutomation'
import { buildExportName, exportCodeFor, driveViewUrlFor, acceptForContentType, isAcceptedFile, type DriveFile } from '../lib/videoMatch'
import ReadyPickerDialog from './ReadyPickerDialog'
import ReviewModal from './ReviewModal'
import CircularProgress from '@mui/material/CircularProgress'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import RadarIcon from '@mui/icons-material/Radar'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import {
  markFileIgnored, markFileLinked, remindFileLater, restoreIgnoredFile, dismissFiles,
} from '../lib/driveInbox'
import RoteirosBoard from './producao/RoteirosBoard'
import MiniKanban from './producao/MiniKanban'
import PaineisBar, { type PainelSelecionado } from './producao/PaineisBar'
import {
  atribuirCards, carregarAtribuicoes, carregarPaineis, contarPorPainel, criarPainel,
  editarPainel, editorDoCard, painelDoCard, paineisDaArea, removerPainel, reordenarPainel, salvarMudancaAtribuicoes, EVENTO_ATRIBUICOES,
  salvarPaineis, semearPadrao, type Atribuicoes, type PainelArea, type PaineisStore,
} from '../lib/paineis'
import {
  ALL_TYPES, MONTH_NAMES_ROT, ROT_COLOR, ROTEIRO_STATUS_CFG, ROTEIRO_STATUS_FLOW,
  col, toLocalDateInput, type ColDef,
} from './producao/shared'

// ── Column definitions ────────────────────────────────────

// Fluxo enxuto da produção (2026-07-27): a coluna "Pronto" (8) saiu. O gatilho
// da esteira deixou de ser "arrastar para Pronto" e passou a ser "card em
// Produção + arquivo detectado na pasta Publicar" → move sozinho para Revisão.
// No board de Vídeo o editor vai até Ajuste; as colunas posteriores são parte
// do fluxo de Social Media e não aparecem aqui.
/* O board do editor termina em "Pronto p/ enviar", não em "Revisão interna".
   Desde 2026-09-01 um Reel finalizado vai direto para o status 3 (`destinoDaEntrega`),
   então a coluna 2 aqui deixou de receber qualquer coisa — e o editor via o próprio
   trabalho DESAPARECER do quadro assim que terminava, porque o destino não era
   coluna deste board. Agora ele vê onde a peça foi parar.

   Trocar (em vez de somar) é seguro porque este board é só `Reel`
   (`videoFilter`) e Reel sempre entrega em 3. Os poucos Reels que ficaram
   parados em 2 de antes da mudança continuam visíveis: o board Social também
   tem a coluna 2 e não filtra por tipo. */
// Esteira única (2026-09-28): os boards são VISÕES do mesmo card. Vídeo, Design
// e Feed mostram a PRODUÇÃO (até o Aprovado da revisão); a Programação (antigo
// Social) pega do Aprovado em diante — sem criar card novo. Regra de quem move
// o quê: lib/fluxo.ts.
const PRODUCAO_COLS = [0, 1, 2, 6, 3] as Status[]
const VIDEO_COLS: ColDef[]  = PRODUCAO_COLS.map(col)
const DESIGN_COLS: ColDef[] = PRODUCAO_COLS.map(col)
const FEED_COLS: ColDef[]   = PRODUCAO_COLS.map(col)
// "Ajuste" (6) abre a Programação (2026-09-29): é a MESMA coluna do Ajuste da
// Produção — o board filtra por status, então o card é um só e aparece nos dois.
// Mandar para Ajuste daqui devolve o trabalho para quem produz, sem duplicar.
const SOCIAL_COLS: ColDef[] = ([6, 3, 4, 5, 9, 7] as Status[]).map(col)

// Reels destacam com DS orange; demais tipos são neutros
const TYPE_COLOR: Record<string, string> = {
  Post: '#888', Reel: DS.accent, Story: '#888', Carrossel: '#888', Feed: '#888',
}

const TYPE_EMOJI: Record<string, string> = {
  Post: '🖼', Reel: '🎬', Story: '⭐', Carrossel: '🗂', Feed: '📸',
}



// ─────────────────────────────────────────────────────────────

const BOARDS = [
  { label: 'Vídeo',    emoji: '🎬', color: DS.orangeDim, cols: VIDEO_COLS,  key: 'vid', desc: 'Reels e Stories — produção audiovisual' },
  { label: 'Design',   emoji: '🎨', color: DS.purpleSoft, cols: DESIGN_COLS, key: 'des', desc: 'Posts, Carrosseis e Feed — criação visual' },
  { label: 'Feed',     emoji: '📸', color: DS.cyan, cols: FEED_COLS,   key: 'fed', desc: 'Fotos e imagens da empresa' },
  { label: 'Programação', emoji: '🗓', color: DS.green, cols: SOCIAL_COLS, key: 'soc', desc: 'Aprovados na revisão — cliente, programação e publicação' },
  { label: 'Roteiros', emoji: '📝', color: DS.pink, cols: [],          key: 'rot', desc: 'Scripts e links para todos os colaboradores' },
  { label: 'Inbox',    emoji: '📥', color: DS.accent, cols: [],          key: 'drv', desc: 'Vídeos exportados → WhatsApp automático' },
]

// Board correspondente à "área" de cada colaborador (badge "Minha área")
const USER_AREA_BOARD: Record<string, string> = {
  kaique: 'vid', emanuelly: 'vid', jhones: 'des', kerges: 'rot', arthur: 'soc', robson: 'soc',
}

// ── Props ─────────────────────────────────────────────────

interface Props {
  items: ContentItem[]
  states: Record<number, ItemState>
  onStatusChange: (id: number, s: Status) => void
  onDelete?: (id: number) => void
  onEdit?: (id: number, patch: ItemEditPatch) => void
  onUpdateState?: (id: number, patch: Partial<ItemState>) => void
  onAddItem?: (clientName: string, title: string, type: ContentType, date: Date, status: Status, responsible?: string, notes?: string, footageLink?: string, roteiroLink?: string, deliveryDate?: number, horaPostagem?: string, apenasEntrega?: boolean) => number | void
  onDuplicate?: (id: number) => void
  allClients?: Client[]
  onSendToClient?: (itemId: number, clientName: string, isTraffic?: boolean) => void
  onSendToReview?: (itemId: number, clientName: string) => void
  onAutoDetected?: (info: { itemId: number; clientName: string; itemName: string; videoName: string; driveUrl: string }) => void
  /** Abre a revisão no WhatsApp; recebe a aba reservada no gesto do arraste. */
  onReviewNotify?: (itemId: number, clientName: string, reservedTab?: Window | null) => Promise<boolean>
  /** Append atômico no histórico — a esteira grava vários passos no mesmo tick. */
  onAppendHistory?: (itemId: number, action: string) => void
  /** Board pedido de fora (toast "Abrir Inbox"); o índice é o de BOARDS. */
  boardRequest?: number | null
  onBoardRequestDone?: () => void
  onBulkSendToClient?: (clientName: string, itemIds: number[]) => void
  onRemindClient?: (itemId: number, clientName: string) => void
  clientColors?: Record<string, string>
  clientHashtags?: Record<string, string[]>
  captionTemplates?: Record<string, string[]>
  onSaveHashtags?: (clientName: string, tags: string[]) => void
  onSaveTemplates?: (clientName: string, templates: string[]) => void
  currentUser?: string
  roteiros?: Record<string, import('../types').Roteiro[]>
  clientFolders?: Record<string, string>
  /** Pasta Publicar por cliente (sm_publish_folders) — é ela que a esteira varre. */
  publishFolders?: Record<string, string>
  onUpdateRoteiro?: (clientName: string, roteiroId: string, patch: Partial<Pick<import('../types').Roteiro, 'title' | 'type' | 'driveLink' | 'docsLink' | 'refLink' | 'deadline' | 'status'>>) => void
  onImportRoteiroBatch?: (clientName: string, items: Array<{ title: string; type: ContentType; docsLink: string }>, year: number, month: number) => void
  onDeleteManyRoteiros?: (ids: string[]) => void
  onAddRoteiro?: (clientName: string, r: Omit<import('../types').Roteiro, 'id' | 'clientName' | 'distributed'>, year: number, month: number) => void
  onAddManyRoteiros?: (clientName: string, list: Array<{ title: string; type: import('../types').ContentType; docsLink: string }>, year: number, month: number) => void
  /**
   * Esteira pessoal (2026-09-28): fixa o quadro num board (índice de BOARDS) e
   * some o seletor de boards e as gavetas dos outros — é a "Minha esteira" do
   * Editor (Vídeo), do Designer (Design) e da Copy (Roteiros).
   */
  boardFixo?: number
  /** Título no lugar do nome do board, quando fixo ("Minha esteira"). */
  tituloEsteira?: string
  /** Minha esteira de quem é editor E designer no cadastro: todos os tipos juntos. */
  esteiraTodosTipos?: boolean
  /** Minha esteira de quem NÃO é isolado no servidor: filtra aqui pelos cards da pessoa. */
  esteiraDe?: string
  /**
   * Sem visão de equipe: some carga, capacidade, contagem por pessoa e o filtro
   * por responsável. Só sócio compara/quantifica o trabalho dos outros.
   */
  semVisaoEquipe?: boolean
}

// ── Main ─────────────────────────────────────────────────

// Tipo padrão sugerido por board ao criar card
const BOARD_DEFAULT_TYPE: ContentType[] = ['Reel', 'Post', 'Feed', 'Post']
// Status padrão sugerido por board
const BOARD_DEFAULT_STATUS: Status[] = [0, 0, 0, 3]
const TABLE_PAGE_SIZE = 25
// Revarredura da pasta para cards esperando em Pronto. Mesmo ritmo do scan do
// Drive: adiantar não ajuda, o arquivo demora a aparecer de qualquer jeito.
const READY_SWEEP_MS = 90_000
const FILES_CACHE_MS = 20_000

// Barra de scroll horizontal customizada — FIXA no rodapé da viewport, alinhada
// à área das colunas. O board pode ter milhares de px de altura (a nativa fica
// lá embaixo, inalcançável); esta flutua sempre visível e é arrastável, com o
// thumb no gradiente do board.
function BoardScrollbar({ targetRef, color }: { targetRef: React.RefObject<HTMLDivElement>; color: string }) {
  const [m, setM] = useState({ ratio: 1, left: 0, scrollable: false, x: 0, w: 0 })
  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startScroll: number } | null>(null)
  // No celular o dedo já rola o quadro para os lados, e esta barra (fixa no
  // rodapé) ficava por cima da barra de navegação de baixo (2026-11-07).
  const estreito = useMediaQuery('(max-width:767px)')

  const recompute = useCallback(() => {
    const el = targetRef.current
    if (!el) return
    const { scrollWidth, clientWidth, scrollLeft } = el
    const scrollable = scrollWidth - clientWidth > 4
    const r = el.getBoundingClientRect()
    setM({
      ratio: scrollable ? clientWidth / scrollWidth : 1,
      left:  scrollable ? scrollLeft / scrollWidth : 0,
      scrollable,
      x: r.left,
      w: r.width,
    })
  }, [targetRef])

  useEffect(() => {
    const el = targetRef.current
    if (!el) return
    recompute()
    el.addEventListener('scroll', recompute, { passive: true })
    const ro = new ResizeObserver(recompute)
    ro.observe(el)
    window.addEventListener('resize', recompute)
    // captura scroll de qualquer ancestral (o board rola vertical) p/ manter alinhado
    window.addEventListener('scroll', recompute, true)
    return () => {
      el.removeEventListener('scroll', recompute)
      ro.disconnect()
      window.removeEventListener('resize', recompute)
      window.removeEventListener('scroll', recompute, true)
    }
  }, [targetRef, recompute])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = dragRef.current
      const el = targetRef.current
      const trackW = trackRef.current?.clientWidth
      if (!st || !el || !trackW) return
      el.scrollLeft = st.startScroll + ((e.clientX - st.startX) / trackW) * el.scrollWidth
    }
    const onUp = () => { dragRef.current = null; document.body.style.userSelect = '' }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
  }, [targetRef])

  if (!m.scrollable || estreito) return null

  return (
    <Portal>
    <Box sx={{
      position: 'fixed', bottom: 14, zIndex: 1200,
      left: `${m.x + 12}px`, width: `${Math.max(m.w - 24, 0)}px`,
      pointerEvents: 'auto',
    }}>
      <Box
        ref={trackRef}
        onPointerDown={(e) => {
          const el = targetRef.current
          const rect = e.currentTarget.getBoundingClientRect()
          if (!el) return
          const r = (e.clientX - rect.left) / rect.width
          el.scrollTo({ left: r * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
        }}
        sx={{
          position: 'relative', height: 10, borderRadius: 6, cursor: 'pointer',
          bgcolor: 'rgba(18,18,20,0.9)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(247,247,245,0.08)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
          '&:hover .bs-thumb': { filter: 'brightness(1.15)' },
        }}
      >
        <Box
          className="bs-thumb"
          onPointerDown={(e) => {
            e.stopPropagation()
            const el = targetRef.current
            if (!el) return
            dragRef.current = { startX: e.clientX, startScroll: el.scrollLeft }
            document.body.style.userSelect = 'none'
          }}
          sx={{
            position: 'absolute', top: -1, bottom: -1,
            left: `${m.left * 100}%`, width: `${m.ratio * 100}%`, minWidth: 48,
            borderRadius: 6, cursor: 'grab',
            // Painel sóbrio: barra de rolagem cinza, sem brilho.
            background: 'rgba(247,247,245,0.28)',
            transition: dragRef.current ? 'none' : 'left 0.08s linear',
            '&:active': { cursor: 'grabbing' },
          }}
        />
      </Box>
    </Box>
    </Portal>
  )
}

// ── Peças da toolbar do board ────────────────────────────────────────────────
// Um estilo só para campo e botão: altura 32, borda da identidade, laranja só
// quando ativo. É o que faz a linha de ferramentas ler como uma coisa só.
const TOOLBAR_FIELD_SX = {
  '& .MuiInputBase-root': { fontSize: '0.7rem', height: 32, bgcolor: DS.field, borderRadius: '8px' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: DS.border, borderRadius: '8px' },
  '& .MuiSelect-icon': { color: DS.t3 },
} as const

function toolbarBtnSx(active: boolean) {
  return {
    fontSize: '0.68rem', fontWeight: 600, borderRadius: '8px', px: 1.4, height: 32, minWidth: 0,
    textTransform: 'none' as const,
    border: `1px solid ${active ? DS.borderHov : DS.border}`,
    color: active ? DS.accent : DS.t2,
    bgcolor: active ? `${DS.accent}14` : 'transparent',
    '&:hover': { bgcolor: `${DS.accent}10`, borderColor: DS.borderHov, color: DS.accent },
    transition: 'all 0.18s ease',
  }
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 1.6 }}>
      <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.t3, mb: 0.8 }}>
        {title}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>{children}</Box>
    </Box>
  )
}

function FilterOption({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Box
      {...clickable(onClick)}
      aria-pressed={active}
      sx={{
        px: 1.1, py: 0.55, borderRadius: '7px', cursor: 'pointer', fontSize: '0.66rem', lineHeight: 1.2,
        fontWeight: active ? 700 : 500,
        color: active ? DS.accent : DS.t2,
        bgcolor: active ? `${DS.accent}14` : 'transparent',
        border: `1px solid ${active ? DS.borderHov : DS.border}`,
        transition: 'all 0.15s ease',
        '&:hover': { borderColor: DS.borderHov, color: active ? DS.accent : DS.t1 },
      }}
    >
      {children}
    </Box>
  )
}

export default function ProducaoTab({ items, states, onStatusChange, onDelete, onEdit, onUpdateState, onAddItem, onDuplicate, allClients, onSendToClient, onSendToReview, onAutoDetected, onReviewNotify, onAppendHistory, boardRequest = null, onBoardRequestDone, onBulkSendToClient, onRemindClient, clientColors, clientHashtags, captionTemplates, onSaveHashtags, onSaveTemplates, currentUser, roteiros = {}, clientFolders = {}, publishFolders = {}, onUpdateRoteiro, onImportRoteiroBatch, onDeleteManyRoteiros, onAddRoteiro, onAddManyRoteiros , boardFixo, tituloEsteira, semVisaoEquipe, esteiraTodosTipos, esteiraDe }: Props) {
  const [subTab, setSubTab]         = useState(boardFixo ?? 0)
  const [entreguesAberto, setEntreguesAberto] = useState(false)
  const doQuadroFixo = useCallback((it: ContentItem) => boardFixo === 0 ? it.tp === 'Reel' : it.tp !== 'Reel', [boardFixo])
  const hojeRef = useMemo(() => new Date(), [])
  const entreguesAgora = useEntreguesDoMes(boardFixo === 0 || boardFixo === 1 ? items : [], states, doQuadroFixo, hojeRef)
  const [filterClient, setFilterClient] = useState('all')
  const [filterToday, setFilterToday]   = useState(false)
  const [filterOverdue, setFilterOverdue] = useState(false)
  const [filterPriority, setFilterPriority] = useState<'all' | 'alta' | 'media' | 'baixa'>('all')
  const [filterResponsible, setFilterResponsible] = useState('all')
  /** Produção num quadro só (2026-09-29): Vídeo, Design e Feed juntos, com filtro de tipo. */
  const [tipoProd, setTipoProd] = useState<'todos' | 'reel' | 'design' | 'feed'>('todos')
  /** Quem produz o card (designer/editor) — gaveta → assignedEditor → responsible. */
  const [filterEncarregado, setFilterEncarregado] = useState('all')
  // Encarregados e Painéis vêm do cadastro editável (lib/equipeProducao).
  const equipe = useEquipe()
  const [filterGrupo, setFilterGrupo] = useState('all')
  const [equipeAberta, setEquipeAberta] = useState(false)
  const gestorDaEquipe = isSocio(currentUser) || cargoDe(currentUser) === 'social'
  const [filterStuck, setFilterStuck] = useState(false)
  /** Busca do board: casa cliente, título do card e nome original do conteúdo. */
  const [boardSearch, setBoardSearch] = useState('')
  /** Estado do criativo: com prévia pronta ou ainda sem arquivo utilizável. */
  const [filterPreview, setFilterPreview] = useState<'all' | 'ready' | 'missing'>('all')
  /** Âncora do menu "Filtros" da toolbar (null = fechado). */
  const [filtersAnchor, setFiltersAnchor] = useState<HTMLElement | null>(null)
  const [showCapacity, setShowCapacity] = useState(false)
  const [bulkMode, setBulkMode]     = useState(false)

  // ── Painéis por responsável (boards Vídeo e Design) ─────────────────────
  // Gavetas com nome, criadas na tela. A regra vive em `lib/paineis.ts`.
  const [paineisStore, setPaineisStore] = useState<PaineisStore>(() => carregarPaineis())
  const [atribuicoes, setAtribuicoes]   = useState<Atribuicoes>(() => carregarAtribuicoes())
  // Abre já no PAINEL DA PESSOA (o vinculado ao membro, ou de mesmo nome), não em
  // "Todos" — quem entra em Produções quer focar no seu, não na fila inteira. Cai
  // em 'todos' só quando a pessoa não tem gaveta naquela área.
  const [painelAtivo, setPainelAtivo]   = useState<Record<PainelArea, PainelSelecionado>>(() => {
    const meu = (area: PainelArea): PainelSelecionado => {
      if (!currentUser) return 'todos'
      const lista = paineisDaArea(paineisStore, area)
      const p = lista.find(x => x.membro === currentUser)
        ?? lista.find(x => x.nome.trim().toLowerCase() === currentUser.toLowerCase())
      return p ? p.id : 'todos'
    }
    return { vid: meu('vid'), des: meu('des') }
  })
  const [bulkPainelMenu, setBulkPainelMenu] = useState<HTMLElement | null>(null)
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>(() => loadUploadTasks().filter(t => !t.confirmedAt))
  const [roteiroViewMonth, setRoteiroViewMonth] = useState(new Date().getMonth())
  const [roteiroViewYear, setRoteiroViewYear] = useState(new Date().getFullYear())
  const [bulkSelected, setBulkSelected] = useState<Set<number>>(new Set())
  const [bulkStatus, setBulkStatus] = useState<Status>(1)
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false)
  // Item 9: bulk send per client — which client to send for
  const [bulkSendClientMenu, setBulkSendClientMenu] = useState<HTMLElement | null>(null)
  const [planejamentoOpen, setPlanejamentoOpen] = useState(false)

  // ── Table view state ──────────────────────────────────────
  const [layoutView, setLayoutView] = useState<'kanban' | 'table'>('kanban')
  const [tableFilterBoard, setTableFilterBoard]     = useState<'all' | 0 | 1 | 2 | 3>('all')
  const [tableSearch, setTableSearch]               = useState('')
  const [tablePage, setTablePage]                   = useState(0)
  const [tableHidePublished, setTableHidePublished] = useState(true)
  const [tableStatusFilter, setTableStatusFilter]   = useState<number | 'all'>('all')
  const [tableSortDir, setTableSortDir]             = useState<'asc' | 'desc'>('asc')

  // ── Send to client confirm dialog ────────────────────────
  const [sendConfirmItem, setSendConfirmItem] = useState<{ id: number; clientName: string } | null>(null)
  const [sendIsTraffic, setSendIsTraffic]     = useState(false)

  function handleConfirmSendToClient() {
    if (!sendConfirmItem) return
    if (sendIsTraffic) onUpdateState?.(sendConfirmItem.id, { isTraffic: true })
    onSendToClient?.(sendConfirmItem.id, sendConfirmItem.clientName, sendIsTraffic)
    setSendConfirmItem(null); setSendIsTraffic(false)
  }

  // Só a carteira ativa (o App já manda a lista filtrada).
  const clientOptions = useMemo(() => (allClients ?? []).map(c => c.name).sort((a, b) => nomeDoCliente(a).localeCompare(nomeDoCliente(b), 'pt-BR')), [allClients])

  // ── Add dialog ────────────────────────────────────────────
  const [addOpen, setAddOpen]           = useState(false)
  const [addClient, setAddClient]       = useState('')
  const [addTitle, setAddTitle]         = useState('')
  const [addType, setAddType]           = useState<ContentType>('Post')
  const [addDate, setAddDate]           = useState(() => toLocalDateInput())
  const [addHora, setAddHora]           = useState('')
  const [addDeliveryDate, setAddDeliveryDate] = useState('')
  /** "Apenas entrega": sem data de postagem e fora do Calendário (lib/finalidade). */
  const [addSoEntrega, setAddSoEntrega] = useState(false)
  const [addStatus, setAddStatus]       = useState<Status>(0)
  const [addRotStatus, setAddRotStatus] = useState<RoteiroStatus>('ideia')
  const [addFootageLink, setAddFootageLink] = useState('')
  const [addRoteiroLink, setAddRoteiroLink] = useState('')
  // Quem vai editar, escolhido na criação. Vazio = decide depois — de
  // propósito: o pedido foi dar a OPÇÃO, não atribuir sozinho.
  const [addPainel, setAddPainel] = useState('')
  /** Responsável (designer/editor) escolhido na criação — vira dono do card. */
  const [addResp, setAddResp] = useState('')

  const handleOpenAdd = () => {
    setAddClient(filterClient !== 'all' ? filterClient : '')
    setAddType(subTab === 4 ? 'Reel' : BOARD_DEFAULT_TYPE[subTab])
    setAddStatus(BOARD_DEFAULT_STATUS[subTab])
    setAddRotStatus('ideia')
    setAddDate(toLocalDateInput())
    setAddHora('')
    setAddDeliveryDate('')
    setAddSoEntrega(false)
    setAddTitle('')
    setAddFootageLink('')
    setAddRoteiroLink('')
    setAddPainel('')
    setAddResp('')
    setAddOpen(true)
  }

  // Cliente avulso pode ser digitado — mas um desativado não: o card nasceria escondido.
  const addClienteDesativado = addSoEntrega && subTab !== 4 && !!addClient.trim() && clienteForaDoPainel(resolverCliente(addClient, clientOptions, carregarCarteira()) ?? addClient)
  const addPronto = !!addClient.trim() && !!addTitle.trim() && !addClienteDesativado && (!addSoEntrega || subTab === 4 || !!addDeliveryDate)

  const handleAddSubmit = () => {
    if (!addPronto) return
    // Board Roteiros (subTab 4): cria um Roteiro no mês selecionado, não um item de conteúdo
    if (subTab === 4) {
      if (!onAddRoteiro) return
      const deadlineTs = addDate ? new Date(addDate + 'T12:00:00').getTime() : undefined
      onAddRoteiro(addClient, {
        title: addTitle.trim(),
        type: addType,
        docsLink: addRoteiroLink.trim() || undefined,
        status: addRotStatus,
        deadline: deadlineTs,
        year: roteiroViewYear,
        month: roteiroViewMonth,
      }, roteiroViewYear, roteiroViewMonth)
      setAddOpen(false)
      return
    }
    const deliveryTs = addDeliveryDate ? new Date(addDeliveryDate + 'T12:00:00').getTime() : undefined
    // O painel escolhido pode não ter membro do NAME_MAP (gaveta de freelancer),
    // então a atribuição é explícita pelo id do card — por isso o addItem devolve
    // o id. Marcar só o `responsible` não cobriria esse caso.
    const cliente = addSoEntrega ? resolverCliente(addClient, clientOptions, carregarCarteira()) ?? addClient.trim() : addClient
    const novoId = onAddItem?.(cliente, addTitle.trim(), addType, new Date((addSoEntrega ? addDeliveryDate : addDate) + 'T12:00:00'), addStatus, addResp || undefined, undefined, addFootageLink.trim() || undefined, addRoteiroLink.trim() || undefined, deliveryTs, !addSoEntrega && !isIsolado(currentUser) && addHora ? addHora : undefined, addSoEntrega || undefined)
    if (addResp && typeof novoId === 'number') {
      onUpdateState?.(novoId, { assignedEditor: addResp })
      // A gaveta da pessoa, se existir, recebe o card — é o que a "Minha
      // esteira" e o selo do card leem primeiro.
      const area: PainelArea = addType === 'Reel' ? 'vid' : 'des'
      const gaveta = paineisDaArea(paineisStore, area).find(p => p.membro === addResp)
      if (gaveta) {
        setAtribuicoes(prev => salvarMudancaAtribuicoes(prev, atribuirCards(prev, [novoId], gaveta.id)))
      }
    } else if (addPainel && typeof novoId === 'number') {
      setAtribuicoes(prev => salvarMudancaAtribuicoes(prev, atribuirCards(prev, [novoId], addPainel)))
    }
    setAddOpen(false)
  }

  // ── Card drawer (painel completo de edição) ──────────────
  const [drawerCardId, setDrawerCardId] = useState<number | null>(null)
  const drawerItem  = drawerCardId !== null ? items.find(i => i.i === drawerCardId) ?? null : null
  const drawerState = drawerCardId !== null
    ? (states[drawerCardId] ?? { status: drawerItem?.s ?? 0, title: '', link: '', caption: '', notes: '' })
    : null

  const handleOpenEdit = useCallback((id: number) => {
    setDrawerCardId(id)
  }, [])

  // ── Quick edit dialog (lápis no mini-card → todas as informações) ──────
  const [quickEditId, setQuickEditId] = useState<number | null>(null)
  const handleOpenQuickEdit = useCallback((id: number) => {
    setQuickEditId(id)
  }, [])

  // Pedido de envio ao cliente — a ÚNICA porta do quadro (botão do card, arrastar
  // para "Enviado", card aberto e Inbox). Sem link do material, abre a edição do
  // card (o campo "Link do criativo" que já existe) em vez de mandar mensagem
  // quebrada; com link, abre a confirmação que chama a rotina central do App.
  const [pedirLinkAviso, setPedirLinkAviso] = useState(false)
  const pedirEnvio = useCallback((id: number, clientName: string) => {
    if (!linkDoMaterial(states[id])) { setQuickEditId(id); setPedirLinkAviso(true); return }
    setSendIsTraffic(false); setSendConfirmItem({ id, clientName })
  }, [states])

  useEffect(() => { setBulkSelected(new Set()); setBulkMode(false) }, [subTab])

  // Board pedido de fora (o toast global de arquivo novo abre a Inbox aqui).
  useEffect(() => {
    if (boardRequest === null || boardRequest === undefined) return
    // Esteira fixa não troca de board por pedido de fora (toast "Abrir Inbox").
    if (boardFixo === undefined && boardRequest >= 0 && boardRequest < BOARDS.length) setSubTab(boardRequest)
    onBoardRequestDone?.()
  }, [boardRequest, onBoardRequestDone, boardFixo])

  // Busca upload tasks do D1 ao montar (Kaique salva, Arthur recebe)
  useEffect(() => {
    fetch('/api/sync?key=sm_upload_tasks')
      .then(r => r.json())
      .then((data: { value?: string }) => {
        if (!data.value) return
        const remote: UploadTask[] = JSON.parse(data.value)
        localStorage.setItem('sm_upload_tasks', JSON.stringify(remote))
        setUploadTasks(remote.filter(t => !t.confirmedAt))
      })
      .catch(() => {})
  }, [])

  const toggleBulk = (id: number) => {
    setBulkSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }

  function applyBulkStatus() {
    if (bulkStatus === 4) return
    bulkSelected.forEach(id => onStatusChange(id, bulkStatus))
    setBulkSelected(new Set()); setBulkMode(false)
  }

  function applyBulkDelete() {
    bulkSelected.forEach(id => onDelete?.(id))
    setBulkSelected(new Set()); setBulkMode(false); setBulkDeleteConfirm(false)
  }

  const activeCols = BOARDS[subTab].cols

  // ── Inbox do Drive ───────────────────────────────────────
  // Um único ponto busca os vídeos, reconcilia os vínculos e conta os pendentes.
  // O board e o painel lateral leem daqui — nada abre modal sozinho.
  const [inboxToast, setInboxToast] = useState<{ msg: string; severity: 'info' | 'error' } | null>(null)
  const [inboxOpen, setInboxOpen]   = useState(false)
  const [linkVideo, setLinkVideo]   = useState<DriveVideo | null>(null)
  const [linkSaving, setLinkSaving] = useState(false)

  // Quem busca e avisa da chegada é o App (roda com qualquer aba aberta); aqui
  // só lemos o resultado. O toast local ficou para os erros desta tela.
  const {
    videos, loading: inboxLoading, refresh: refreshInbox,
    inboxState, pendingVideos, ignoredVideos, pendingCount,
  } = useDriveInbox({ items })

  const driveInboxCount = pendingCount

  const patchVideo = useCallback(async (
    fileId: string,
    updates: { status?: string; linked_item_id?: number | null },
    // Identificação do arquivo: permite ao servidor criar a linha quando ela
    // ainda não existe (arquivo achado pela esteira, antes de qualquer scan).
    identity?: { client_name: string; filename: string },
  ) => {
    const res = await fetch('/api/drive-videos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drive_file_id: fileId, ...updates, ...identity }),
    })
    if (!res.ok) throw new Error(`drive-videos PATCH ${res.status}`)
  }, [])

  /**
   * Vincula por decisão explícita do usuário. Grava o vínculo no registro central
   * (é ele que autoriza a prévia) e marca o arquivo como resolvido na Inbox.
   */
  const handleLinkVideo = useCallback(async (video: DriveVideo, item: ContentItem, sendToReview: boolean) => {
    setLinkSaving(true)
    try {
      await patchVideo(video.drive_file_id, { status: 'linked', linked_item_id: item.i })
      const driveUrl = `https://drive.google.com/file/d/${video.drive_file_id}/view`
      onUpdateState?.(item.i, { footageLink: driveUrl, link: driveUrl })
      upsertMediaLink({
        itemId: item.i, clientId: item.c, url: driveUrl,
        fileId: `drive:${video.drive_file_id}`,
        folderStage: 'publicar', source: 'drive', confirmed: true,
        filename: video.filename,
      })
      markFileLinked(video.drive_file_id)
      void mirrorFile(video.drive_file_id)
      setLinkVideo(null)
      refreshInbox()
      if (sendToReview) {
        onAutoDetected?.({
          itemId: item.i, clientName: item.c,
          itemName: states[item.i]?.title || item.n,
          videoName: video.filename, driveUrl,
        })
      }
    } catch (e) {
      console.error('[driveInbox] falha ao vincular vídeo', e)
      setInboxToast({ severity: 'error', msg: 'Não foi possível vincular o arquivo. Tente de novo.' })
    } finally {
      setLinkSaving(false)
    }
  }, [patchVideo, onUpdateState, onAutoDetected, states, refreshInbox])

  const handleIgnoreVideo = useCallback(async (video: DriveVideo) => {
    markFileIgnored(video.drive_file_id)
    removeMediaLinkForFile(`drive:${video.drive_file_id}`)
    try {
      await patchVideo(video.drive_file_id, { status: 'ignored' })
    } catch (e) {
      console.error('[driveInbox] falha ao ignorar arquivo', e)
    }
    refreshInbox()
  }, [patchVideo, refreshInbox])

  const handleIgnoreAll = useCallback(async (targets: DriveVideo[]) => {
    await Promise.all(targets.map(v => handleIgnoreVideo(v)))
  }, [handleIgnoreVideo])

  const handleRemindLater = useCallback((video: DriveVideo) => {
    remindFileLater(video.drive_file_id)
  }, [])

  const handleCloseInbox = useCallback(() => {
    setInboxOpen(false)
    dismissFiles(pendingVideos.map(v => v.drive_file_id))
  }, [pendingVideos])

  // ── Esteira da coluna Pronto ─────────────────────────────
  const [readyPicker, setReadyPicker] = useState<{ itemId: number; loading: boolean; files: DriveFile[]; error?: string } | null>(null)
  const [reviewModal, setReviewModal] = useState<{ itemId: number; fileId: string; filename?: string } | null>(null)

  const {
    readyStates, handleReadyDrop, handleRetryReady, handleSendReadyToReview,
    listCandidates, linkFileManually,
  } = useReadyEsteira({
    items, states, onStatusChange, onUpdateState, onAppendHistory, onReviewNotify,
    onOpenReview: setReviewModal,
    // A revarredura é do App — aqui o motor serve só aos gestos desta tela.
    enableSweep: false,
  })

  /** Abre a seleção manual e delega o vínculo ao motor da esteira. */
  const handleManualLinkReady = useCallback(async (itemId: number) => {
    setReadyPicker({ itemId, loading: true, files: [] })
    const { files, error } = await listCandidates(itemId)
    setReadyPicker({ itemId, loading: false, files, error })
  }, [listCandidates])

  const handlePickReadyFile = useCallback(async (itemId: number, file: DriveFile) => {
    setReadyPicker(null)
    await linkFileManually(itemId, file)
  }, [linkFileManually])

  // ── Problemas para resolver ───────────────────────────────
  // Deliberadamente global (não por board): o problema não deixa de existir
  // porque você está olhando outra aba — e é justamente o card esquecido que
  // trava a entrega.
  const boardMediaLinks = useMediaLinks()
  const productionIssues = useMemo(
    () => computeProductionIssues(items, states, boardMediaLinks, readyStates),
    [items, states, boardMediaLinks, readyStates],
  )

  const handleIssueAction = useCallback((issue: ProductionIssue) => {
    if (issue.action === 'retry_detect') { handleRetryReady(issue.itemId); return }
    // Impedimento manual resolvido: limpa o campo (o card para de pulsar) — mesma
    // ação do ✓ no card, agora a partir da fila de problemas.
    if (issue.action === 'resolve_impediment') {
      onUpdateState?.(issue.itemId, { impedimento: '' })
      onAppendHistory?.(issue.itemId, 'Impedimento resolvido')
      return
    }
    // O vídeo já está vinculado: o card só precisa andar. Não dispara WhatsApp —
    // avisar o grupo continua sendo o botão manual, na Revisão.
    if (issue.action === 'move_to_review') {
      onStatusChange(issue.itemId, 2)
      onAppendHistory?.(issue.itemId, 'Movido para Revisão interna — vídeo já estava vinculado')
      return
    }
    void handleManualLinkReady(issue.itemId)
  }, [handleRetryReady, handleManualLinkReady, onStatusChange, onAppendHistory, onUpdateState])

  // ── Item counts per board (badge numbers) ────────────────
  const counts = useMemo(() => {
    const videoFn   = (tp: string) => tp === 'Reel'
    const designFn  = (tp: string) => tp === 'Post' || tp === 'Story' || tp === 'Carrossel'
    const feedFn    = (tp: string) => tp === 'Feed'
    const fns = [videoFn, designFn, feedFn, () => true]
    const kanbanCounts = fns.map((fn, bi) => {
      let n = 0
      items.forEach(item => {
        if (!fn(item.tp)) return
        const st = states[item.i]?.status ?? item.s
        if (BOARDS[bi].cols.some(c => c.status === st)) n++
      })
      return n
    })
    // Contagem de roteiros (board index 4)
    const roteiroCount = Object.values(roteiros).reduce((sum, list) => sum + list.length, 0)
    return [...kanbanCounts, roteiroCount, driveInboxCount]
  }, [items, states, roteiros, driveInboxCount])

  // ── Column summary chips ──────────────────────────────────
  // ── Filter functions ──────────────────────────────────────
  const videoFilter  = useCallback((item: ContentItem, s: ItemState) => item.tp === 'Reel'      && VIDEO_COLS.some(c => c.status === s.status), [])
  const designFilter = useCallback((item: ContentItem, s: ItemState) => (item.tp === 'Post' || item.tp === 'Story' || item.tp === 'Carrossel') && DESIGN_COLS.some(c => c.status === s.status), [])
  const feedFilter   = useCallback((item: ContentItem, s: ItemState) => item.tp === 'Feed'       && FEED_COLS.some(c => c.status === s.status), [])
  const socialFilter = useCallback((_: ContentItem,    s: ItemState) => SOCIAL_COLS.some(c => c.status === s.status), [])
  const filterFns = [videoFilter, designFilter, feedFilter, socialFilter]
  // Com o quadro de Produção junto e "Todos" no tipo, os três viram um só.
  // Vídeo, Design e Feed têm as mesmas colunas (PRODUCAO_COLS), então dá para
  // somar sem trocar a esteira de ninguém.
  const prodCombinado = (boardFixo === undefined || !!esteiraTodosTipos) && subTab < 3 && tipoProd === 'todos'
  const baseFilter = useCallback(
    (item: ContentItem, st: ItemState) => prodCombinado
      ? videoFilter(item, st) || designFilter(item, st) || feedFilter(item, st)
      : (filterFns[subTab] ?? (() => true))(item, st),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prodCombinado, subTab],
  )

  // ── Combined active filter (base + quick filters) ─────────
  // Este é o filtro SEM o painel. A contagem de cada gaveta sai daqui — se o
  // painel entrasse já nesta conta, a gaveta selecionada mostraria o total e
  // as outras zerariam.
  const filtroSemPainel = useMemo(() => {
    const baseFn = baseFilter
    const busca = boardSearch.trim().toLowerCase()
    return (item: ContentItem, st: ItemState) => {
      if (!baseFn(item, st)) return false
      const dtMs = new Date(item.dt).setHours(0, 0, 0, 0)
      const todayMs = new Date().setHours(0, 0, 0, 0)
      if (filterToday) {
        // "Hoje" = vence HOJE. O que já venceu tem o filtro "Atrasados" próprio;
        // incluir atrasado aqui fazia os dois botões quase se sobreporem.
        if (dtMs !== todayMs || !isOpenStatus(st.status)) return false
      }
      if (filterOverdue) {
        if (dtMs >= todayMs || !isOpenStatus(st.status)) return false
      }
      if (filterStuck) {
        if (!isOpenStatus(st.status)) return false
        const sevenDaysAgo = todayMs - 7 * 86400000
        // status 4: use sentToClientAt; others: use publication date
        const refMs = st.status === 4 && st.sentToClientAt
          ? new Date(st.sentToClientAt).setHours(0, 0, 0, 0)
          : dtMs
        if (refMs > sevenDaysAgo) return false
      }
      if (filterPriority !== 'all' && st.priority !== filterPriority) return false
      if (filterResponsible !== 'all' && st.responsible !== filterResponsible) return false
      if (filterEncarregado !== 'all' || filterGrupo !== 'all' || esteiraDe) {
        const dono = donoDoCard(item.i, st, atribuicoes, paineisStore)
        if (filterEncarregado !== 'all' && dono !== filterEncarregado) return false
        if (filterGrupo !== 'all') {
          const grupo = equipe.grupos[filterGrupo]
          if (grupo && (!dono || !chavesDoGrupo(equipe, grupo).has(dono))) return false
        }
        if (esteiraDe) {
          const meu = encarregadoDoPerfil(equipe, esteiraDe)
          if (dono !== esteiraDe && !(meu && cardEhDoEncarregado(dono, meu))) return false
        }
      }

      if (filterPreview !== 'all') {
        const pronta = getCardPreview(item, boardMediaLinks, st.status).kind === 'ready'
        if (filterPreview === 'ready' && !pronta) return false
        if (filterPreview === 'missing' && pronta) return false
      }

      if (busca) {
        const alvo = `${item.c} ${nomeDoCliente(item.c)} ${st.title || ''} ${item.n}`.toLowerCase()
        if (!alvo.includes(busca)) return false
      }
      return true
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, baseFilter, filterToday, filterOverdue, filterStuck, filterPriority, filterResponsible, filterEncarregado, filterGrupo, esteiraDe, equipe, atribuicoes, paineisStore, filterPreview, boardMediaLinks, boardSearch])

  // ── Painéis: área atual, contagem e filtro ────────────────
  const areaAtual: PainelArea | null = prodCombinado ? null : subTab === 0 ? 'vid' : subTab === 1 ? 'des' : null
  const paineisArea = useMemo(
    () => (areaAtual ? paineisDaArea(paineisStore, areaAtual) : []),
    [paineisStore, areaAtual],
  )
  const painelFiltro: PainelSelecionado = areaAtual ? painelAtivo[areaAtual] : 'todos'

  // Quem edita cada card, para o selo no MiniCard. Nos boards sem painéis
  // (Feed, Social) `paineisArea` é vazio e o resolvedor cai no membro marcado
  // no card — o selo continua aparecendo, que é o ponto.
  const editorDe = useCallback(
    (id: number) => editorDoCard(id, states[id], atribuicoes, paineisArea),
    [states, atribuicoes, paineisArea],
  )

  /* Trocar quem edita clicando no nome, no próprio card.
     Antes só existia a atribuição em LOTE (Selecionar → 👤 Atribuir a painel):
     corrigir um card só custava entrar no modo seleção, marcar, escolher e
     limpar a seleção — quatro gestos para uma troca que a pessoa enxerga na
     hora em que olha o card. O menu abre ancorado na própria pílula. */
  const [editorMenu, setEditorMenu] = useState<{ anchor: HTMLElement; itemId: number } | null>(null)
  const abrirTrocaEditor = useCallback(
    (itemId: number, anchor: HTMLElement) => setEditorMenu({ anchor, itemId }),
    [],
  )

  const contagemPaineis = useMemo(() => {
    if (!areaAtual) return { porPainel: {}, semPainel: 0, total: 0 }
    const cards = items
      .filter(i => {
        const st = states[i.i] ?? ({ status: i.s } as ItemState)
        if (filterClient !== 'all' && i.c !== filterClient) return false
        return filtroSemPainel(i, st)
      })
      .map(i => ({ itemId: i.i, state: states[i.i] }))
    return contarPorPainel(cards, atribuicoes, paineisArea)
  }, [areaAtual, items, states, filterClient, filtroSemPainel, atribuicoes, paineisArea])

  const activeBoardFilter = useMemo(() => {
    if (!areaAtual || painelFiltro === 'todos') return filtroSemPainel
    return (item: ContentItem, st: ItemState) => {
      if (!filtroSemPainel(item, st)) return false
      const painel = painelDoCard(item.i, st, atribuicoes, paineisArea)
      return painelFiltro === 'sem' ? painel === null : painel === painelFiltro
    }
  }, [areaAtual, painelFiltro, filtroSemPainel, atribuicoes, paineisArea])

  // Painéis de estreia: criados na primeira vez que a área é aberta. Fica aqui,
  // e não na carga do módulo, porque quem nunca abriu o Design não precisa de
  // três gavetas criadas no banco dele.
  useEffect(() => {
    if (!areaAtual || paineisStore.semeado[areaAtual]) return
    const semeado = semearPadrao(paineisStore, areaAtual)
    setPaineisStore(semeado)
    salvarPaineis(semeado)
  }, [areaAtual, paineisStore])

  // Cadastro de encarregados mudou (aqui, em outra aba ou pelo sync): as gavetas
  // são derivadas dele, então relê.
  // Atribuições também: chegaram do servidor ou outra tela mexeu. Sem isso a
  // Produção trabalhava com o mapa de quando abriu.
  useEffect(() => {
    const reler = () => { setPaineisStore(carregarPaineis()); setAtribuicoes(carregarAtribuicoes()) }
    window.addEventListener(EVENTO_EQUIPE, reler)
    window.addEventListener(EVENTO_ATRIBUICOES, reler)
    return () => {
      window.removeEventListener(EVENTO_EQUIPE, reler)
      window.removeEventListener(EVENTO_ATRIBUICOES, reler)
    }
  }, [])

  const mudarPaineis = useCallback((next: PaineisStore) => {
    setPaineisStore(next)
    salvarPaineis(next)
  }, [])

  // `next` foi calculado a partir do mapa desta tela; só a diferença vai para o
  // armazenamento, por cima do que já chegou de outras pessoas.
  const mudarAtribuicoes = useCallback((next: Atribuicoes) => {
    setAtribuicoes(prev => salvarMudancaAtribuicoes(prev, next))
  }, [])

  // ── KPI metrics for current board ──────────────────────────
  const kpiData = useMemo(() => {
    if (subTab >= 4) return null
    const baseFn = baseFilter
    const todayMs = new Date().setHours(0, 0, 0, 0)
    const weekAgoMs = todayMs - 7 * 86400000
    let overdue = 0, dueToday = 0, pendingApproval = 0, publishedWeek = 0, reprovados = 0, total = 0
    let publishedToday = 0, sentToClient = 0, approvedByClient = 0
    items.forEach(item => {
      const st = states[item.i] ?? { status: item.s, title: '', link: '', caption: '', notes: '' }
      if (filterClient !== 'all' && item.c !== filterClient) return
      if (!baseFn(item, st)) return
      total++
      const dtMs = new Date(item.dt).setHours(0, 0, 0, 0)
      if (dtMs < todayMs && isOpenStatus(st.status)) overdue++
      if (dtMs === todayMs && isOpenStatus(st.status)) dueToday++
      if (st.status === 2 || st.status === 3 || st.status === 4) pendingApproval++
      if (st.status === 7 && st.publishedAt && st.publishedAt >= weekAgoMs) publishedWeek++
      if (st.status === 7 && st.publishedAt && st.publishedAt >= todayMs) publishedToday++
      if (st.status === 6) reprovados++
      if (!isPreClientStatus(st.status)) sentToClient++
      if (st.status === 5 || st.status === 9 || st.status === 7) approvedByClient++
    })
    const approvalRate = sentToClient > 0 ? Math.round((approvedByClient / sentToClient) * 100) : null
    return { total, overdue, dueToday, pendingApproval, publishedWeek, reprovados, publishedToday, approvalRate }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, states, subTab, baseFilter, filterClient])

  // ── Bottleneck indicators ──────────────────────────────────
  const bottlenecks = useMemo(() => {
    if (subTab >= 4) return []
    const baseFn = baseFilter
    const todayMs = new Date().setHours(0, 0, 0, 0)
    type BotEntry = { count: number; maxDays: number }
    const cat: Record<string, BotEntry> = {
      editor: { count: 0, maxDays: 0 },
      social: { count: 0, maxDays: 0 },
      client: { count: 0, maxDays: 0 },
    }
    items.forEach(item => {
      const st = states[item.i] ?? { status: item.s, title: '', link: '', caption: '', notes: '' }
      if (filterClient !== 'all' && item.c !== filterClient) return
      if (!baseFn(item, st)) return
      const dtMs = new Date(item.dt).setHours(0, 0, 0, 0)
      if (dtMs >= todayMs || st.status === 7 || st.status === 5 || st.status === 9) return
      const daysSinceDt = Math.floor((todayMs - dtMs) / 86400000)
      if (st.status === 0 || st.status === 1 || st.status === 6) {
        cat.editor.count++
        cat.editor.maxDays = Math.max(cat.editor.maxDays, daysSinceDt)
      } else if (st.status === 2 || st.status === 3) {
        cat.social.count++
        cat.social.maxDays = Math.max(cat.social.maxDays, daysSinceDt)
      } else if (st.status === 4) {
        cat.client.count++
        const sentAt = st.sentToClientAt ? new Date(st.sentToClientAt).setHours(0, 0, 0, 0) : dtMs
        cat.client.maxDays = Math.max(cat.client.maxDays, Math.floor((todayMs - sentAt) / 86400000))
      }
    })
    const result: Array<{ label: string; count: number; color: string; maxDays: number }> = []
    if (cat.editor.count > 0) result.push({ label: 'editor', count: cat.editor.count, color: DS.purpleSoft, maxDays: cat.editor.maxDays })
    if (cat.social.count > 0) result.push({ label: 'social', count: cat.social.count, color: DS.orangeDim, maxDays: cat.social.maxDays })
    if (cat.client.count > 0) result.push({ label: 'cliente', count: cat.client.count, color: DS.orangeDim, maxDays: cat.client.maxDays })
    return result
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, states, subTab, baseFilter, filterClient])

  // ── Capacity per team member ───────────────────────────────
  const capacityData = useMemo(() => {
    const counts: Record<string, number> = {}
    items.forEach(item => {
      const st = states[item.i]
      if (!st) return
      if (st.status === 7 || st.status === 5 || st.status === 9) return
      if (st.responsible) counts[st.responsible] = (counts[st.responsible] ?? 0) + 1
    })
    return Object.entries(NAME_MAP).map(([key, info]) => {
      const n = counts[key] ?? 0
      return {
        key, info, count: n,
        level: n === 0 ? 'livre' : n <= 3 ? 'baixa' : n <= 6 ? 'moderada' : n <= 10 ? 'alta' : 'sobrecarga',
        color: n === 0 ? 'rgba(247,247,245,0.18)' : n <= 3 ? DS.green : n <= 6 ? DS.amber : n <= 10 ? DS.accent : DS.red,
      }
    })
  }, [items, states])

  // ── Table view computed data ───────────────────────────────
  const tableItems = useMemo(() => {
    const todayMs = new Date().setHours(0, 0, 0, 0)
    return items.filter(item => {
      const st = states[item.i] ?? { status: item.s, title: '', link: '', caption: '', notes: '' }
      if (tableFilterBoard === 0 && item.tp !== 'Reel') return false
      if (tableFilterBoard === 1 && item.tp !== 'Post' && item.tp !== 'Story' && item.tp !== 'Carrossel') return false
      if (tableFilterBoard === 2 && item.tp !== 'Feed') return false
      if (filterClient !== 'all' && item.c !== filterClient) return false
      if (filterPriority !== 'all' && st.priority !== filterPriority) return false
      if (filterResponsible !== 'all' && st.responsible !== filterResponsible) return false
      const dtMs = new Date(item.dt).setHours(0, 0, 0, 0)
      // Mesma regra de "aberto" do board e do KPI (isOpenStatus), não `!==5/7`:
      // sem isso o MESMO botão Atrasados/Hoje listava cards diferentes na tabela
      // e no board (um card em Enviado/Ajuste vencido só aparecia numa das duas).
      if (filterToday && (dtMs !== todayMs || !isOpenStatus(st.status))) return false
      if (filterOverdue && (dtMs >= todayMs || !isOpenStatus(st.status))) return false
      if (tableHidePublished && st.status === 7) return false
      if (tableStatusFilter !== 'all' && st.status !== tableStatusFilter) return false
      if (tableSearch.trim()) {
        const q = tableSearch.trim().toLowerCase()
        const title = (st.title || item.n).toLowerCase()
        if (!title.includes(q) && !item.c.toLowerCase().includes(q)) return false
      }
      return true
    }).sort((a, b) => {
      const diff = new Date(a.dt).getTime() - new Date(b.dt).getTime()
      return tableSortDir === 'asc' ? diff : -diff
    })
  }, [items, states, tableFilterBoard, filterClient, filterPriority, filterResponsible, filterToday, filterOverdue, tableSearch, tableHidePublished, tableStatusFilter, tableSortDir])

  const tableCountByBoard = useMemo(() => {
    const counts: Record<string, number> = { all: 0, '0': 0, '1': 0, '2': 0, '3': 0 }
    items.forEach(item => {
      if (filterClient !== 'all' && item.c !== filterClient) return
      counts.all++
      if (item.tp === 'Reel') counts['0']++
      if (item.tp === 'Post' || item.tp === 'Story' || item.tp === 'Carrossel') counts['1']++
      if (item.tp === 'Feed') counts['2']++
      counts['3']++
    })
    return counts
  }, [items, filterClient])

  const canEdit = !!(onEdit || onUpdateState)

  function confirmUploadTask(taskId: string) {
    const all = loadUploadTasks()
    const updated = all.map(t => t.id === taskId ? { ...t, confirmedAt: Date.now(), confirmedBy: currentUser ?? 'arthur' } : t)
    localStorage.setItem('sm_upload_tasks', JSON.stringify(updated))
    syncToCloud('sm_upload_tasks', updated)
    setUploadTasks(prev => prev.filter(t => t.id !== taskId))
  }

  // Filtra tasks por cliente se filtro ativo
  const visibleUploadTasks = uploadTasks.filter(t =>
    filterClient === 'all' || t.clientName === filterClient
  )

  // Estado do visualizador de Drive embutido
  const [driveViewTask, setDriveViewTask] = useState<UploadTask | null>(null)

  // Edição de link Drive diretamente no card
  const [driveLinkEdits, setDriveLinkEdits] = useState<Record<string, string>>({})

  function saveTaskDriveLink(taskId: string, link: string) {
    const all = loadUploadTasks()
    const updated = all.map(t => t.id === taskId ? { ...t, driveLink: link } : t)
    localStorage.setItem('sm_upload_tasks', JSON.stringify(updated))
    syncToCloud('sm_upload_tasks', updated)
    setUploadTasks(prev => prev.map(t => t.id === taskId ? { ...t, driveLink: link } : t))
    setDriveLinkEdits(prev => { const n = { ...prev }; delete n[taskId]; return n })
  }

  const boardScrollRef = useRef<HTMLDivElement>(null)
  // Esteira na altura da tela (cada coluna rola sozinha) + arrastar pelo fundo.
  useEsteira(boardScrollRef, { ativo: subTab < 4 })

  function getDriveEmbedUrl(link: string): string {
    const folderMatch = link.match(/\/folders\/([a-zA-Z0-9_-]+)/)
    if (folderMatch) return `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}`
    const fileMatch = link.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
    if (fileMatch) return `https://drive.google.com/file/d/${fileMatch[1]}/preview`
    const idMatch = link.match(/[?&]id=([a-zA-Z0-9_-]+)/)
    if (idMatch) return `https://drive.google.com/embeddedfolderview?id=${idMatch[1]}`
    return link
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>


      {/* ── Toolbar ──────────────────────────────────────────── */}
      {/* Uma linha só (2026-09-28). Eram sete faixas empilhadas — e as
          "divisórias" `width: 1` (que no MUI é 100%, não 1px) viravam barras
          cinzas atravessando a tela. Agora: cliente, busca e Filtros à esquerda,
          ações à direita. Os filtros moram no menu; o que está ligado aparece
          como etiqueta ao lado do botão. */}
      {(() => {
        const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
        const activeFilters = [
          filterResponsible !== 'all' && {
            key: 'resp',
            label: filterResponsible === currentUser ? 'Meu trabalho' : cap(filterResponsible),
            clear: () => setFilterResponsible('all'),
          },
          filterEncarregado !== 'all' && {
            key: 'enc',
            label: nomeDoResponsavel(equipe, filterEncarregado),
            clear: () => setFilterEncarregado('all'),
          },
          filterGrupo !== 'all' && {
            key: 'grupo',
            label: `Painel ${equipe.grupos[filterGrupo]?.nome ?? ''}`,
            clear: () => setFilterGrupo('all'),
          },
          filterToday && { key: 'today', label: 'Hoje', clear: () => setFilterToday(false) },
          filterOverdue && { key: 'overdue', label: 'Atrasados', clear: () => setFilterOverdue(false) },
          filterStuck && { key: 'stuck', label: 'Sem movimento', clear: () => setFilterStuck(false) },
          filterPriority !== 'all' && { key: 'prio', label: `Prioridade ${filterPriority === 'media' ? 'média' : filterPriority}`, clear: () => setFilterPriority('all') },
          filterPreview !== 'all' && { key: 'prev', label: filterPreview === 'ready' ? 'Com prévia' : 'Sem prévia', clear: () => setFilterPreview('all') },
        ].filter(Boolean) as { key: string; label: string; clear: () => void }[]
        const clearAll = () => {
          setFilterToday(false); setFilterOverdue(false); setFilterStuck(false)
          setFilterPriority('all'); setFilterResponsible('all'); setFilterPreview('all'); setFilterEncarregado('all'); setFilterGrupo('all')
        }
        const board = subTab < 4
        const abas = boardFixo === undefined
        const kpis = kpiData && board ? [
          { label: 'atrasados',   value: kpiData.overdue,    color: DS.red },
          { label: 'vencem hoje', value: kpiData.dueToday,   color: DS.amber },
          { label: 'reprovados',  value: kpiData.reprovados, color: DS.red },
        ].filter(k => k.value > 0) : []
        // O resto do resumo continua a um passe do mouse, no número total.
        const resumoExtra = kpiData ? [
          kpiData.pendingApproval > 0 && `${kpiData.pendingApproval} em aprovação`,
          kpiData.publishedToday > 0 && `${kpiData.publishedToday} publicados hoje`,
          kpiData.publishedWeek > 0 && `${kpiData.publishedWeek} publicados na semana`,
          kpiData.approvalRate !== null && `${kpiData.approvalRate}% de aprovação`,
          ...(!semVisaoEquipe ? bottlenecks.map(b => `${b.count} parado${b.count !== 1 ? 's' : ''} c/ ${b.label}${b.maxDays > 0 ? ` (${b.maxDays}d)` : ''}`) : []),
        ].filter(Boolean) as string[] : []

        return (
          <Box sx={{ flexShrink: 0, borderBottom: `1px solid ${DS.border}` }}>
            {/* Cabeçalho no modelo de quadros (2026-09-29): quadros em pílulas à
                esquerda e ações à direita; embaixo, filtros agrupados e o resumo.
                Mesmas funções de antes — só saiu o espaço que elas ocupavam. */}
            <Box sx={{ px: 2, pt: { md: 1.4, xl: 1.8 }, pb: 1.1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {abas ? (
                <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap', minWidth: 0 }}>
                  {[
                    { ...BOARDS[0], label: 'Produção', emoji: '🛠', desc: 'Vídeo, Design e Feed — da pauta à aprovação', key: 'prod' },
                    ...BOARDS.slice(3),
                  ].map((b, j) => {
                    const i = j === 0 ? 0 : j + 2
                    const active = j === 0 ? subTab < 3 : subTab === i
                    const isMine = !!currentUser && (j === 0
                      ? ['vid', 'des', 'fed'].includes(USER_AREA_BOARD[currentUser.toLowerCase()] ?? '')
                      : USER_AREA_BOARD[currentUser.toLowerCase()] === b.key)
                    const n = j === 0 ? counts[0] + counts[1] + counts[2] : counts[i]
                    return (
                      <Tooltip key={b.label} title={`${b.desc}${isMine ? ' · minha área' : ''}`} placement="bottom">
                        <Box
                          {...clickable(() => { if (!(j === 0 && subTab < 3)) setSubTab(i) })}
                          aria-label={`Board ${b.label}`}
                          sx={{
                            display: 'flex', alignItems: 'center', gap: 0.7, cursor: 'pointer',
                            px: { md: 1.3, xl: 1.6 }, height: { md: 32, xl: 38 }, borderRadius: '9px',
                            bgcolor: active ? `${DS.accent}1a` : 'transparent',
                            border: `1px solid ${active ? `${DS.accent}66` : DS.border}`,
                            color: active ? DS.accent : DS.t2,
                            transition: 'all 0.18s ease',
                            '&:hover': { color: active ? DS.accent : DS.t1, borderColor: active ? `${DS.accent}88` : DS.borderHov },
                          }}
                        >
                          <Box component="span" sx={{ fontSize: { md: '0.82rem', xl: '0.95rem' }, lineHeight: 1 }}>{b.emoji}</Box>
                          <Typography sx={{ fontSize: { md: '0.74rem', xl: '0.84rem' }, fontWeight: 700, color: 'inherit', lineHeight: 1 }}>
                            {b.label}
                          </Typography>
                          <Typography sx={{ fontSize: { md: '0.66rem', xl: '0.74rem' }, fontWeight: 700, color: active ? DS.accent : DS.t3, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                            {n}
                          </Typography>
                          {isMine && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: DS.accent, flexShrink: 0 }} />}
                        </Box>
                      </Tooltip>
                    )
                  })}
                </Box>
              ) : (
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: { md: '0.95rem', xl: '1.1rem' }, fontWeight: 800, color: DS.t1, lineHeight: 1.2 }}>
                    {tituloEsteira ?? BOARDS[subTab].label}
                  </Typography>
                  <Typography sx={{ fontSize: { md: '0.66rem', xl: '0.75rem' }, color: DS.t3 }}>
                    {BOARDS[subTab].desc} · arraste os cards entre as etapas
                  </Typography>
                </Box>
              )}

              {/* Minha esteira de vídeo/arte: o que já saiu do quadro (foi para o cliente,
                  programado, publicado) continua à vista de quem fez. */}
              {(boardFixo === 0 || boardFixo === 1) && (
                <Tooltip title="O que você entregou no mês e já saiu da sua esteira">
                  <Button size="small" onClick={() => setEntreguesAberto(true)} sx={toolbarBtnSx(false)}>
                    ✓ Entregues no mês · {entreguesAgora.length}
                  </Button>
                </Tooltip>
              )}

              <Box sx={{ flex: 1 }} />

              {onAddManyRoteiros && board && (
                <Tooltip title="Criar cards do mês a partir dos roteiros">
                  <Button size="small" onClick={() => setPlanejamentoOpen(true)} sx={toolbarBtnSx(false)}>
                    Planejar
                  </Button>
                </Tooltip>
              )}

              <Button
                size="small"
                onClick={() => { setBulkMode(v => !v); setBulkSelected(new Set()) }}
                sx={toolbarBtnSx(bulkMode)}
              >
                {bulkMode ? `${bulkSelected.size} selecionado${bulkSelected.size !== 1 ? 's' : ''}` : 'Selecionar'}
              </Button>

              {board && (
                <Box sx={{ display: 'flex', borderRadius: '8px', border: `1px solid ${DS.border}`, overflow: 'hidden', flexShrink: 0 }}>
                  {([['kanban', 'Quadros'], ['table', 'Tabela']] as const).map(([view, label]) => (
                    <Tooltip key={view} title={label}>
                      <Box
                        {...clickable(() => setLayoutView(view))}
                        aria-label={label}
                        sx={{
                          px: 1.1, cursor: 'pointer', display: 'flex', alignItems: 'center', height: 30,
                          bgcolor: layoutView === view ? `${DS.accent}1f` : 'transparent',
                          color: layoutView === view ? DS.accent : DS.t3,
                          borderRight: view === 'kanban' ? `1px solid ${DS.border}` : 'none',
                          transition: 'all 0.15s ease',
                          '&:hover': { color: layoutView === view ? DS.accent : DS.t1 },
                        }}
                      >
                        {view === 'kanban' ? <GridViewIcon sx={{ fontSize: 15 }} /> : <ViewListIcon sx={{ fontSize: 15 }} />}
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              )}

              {onAddItem && (
                <Button
                  size="small"
                  startIcon={<AddIcon sx={{ fontSize: '16px !important' }} />}
                  onClick={handleOpenAdd}
                  sx={{
                    fontSize: '0.7rem', fontWeight: 800, borderRadius: '8px', px: 1.6, height: 32,
                    background: ctaGradient(135), color: DS.onAccent,
                    '&:hover': { background: ctaGradient(135), filter: 'brightness(1.08)' },
                  }}
                >
                  {subTab === 3 || prodCombinado ? 'Conteúdo' : BOARDS[subTab].label}
                </Button>
              )}
            </Box>

            <Box sx={{ px: 2, pb: 1.2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.8, pl: 1.2, pr: 0.5, py: 0.5,
                borderRadius: '11px', border: `1px solid ${DS.border}`, bgcolor: DS.surface,
              }}>
                <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.t3 }}>
                  Cliente
                </Typography>
                <Box
                  {...clickable(() => setFilterClient('all'))}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700,
                    bgcolor: filterClient === 'all' ? DS.accent : 'transparent',
                    color: filterClient === 'all' ? DS.onAccent : DS.t2,
                    border: `1px solid ${filterClient === 'all' ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                  }}
                >
                  Todos
                </Box>
                <TextField
                  select size="small" value={filterClient} onChange={e => setFilterClient(e.target.value)}
                  SelectProps={{ renderValue: v => (v === 'all' ? 'Selecionar cliente' : nomeDoCliente(String(v))) }}
                  sx={{ minWidth: { md: 170, lg: 190, xl: 220 }, ...TOOLBAR_FIELD_SX, '& .MuiInputBase-root': { ...TOOLBAR_FIELD_SX['& .MuiInputBase-root'], height: 28 } }}
                >
                  <MenuItem value="all" sx={{ fontSize: '0.7rem' }}>Todos os clientes</MenuItem>
                  {clientOptions.map(c => <MenuItem key={c} value={c} sx={{ fontSize: '0.7rem' }}>{nomeDoCliente(c)}</MenuItem>)}
                </TextField>
              </Box>

              {abas && subTab < 3 && (
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.6, pl: 1.2, pr: 0.5, py: 0.5,
                borderRadius: '11px', border: `1px solid ${DS.border}`, bgcolor: DS.surface,
              }}>
                <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.t3, mr: 0.2 }}>
                  Tipo
                </Typography>
                {([['todos', 'Todos', 0], ['reel', 'Reel', 0], ['design', 'Design', 1], ['feed', 'Feed', 2]] as const).map(([t, rotulo, aba]) => (
                <Box key={t}
                  {...clickable(() => { setTipoProd(t); setSubTab(aba) })}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap',
                    bgcolor: tipoProd === t ? DS.accent : 'transparent',
                    color: tipoProd === t ? DS.onAccent : DS.t2,
                    border: `1px solid ${tipoProd === t ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: DS.accent },
                  }}
                >
                  {rotulo}
                </Box>
                ))}
              </Box>
              )}

              {abas && subTab < 4 && (
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.6, pl: 1.2, pr: 0.5, py: 0.5,
                borderRadius: '11px', border: `1px solid ${DS.border}`, bgcolor: DS.surface,
              }}>
                <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.t3, mr: 0.2 }}>
                  Encarregado
                </Typography>
                <Box
                  {...clickable(() => setFilterEncarregado('all'))}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap',
                    bgcolor: filterEncarregado === 'all' ? DS.accent : 'transparent',
                    color: filterEncarregado === 'all' ? DS.onAccent : DS.t2,
                    border: `1px solid ${filterEncarregado === 'all' ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: DS.accent },
                  }}
                >
                  Todos
                </Box>
                {responsaveisDaArea(equipe, 'todas').map(e => chaveDoEncarregado(e)).map(u => (
                <Box key={u}
                  {...clickable(() => setFilterEncarregado(v => v === u ? 'all' : u))}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap',
                    bgcolor: filterEncarregado === u ? DS.accent : 'transparent',
                    color: filterEncarregado === u ? DS.onAccent : DS.t2,
                    border: `1px solid ${filterEncarregado === u ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: DS.accent },
                  }}
                >
                  {nomeDoResponsavel(equipe, u).split(' ')[0]}
                </Box>
                ))}
                {gestorDaEquipe && (
                  <Tooltip title="Encarregados e painéis — adicionar, editar funções, vincular perfil">
                    <IconButton size="small" aria-label="Editar encarregados e painéis" onClick={() => setEquipeAberta(true)}
                      sx={{ p: 0.4, color: DS.t3, '&:hover': { color: DS.accent } }}>
                      <ManageAccountsIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              )}

              {abas && subTab < 4 && listaGrupos(equipe).length > 0 && (
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 0.6, pl: 1.2, pr: 0.5, py: 0.5,
                borderRadius: '11px', border: `1px solid ${DS.border}`, bgcolor: DS.surface,
              }}>
                <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.t3, mr: 0.2 }}>
                  Painel
                </Typography>
                <Box
                  {...clickable(() => setFilterGrupo('all'))}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap',
                    bgcolor: filterGrupo === 'all' ? DS.accent : 'transparent',
                    color: filterGrupo === 'all' ? DS.onAccent : DS.t2,
                    border: `1px solid ${filterGrupo === 'all' ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: DS.accent },
                  }}
                >
                  Todos
                </Box>
                {listaGrupos(equipe).map(g => (
                <Box key={g.id}
                  {...clickable(() => setFilterGrupo(v => v === g.id ? 'all' : g.id))}
                  sx={{
                    px: 1.2, height: 26, display: 'flex', alignItems: 'center', borderRadius: '999px', cursor: 'pointer',
                    fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap',
                    bgcolor: filterGrupo === g.id ? DS.accent : 'transparent',
                    color: filterGrupo === g.id ? DS.onAccent : DS.t2,
                    border: `1px solid ${filterGrupo === g.id ? DS.accent : DS.border}`,
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: DS.accent },
                  }}
                >
                  {g.nome}
                </Box>
                ))}
              </Box>
              )}

              {board && (
                <TextField
                  size="small"
                  value={boardSearch}
                  onChange={e => setBoardSearch(e.target.value)}
                  placeholder="Buscar card ou cliente…"
                  sx={{ minWidth: { md: 170, lg: 200, xl: 240 }, ...TOOLBAR_FIELD_SX }}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ fontSize: 15, color: DS.t3, mr: 0.6 }} />,
                    endAdornment: boardSearch ? (
                      <Box
                        {...clickable(() => setBoardSearch(''))}
                        aria-label="Limpar busca"
                        sx={{ cursor: 'pointer', fontSize: '0.85rem', lineHeight: 1, px: 0.3, color: DS.t3, '&:hover': { color: DS.t1 } }}
                      >×</Box>
                    ) : undefined,
                  }}
                />
              )}

              {board && (
                <Button
                  size="small"
                  onClick={e => setFiltersAnchor(e.currentTarget)}
                  startIcon={<FilterListIcon sx={{ fontSize: '15px !important' }} />}
                  sx={toolbarBtnSx(activeFilters.length > 0)}
                >
                  Filtros{activeFilters.length > 0 ? ` · ${activeFilters.length}` : ''}
                </Button>
              )}

              {board && activeFilters.map(f => (
                <Chip
                  key={f.key}
                  label={f.label}
                  size="small"
                  onDelete={f.clear}
                  sx={{
                    height: 26, fontSize: '0.64rem', fontWeight: 600, borderRadius: '7px',
                    bgcolor: `${DS.accent}14`, color: DS.accent, border: `1px solid ${DS.borderHov}`,
                    '& .MuiChip-deleteIcon': { fontSize: 14, color: `${DS.accent}aa`, '&:hover': { color: DS.accent } },
                  }}
                />
              ))}
              {board && activeFilters.length > 1 && (
                <Box
                  {...clickable(clearAll)}
                  sx={{ fontSize: '0.64rem', color: DS.t3, cursor: 'pointer', px: 0.5, '&:hover': { color: DS.t1 } }}
                >
                  Limpar
                </Box>
              )}

              <Box sx={{ flex: 1 }} />

              {kpis.map(k => (
                <Typography key={k.label} sx={{ fontSize: '0.68rem', color: DS.t3, lineHeight: 1, whiteSpace: 'nowrap' }}>
                  <Box component="span" sx={{ fontWeight: 800, color: k.color, mr: 0.5, fontVariantNumeric: 'tabular-nums' }}>{k.value}</Box>
                  {k.label}
                </Typography>
              ))}
              {kpiData && board && (
                <Tooltip title={resumoExtra.length ? resumoExtra.join(' · ') : ''}>
                  <Typography sx={{ fontSize: '0.68rem', color: DS.t3, lineHeight: 1, whiteSpace: 'nowrap', cursor: resumoExtra.length ? 'help' : 'default' }}>
                    <Box component="span" sx={{ fontWeight: 800, color: DS.t1, mr: 0.5, fontVariantNumeric: 'tabular-nums' }}>{kpiData.total}</Box>
                    no quadro
                  </Typography>
                </Tooltip>
              )}
              {board && !semVisaoEquipe && (
                <Tooltip title="Carga da equipe">
                  <Button
                    size="small"
                    onClick={() => setShowCapacity(v => !v)}
                    aria-label="Carga da equipe"
                    sx={{ ...toolbarBtnSx(showCapacity), px: 0.9 }}
                  >
                    <GroupsIcon sx={{ fontSize: 16 }} />
                  </Button>
                </Tooltip>
              )}
            </Box>

            {/* Menu "Filtros" — tudo que antes eram quatro linhas de chips */}
            <Popover
              open={!!filtersAnchor}
              anchorEl={filtersAnchor}
              onClose={() => setFiltersAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              slotProps={{ paper: { sx: { mt: 0.8, p: 2, width: 320, bgcolor: DS.surface, border: `1px solid ${DS.border}`, borderRadius: '12px' } } }}
            >
              {!semVisaoEquipe && currentUser && NAME_MAP[currentUser] && (
                <FilterSection title="Responsável">
                  <FilterOption active={filterResponsible === currentUser} onClick={() => setFilterResponsible(v => v === currentUser ? 'all' : currentUser)}>
                    Só o meu trabalho
                  </FilterOption>
                  {Object.keys(NAME_MAP).filter(k => k !== currentUser).map(k => (
                    <FilterOption key={k} active={filterResponsible === k} onClick={() => setFilterResponsible(v => v === k ? 'all' : k)}>
                      {cap(k)}
                    </FilterOption>
                  ))}
                </FilterSection>
              )}
              <FilterSection title="Situação">
                <FilterOption active={filterToday} onClick={() => { setFilterToday(v => !v); setFilterOverdue(false); setFilterStuck(false) }}>Hoje</FilterOption>
                <FilterOption active={filterOverdue} onClick={() => { setFilterOverdue(v => !v); setFilterToday(false); setFilterStuck(false) }}>Atrasados</FilterOption>
                <FilterOption active={filterStuck} onClick={() => { setFilterStuck(v => !v); setFilterToday(false); setFilterOverdue(false) }}>Sem movimento</FilterOption>
              </FilterSection>
              <FilterSection title="Prioridade">
                {(['alta', 'media', 'baixa'] as const).map(p => (
                  <FilterOption key={p} active={filterPriority === p} onClick={() => setFilterPriority(v => v === p ? 'all' : p)}>
                    {p === 'media' ? 'Média' : cap(p)}
                  </FilterOption>
                ))}
              </FilterSection>
              <FilterSection title="Prévia do criativo">
                <FilterOption active={filterPreview === 'ready'} onClick={() => setFilterPreview(v => v === 'ready' ? 'all' : 'ready')}>Com prévia</FilterOption>
                <FilterOption active={filterPreview === 'missing'} onClick={() => setFilterPreview(v => v === 'missing' ? 'all' : 'missing')}>Sem prévia</FilterOption>
              </FilterSection>
              {activeFilters.length > 0 && (
                <Button size="small" onClick={clearAll} sx={{ mt: 0.5, fontSize: '0.66rem', color: DS.t2, px: 0, minWidth: 0, '&:hover': { color: DS.t1, bgcolor: 'transparent' } }}>
                  Limpar filtros
                </Button>
              )}
            </Popover>
          </Box>
        )
      })()}

      {/* ── Capacity panel ───────────────────────────────────── */}
      {showCapacity && subTab < 4 && !semVisaoEquipe && (
        <Box sx={{ px: 2, py: 1, display: 'flex', gap: 0.8, flexWrap: 'wrap', alignItems: 'center',
          borderBottom: `1px solid ${DS.border}`, flexShrink: 0 }}>
          {capacityData.map(m => (
            <Tooltip key={m.key} title={`${m.info.role} — ${m.count} tarefa${m.count !== 1 ? 's' : ''} ativa${m.count !== 1 ? 's' : ''} · ${m.level}`}>
              <Box {...clickable(() => setFilterResponsible(v => v === m.key ? 'all' : m.key))}
                sx={{ display: 'flex', alignItems: 'center', gap: 0.6, px: 1, py: 0.5, borderRadius: '8px', cursor: 'pointer',
                  bgcolor: filterResponsible === m.key ? `${DS.accent}14` : 'transparent',
                  border: `1px solid ${filterResponsible === m.key ? DS.borderHov : DS.border}`,
                  transition: 'all 0.15s ease', '&:hover': { borderColor: DS.borderHov } }}>
                <Typography sx={{ fontSize: '0.64rem', fontWeight: 600, color: DS.t2, lineHeight: 1 }}>
                  {m.key.charAt(0).toUpperCase() + m.key.slice(1)}
                </Typography>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: m.color, flexShrink: 0 }} />
                <Typography sx={{ fontSize: '0.64rem', fontWeight: 800, color: DS.t1, lineHeight: 1 }}>{m.count}</Typography>
              </Box>
            </Tooltip>
          ))}
          <Typography sx={{ fontSize: '0.58rem', color: DS.t3, ml: 0.5 }}>
            carga: ≤3 leve · 4–6 média · 7–10 alta · +10 sobrecarga
          </Typography>
        </Box>
      )}

      {/* ── Painéis por responsável (Vídeo e Design) ──────────── */}
      {/* Filtrar pela gaveta de alguém mostra a fila inteira da pessoa — isso é
          visão de equipe (só sócio). Atribuir continua: na criação, no card e
          em lote. */}
      {areaAtual && boardFixo === undefined && !semVisaoEquipe && (
        <PaineisBar
          area={areaAtual}
          paineis={paineisArea}
          contagem={contagemPaineis}
          ativo={painelFiltro}
          onSelecionar={v => setPainelAtivo(prev => ({ ...prev, [areaAtual]: v }))}
          onCriar={(nome, membro) => mudarPaineis(criarPainel(paineisStore, areaAtual, nome, membro))}
          onEditar={(id, patch) => mudarPaineis(editarPainel(paineisStore, id, patch))}
          onReordenar={(id, dir) => mudarPaineis(reordenarPainel(paineisStore, areaAtual, id, dir))}
          onRemover={id => {
            const r = removerPainel(paineisStore, atribuicoes, id)
            mudarPaineis(r.store)
            mudarAtribuicoes(r.atrib)
            if (painelFiltro === id) setPainelAtivo(prev => ({ ...prev, [areaAtual]: 'todos' }))
          }}
        />
      )}

      {/* ── Bulk action bar ───────────────────────────────────── */}
      {bulkMode && bulkSelected.size > 0 && (
        <Box sx={{
          px: 2, py: 0.9, display: 'flex', alignItems: 'center', gap: 1.2, flexWrap: 'wrap',
          borderBottom: '1px solid rgba(255,122,0,0.2)', bgcolor: 'rgba(255,122,0,0.06)',
          animation: 'slideDown 0.18s ease both',
          '@keyframes slideDown': { '0%': { opacity: 0, transform: 'translateY(-6px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
          flexShrink: 0,
        }}>
          <Typography sx={{ fontSize: '0.7rem', color: DS.accent, fontWeight: 700 }}>
            {bulkSelected.size} card{bulkSelected.size !== 1 ? 's' : ''} selecionado{bulkSelected.size !== 1 ? 's' : ''}
          </Typography>
          {/* Atribuir em lote é o que desembaralha um board bagunçado: seleciona
              as artes do Diones e joga todas na gaveta dele de uma vez. Card a
              card, ninguém organizaria 40 cards. */}
          {areaAtual && paineisArea.length > 0 && (
            <>
              <Box
                {...clickable(() => {})}
                onClick={(e: React.MouseEvent<HTMLElement>) => setBulkPainelMenu(e.currentTarget)}
                aria-label="Atribuir os cards selecionados a um painel"
                sx={{
                  display: 'flex', alignItems: 'center', gap: 0.5, px: 1.1, minHeight: 26,
                  borderRadius: '8px', cursor: 'pointer', fontSize: '0.63rem', fontWeight: 700,
                  color: DS.purpleSoft, border: `1px solid ${DS.purpleSoft}55`,
                  bgcolor: `${DS.purpleSoft}12`,
                  '&:hover': { bgcolor: `${DS.purpleSoft}22` }, transition: 'all 0.15s ease',
                }}
              >
                👤 Atribuir a painel
              </Box>
              <Menu
                anchorEl={bulkPainelMenu}
                open={!!bulkPainelMenu}
                onClose={() => setBulkPainelMenu(null)}
              >
                {paineisArea.map(p => (
                  <MenuItem
                    key={p.id}
                    onClick={() => {
                      mudarAtribuicoes(atribuirCards(atribuicoes, [...bulkSelected], p.id))
                      setBulkPainelMenu(null)
                      // Limpa a seleção: a contagem da gaveta subindo já é a
                      // confirmação, e card ainda marcado depois de atribuir
                      // deixa a dúvida de se a ação valeu.
                      setBulkSelected(new Set())
                    }}
                    sx={{ fontSize: '0.75rem', gap: 1 }}
                  >
                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: p.cor }} />
                    {p.nome}
                  </MenuItem>
                ))}
                <MenuItem
                  onClick={() => {
                    mudarAtribuicoes(atribuirCards(atribuicoes, [...bulkSelected], null))
                    setBulkPainelMenu(null)
                    setBulkSelected(new Set())
                  }}
                  sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
                >
                  Tirar do painel
                </MenuItem>
              </Menu>
            </>
          )}

          <Box sx={{ flex: 1 }} />
          <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary' }}>Mover para:</Typography>
          <TextField
            select size="small" value={bulkStatus}
            onChange={e => setBulkStatus(Number(e.target.value) as Status)}
            sx={{
              minWidth: 170,
              '& .MuiInputBase-root': { fontSize: '0.65rem', height: 26, bgcolor: 'rgba(247,247,245,0.04)' },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,122,0,0.3)' },
            }}
          >
            {activeCols.map(col => (
              <MenuItem key={col.status} value={col.status} sx={{ fontSize: '0.65rem' }}>
                {STATUS_CONFIG[col.status].emoji} {STATUS_CONFIG[col.status].label}
              </MenuItem>
            ))}
          </TextField>
          <Button size="small" variant="contained" onClick={applyBulkStatus} disabled={bulkStatus === 4}
            sx={{ fontSize: '0.65rem', py: 0.3, background: DS.accent, color: DS.onAccent, fontWeight: 700 }}>
            {bulkStatus === 4 ? 'Use Enviar por cliente' : 'Mover'}
          </Button>
          {/* Item 9: Enviar ao cliente — grouped by client */}
          {onBulkSendToClient && subTab === 3 && bulkSelected.size > 0 && (() => {
            const clientGroups: Record<string, number[]> = {}
            bulkSelected.forEach(id => {
              const it = items.find(i => i.i === id)
              if (it) {
                if (!clientGroups[it.c]) clientGroups[it.c] = []
                clientGroups[it.c].push(id)
              }
            })
            const clientNames = Object.keys(clientGroups)
            if (clientNames.length === 0) return null
            if (clientNames.length === 1) {
              return (
                <Button
                  size="small" startIcon={<WhatsAppIcon sx={{ fontSize: 14 }} />}
                  onClick={() => { onBulkSendToClient!(clientNames[0], clientGroups[clientNames[0]]); setBulkMode(false); setBulkSelected(new Set()) }}
                  sx={{ fontSize: '0.65rem', py: 0.3, background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.4)', color: BRAND.whatsapp, fontWeight: 700 }}
                >
                  Enviar {clientGroups[clientNames[0]].length} para {clientNames[0]}
                </Button>
              )
            }
            return (
              <>
                <Button
                  size="small" startIcon={<WhatsAppIcon sx={{ fontSize: 14 }} />}
                  onClick={e => setBulkSendClientMenu(e.currentTarget)}
                  sx={{ fontSize: '0.65rem', py: 0.3, background: 'rgba(37,211,102,0.15)', border: '1px solid rgba(37,211,102,0.4)', color: BRAND.whatsapp, fontWeight: 700 }}
                >
                  Enviar por cliente ▾
                </Button>
                <Menu
                  open={!!bulkSendClientMenu} anchorEl={bulkSendClientMenu}
                  onClose={() => setBulkSendClientMenu(null)}
                  slotProps={{ paper: { sx: { bgcolor: 'rgba(18,18,18,0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(247,247,245,0.1)', borderRadius: 2 } } }}
                >
                  <Box sx={{ px: 1.8, py: 0.8, borderBottom: '1px solid rgba(247,247,245,0.06)' }}>
                    <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.4)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 700 }}>
                      Selecionar cliente
                    </Typography>
                  </Box>
                  {clientNames.map(name => (
                    <MenuItem key={name} onClick={() => {
                      onBulkSendToClient!(name, clientGroups[name])
                      setBulkSendClientMenu(null)
                      setBulkMode(false); setBulkSelected(new Set())
                    }} sx={{ fontSize: '0.72rem', gap: 1.2, py: 0.8 }}>
                      <WhatsAppIcon sx={{ fontSize: 14, color: BRAND.whatsapp }} />
                      <Box>
                        <Typography sx={{ fontSize: '0.72rem', fontWeight: 700 }}>{name}</Typography>
                        <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.4)' }}>{clientGroups[name].length} item{clientGroups[name].length !== 1 ? 's' : ''}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )
          })()}
          {onDelete && (
            <Button size="small" color="error" startIcon={<DeleteOutlineIcon sx={{ fontSize: 13 }} />}
              onClick={() => setBulkDeleteConfirm(true)}
              sx={{ fontSize: '0.65rem', py: 0.3, border: '1px solid rgba(239,68,68,0.4)', '&:hover': { bgcolor: 'rgba(239,68,68,0.1)' } }}>
              Apagar ({bulkSelected.size})
            </Button>
          )}
          <Button size="small" onClick={() => { setBulkMode(false); setBulkSelected(new Set()) }}
            sx={{ fontSize: '0.62rem', color: 'text.secondary' }}>
            Cancelar
          </Button>
        </Box>
      )}

      {/* ── Board ─────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: 'hidden', ...(layoutView === 'table' && subTab < 4 ? {} : { p: 2, pt: 1.5, pb: 1.5 }) }}>
        {(layoutView === 'kanban' || subTab === 4) && (
        <Box sx={{ height: '100%', overflowX: 'auto', overflowY: 'hidden', display: 'flex', gap: 2 }}>

          {/* Coluna pinada de material subido — só no board Social */}
          {subTab === 3 && visibleUploadTasks.length > 0 && (
            <Box sx={{
              width: { md: 220, lg: 240, xl: 270 }, flexShrink: 0,
              display: 'flex', flexDirection: 'column', gap: 1,
              height: '100%', overflowY: 'auto',
              pr: 1,
              borderRight: '1px solid rgba(255,122,0,0.15)',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(247,247,245,0.16) transparent',
            }}>
              {/* Header da coluna */}
              <Box sx={{
                px: 1.2, py: 0.8, borderRadius: '10px',
                background: 'rgba(255,122,0,0.06)',
                border: '1px solid rgba(255,122,0,0.18)',
                display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0,
              }}>
                <Typography sx={{ fontSize: '1rem', lineHeight: 1 }}>📥</Typography>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: DS.accent, letterSpacing: '0.04em', lineHeight: 1 }}>
                    MATERIAL SUBIDO
                  </Typography>
                  <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.35)', lineHeight: 1.3, mt: 0.3 }}>
                    Crie as tarefas e confirme
                  </Typography>
                </Box>
                <Box sx={{
                  minWidth: 20, height: 20, borderRadius: '50%',
                  bgcolor: 'rgba(255,122,0,0.18)', border: '1px solid rgba(255,122,0,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Typography sx={{ fontSize: '0.6rem', fontWeight: 800, color: DS.accent, lineHeight: 1 }}>
                    {visibleUploadTasks.length}
                  </Typography>
                </Box>
              </Box>

              {/* Cards de material */}
              {visibleUploadTasks.map(task => {
                const taskId = task.id
                const dateLabel = new Date(task.sessionDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                return (
                  <Box key={task.id} sx={{
                    borderRadius: '12px', p: 1.4,
                    background: 'rgba(255,122,0,0.04)',
                    border: '1px solid rgba(255,122,0,0.14)',
                    display: 'flex', flexDirection: 'column', gap: 1,
                    animation: 'taskIn 0.22s cubic-bezier(0.16,1,0.3,1) both',
                    '@keyframes taskIn': { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
                  }}>
                    {/* Cliente + data */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.8 }}>
                      <Box sx={{
                        width: 28, height: 28, borderRadius: '8px', flexShrink: 0,
                        background: 'rgba(255,122,0,0.12)',
                        border: '1px solid rgba(255,122,0,0.25)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.8rem',
                      }}>📦</Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', lineHeight: 1.2 }} noWrap>
                          {task.clientName}
                        </Typography>
                        <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.4)', lineHeight: 1 }}>
                          gravação de {dateLabel}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Área do Drive */}
                    {task.driveLink && !(taskId in driveLinkEdits) ? (
                      <Box sx={{ display: 'flex', gap: 0.6 }}>
                        <Button size="small" onClick={() => setDriveViewTask(task)} sx={{
                          flex: 1, fontSize: '0.62rem', fontWeight: 800, borderRadius: '8px', py: 0.5,
                          background: 'rgba(255,122,0,0.10)', border: '1px solid rgba(255,122,0,0.25)', color: DS.accent,
                          '&:hover': { background: 'rgba(255,122,0,0.18)' }, transition: 'all 0.15s ease',
                        }}>
                          📂 Ver materiais
                        </Button>
                        <Box
                          component="a" href={task.driveLink} target="_blank" rel="noopener noreferrer"
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: 28, borderRadius: '8px', flexShrink: 0,
                            background: 'rgba(247,247,245,0.04)', border: '1px solid rgba(247,247,245,0.09)',
                            textDecoration: 'none', color: 'rgba(247,247,245,0.4)', fontSize: '0.65rem',
                            '&:hover': { background: 'rgba(247,247,245,0.08)', borderColor: 'rgba(255,122,0,0.3)' },
                            transition: 'all 0.15s ease',
                          }}
                        >↗</Box>
                        <Box
                          onClick={() => setDriveLinkEdits(prev => ({ ...prev, [taskId]: task.driveLink ?? '' }))}
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: 28, borderRadius: '8px', flexShrink: 0, cursor: 'pointer',
                            background: 'rgba(247,247,245,0.03)', border: '1px solid rgba(247,247,245,0.07)',
                            color: 'rgba(247,247,245,0.3)', fontSize: '0.6rem',
                            '&:hover': { background: 'rgba(247,247,245,0.07)', color: 'rgba(247,247,245,0.6)' },
                            transition: 'all 0.15s ease',
                          }}
                        >✎</Box>
                      </Box>
                    ) : (
                      /* Input para colar link — aparece quando sem link ou editando */
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.35)', letterSpacing: '0.04em', fontWeight: 600 }}>
                          LINK DA PASTA NO DRIVE
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Box
                            component="input"
                            placeholder="Cole o link do Drive aqui..."
                            value={driveLinkEdits[taskId] ?? ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setDriveLinkEdits(prev => ({ ...prev, [taskId]: e.target.value }))
                            }
                            onKeyDown={(e: React.KeyboardEvent) => {
                              if (e.key === 'Enter') saveTaskDriveLink(taskId, driveLinkEdits[taskId] ?? '')
                              if (e.key === 'Escape') setDriveLinkEdits(prev => { const n = { ...prev }; delete n[taskId]; return n })
                            }}
                            sx={{
                              flex: 1, height: 28, px: 1, borderRadius: '7px', fontSize: '0.6rem',
                              background: 'rgba(247,247,245,0.05)', border: '1px solid rgba(255,122,0,0.25)',
                              color: '#fff', outline: 'none',
                              '&:focus': { borderColor: 'rgba(255,122,0,0.5)', background: 'rgba(255,122,0,0.06)' },
                              '&::placeholder': { color: 'rgba(247,247,245,0.2)' },
                              transition: 'all 0.15s ease',
                            }}
                          />
                          <Box
                            onClick={() => saveTaskDriveLink(taskId, driveLinkEdits[taskId] ?? '')}
                            sx={{
                              width: 28, height: 28, borderRadius: '7px', flexShrink: 0, cursor: 'pointer',
                              background: (driveLinkEdits[taskId] ?? '').length > 5 ? 'rgba(32,216,120,0.18)' : 'rgba(247,247,245,0.04)',
                              border: `1px solid ${(driveLinkEdits[taskId] ?? '').length > 5 ? 'rgba(32,216,120,0.35)' : 'rgba(247,247,245,0.08)'}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: (driveLinkEdits[taskId] ?? '').length > 5 ? DS.green : 'rgba(247,247,245,0.2)',
                              fontSize: '0.75rem', fontWeight: 800,
                              '&:hover': { background: 'rgba(32,216,120,0.25)' },
                              transition: 'all 0.15s ease',
                            }}
                          >✓</Box>
                        </Box>
                      </Box>
                    )}

                    {/* Botão confirmar — pendente até clicar */}
                    <Button
                      size="small"
                      fullWidth
                      onClick={() => confirmUploadTask(task.id)}
                      sx={{
                        fontSize: '0.65rem', fontWeight: 800, borderRadius: '8px', py: 0.7,
                        background: ctaGradient(135),
                        color: DS.onAccent,
                        boxShadow: '0 4px 14px rgba(255,122,0,0.3)',
                        '&:hover': { filter: 'brightness(1.08)', transform: 'translateY(-1px)', boxShadow: '0 6px 18px rgba(255,122,0,0.45)' },
                        transition: 'all 0.18s ease',
                      }}
                    >
                      Já criei as tarefas ✓
                    </Button>
                  </Box>
                )
              })}
            </Box>
          )}

          {/* Kanban principal (boards 0-3) */}
          {subTab < 4 && (
            <Box sx={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <ProblemsPanel
                issues={productionIssues}
                onAction={handleIssueAction}
                onOpenCard={handleOpenEdit}
              />
              <Box
                ref={boardScrollRef}
                sx={{
                  flex: 'none', minHeight: 0, cursor: 'grab',
                  overflowX: 'auto', overflowY: 'hidden',
                  // barra nativa escondida — usamos a BoardScrollbar customizada abaixo
                  scrollbarWidth: 'none',
                  '&::-webkit-scrollbar': { display: 'none' },
                }}>
                {BOARDS.slice(0, 4).map((board, i) => (
                  subTab === i ? (
                    <MiniKanban
                      key={board.key}
                      podeMover={(de, para) => podeMover(currentUser, de, para)}
                      ocultarPostagem={isIsolado(currentUser)}
                      items={items} states={states}
                      onStatusChange={onStatusChange}
                      onEdit={canEdit ? handleOpenQuickEdit : undefined}
                      onView={handleOpenEdit}
                      columns={board.cols}
                      filterFn={activeBoardFilter}
                      filterClient={filterClient}
                      bulkMode={bulkMode}
                      bulkSelected={bulkSelected}
                      onBulkToggle={toggleBulk}
                      boardKey={board.key}
                      editorDe={editorDe}
                      onTrocarEditor={areaAtual ? abrirTrocaEditor : undefined}
                      onSendToClient={onSendToClient ? pedirEnvio : undefined}
                      onSendToReview={isSocio(currentUser) || cargoDe(currentUser) === 'social' ? onSendToReview : undefined}
                      onRemindClient={onRemindClient}
                      onReadyDrop={handleReadyDrop}
                      onRetryReady={handleRetryReady}
                      onManualLinkReady={handleManualLinkReady}
                      onSendReadyToReview={handleSendReadyToReview}
                      onOpenReview={(itemId, fileId) => setReviewModal({ itemId, fileId })}
                      onImpedimento={onUpdateState ? (id, texto) => onUpdateState(id, { impedimento: texto ?? '' }) : undefined}
                      onLinkMaterial={onUpdateState ? (id, link) => onUpdateState(id, { linkMaterial: link }) : undefined}
                      onEnviarCliente={onSendToClient && (isSocio(currentUser) || cargoDe(currentUser) === 'social') ? pedirEnvio : undefined}
                    />
                  ) : null
                ))}
              </Box>
              <BoardScrollbar targetRef={boardScrollRef} color={BOARDS[subTab].color} />
            </Box>
          )}

          {/* Board Inbox Drive (board 5) */}
          {subTab === 5 && (
            <Box sx={{ flex: 1, height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ flexShrink: 0 }}>
                <AutomationHealthPanel pendingCount={driveInboxCount} onScanned={refreshInbox} />
              </Box>
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <DriveVideoInbox
                  videos={videos}
                  loading={inboxLoading}
                  allClients={clientOptions}
                  inboxState={inboxState}
                  items={items}
                  states={states}
                  onUpdateState={onUpdateState ?? (() => {})}
                  onRefresh={refreshInbox}
                  onRequestLink={setLinkVideo}
                  onIgnore={handleIgnoreVideo}
                  onIgnoreAll={handleIgnoreAll}
                  onRemindLater={handleRemindLater}
                  onSendToClient={onSendToClient ? pedirEnvio : undefined}
                />
              </Box>
            </Box>
          )}

          {/* Board Roteiros (board 4) */}
          {subTab === 4 && (
            <RoteirosBoard
              roteiros={roteiros}
              clientFolders={clientFolders}
              filterClient={filterClient}
              viewMonth={roteiroViewMonth}
              viewYear={roteiroViewYear}
              onMonthChange={(m, y) => { setRoteiroViewMonth(m); setRoteiroViewYear(y) }}
              onUpdateRoteiro={onUpdateRoteiro}
              onImportBatch={onImportRoteiroBatch}
              onDeleteMany={onDeleteManyRoteiros}
              onAddRoteiro={onAddRoteiro}
              allClients={allClients}
              currentUser={currentUser}
            />
          )}
        </Box>
        )}

        {/* ── Table view (boards 0-3 only) ──────────────────── */}
        {layoutView === 'table' && subTab < 4 && (
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

            {/* Sub-tabs + search bar */}
            <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1, borderBottom: '1px solid rgba(247,247,245,0.05)', flexShrink: 0, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {([
                  { key: 'all' as const, label: 'Todas', emoji: '' },
                  { key: 0 as const, label: 'Vídeos', emoji: '🎬' },
                  { key: 1 as const, label: 'Design', emoji: '🎨' },
                  { key: 2 as const, label: 'Feed', emoji: '📸' },
                  { key: 3 as const, label: 'Social', emoji: '📱' },
                ]).map(tab => {
                  const active = tableFilterBoard === tab.key
                  const color = tab.key === 'all' ? DS.accent : BOARDS[tab.key as number].color
                  const cnt = tableCountByBoard[String(tab.key)]
                  return (
                    <Box key={String(tab.key)} onClick={() => { setTableFilterBoard(tab.key); setTablePage(0) }}
                      sx={{ px: 1.2, py: 0.4, borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.6,
                        bgcolor: active ? `${color}15` : 'transparent',
                        border: `1px solid ${active ? color + '35' : 'rgba(247,247,245,0.06)'}`,
                        color: active ? color : 'rgba(247,247,245,0.4)',
                        transition: 'all 0.15s ease',
                        '&:hover': { bgcolor: active ? `${color}20` : 'rgba(247,247,245,0.04)' } }}>
                      {tab.emoji && <Typography sx={{ fontSize: '0.68rem', lineHeight: 1 }}>{tab.emoji}</Typography>}
                      <Typography sx={{ fontSize: '0.65rem', fontWeight: active ? 700 : 500, lineHeight: 1 }}>{tab.label}</Typography>
                      <Box sx={{ px: 0.6, borderRadius: '5px', bgcolor: active ? `${color}20` : 'rgba(247,247,245,0.07)', fontSize: '0.56rem', fontWeight: 700, color: active ? color : 'rgba(247,247,245,0.28)', lineHeight: 1.7 }}>{cnt}</Box>
                    </Box>
                  )
                })}
              </Box>
              <Box sx={{ flex: 1 }} />
              <TextField size="small" placeholder="Buscar título ou cliente..." value={tableSearch}
                onChange={e => { setTableSearch(e.target.value); setTablePage(0) }}
                sx={{
                  width: { md: 200, lg: 240, xl: 280 },
                  '& .MuiInputBase-root': { fontSize: '0.68rem', height: 30, bgcolor: 'rgba(247,247,245,0.04)', borderRadius: '8px' },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(247,247,245,0.10)', borderRadius: '8px' },
                  '& input::placeholder': { color: 'rgba(247,247,245,0.22)', opacity: 1 },
                }}
                InputProps={{ startAdornment: <SearchIcon sx={{ fontSize: 14, color: 'rgba(247,247,245,0.28)', mr: 0.5 }} /> }}
              />
              <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.28)', flexShrink: 0 }}>
                {tableItems.length} item{tableItems.length !== 1 ? 's' : ''}
              </Typography>
            </Box>

            {/* ── Filter bar: status + hide-published toggle ── */}
            <Box sx={{ px: 2, py: 0.8, display: 'flex', alignItems: 'center', gap: 1, borderBottom: `1px solid ${DS.grid}`, flexShrink: 0, flexWrap: 'wrap', bgcolor: 'rgba(247,247,245,0.01)' }}>
              {/* Toggle publicados */}
              <Box onClick={() => { setTableHidePublished(p => !p); setTableStatusFilter('all'); setTablePage(0) }}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 0.6, px: 1, py: 0.38, borderRadius: '7px', cursor: 'pointer',
                  bgcolor: tableHidePublished ? 'rgba(32,216,120,0.1)' : 'rgba(247,247,245,0.05)',
                  border: `1px solid ${tableHidePublished ? 'rgba(32,216,120,0.3)' : 'rgba(247,247,245,0.1)'}`,
                  transition: 'all 0.15s',
                }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tableHidePublished ? DS.green : 'rgba(247,247,245,0.25)', transition: 'all 0.15s' }} />
                <Typography sx={{ fontSize: '0.59rem', fontWeight: 700, color: tableHidePublished ? DS.green : 'rgba(247,247,245,0.4)', lineHeight: 1 }}>
                  {tableHidePublished ? 'Ocultar publicados' : 'Ver todos'}
                </Typography>
              </Box>

              {/* Filtro por status */}
              <Box sx={{ display: 'flex', gap: 0.4, flexWrap: 'wrap' }}>
                <Box onClick={() => { setTableStatusFilter('all'); setTablePage(0) }}
                  sx={{
                    px: 0.9, py: 0.3, borderRadius: '6px', cursor: 'pointer',
                    bgcolor: tableStatusFilter === 'all' ? 'rgba(255,122,0,0.12)' : 'rgba(247,247,245,0.04)',
                    border: `1px solid ${tableStatusFilter === 'all' ? 'rgba(255,122,0,0.35)' : 'rgba(247,247,245,0.07)'}`,
                    transition: 'all 0.12s',
                  }}>
                  <Typography sx={{ fontSize: '0.57rem', fontWeight: 700, color: tableStatusFilter === 'all' ? DS.accent : 'rgba(247,247,245,0.3)', lineHeight: 1 }}>Todos</Typography>
                </Box>
                {(tableHidePublished ? [0,1,2,3,4,5,6] : [0,1,2,3,4,5,6,7]).map(s => {
                  const cfg = STATUS_CONFIG[s as keyof typeof STATUS_CONFIG]
                  if (!cfg) return null
                  const active = tableStatusFilter === s
                  return (
                    <Box key={s} onClick={() => { setTableStatusFilter(active ? 'all' : s); setTablePage(0) }}
                      sx={{
                        px: 0.9, py: 0.3, borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 0.45,
                        bgcolor: active ? `${cfg.color}12` : 'rgba(247,247,245,0.03)',
                        border: `1px solid ${active ? cfg.color + '35' : 'rgba(247,247,245,0.06)'}`,
                        transition: 'all 0.12s',
                        '&:hover': { bgcolor: `${cfg.color}10`, borderColor: cfg.color + '28' },
                      }}>
                      <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: cfg.color, flexShrink: 0 }} />
                      <Typography sx={{ fontSize: '0.57rem', fontWeight: active ? 700 : 500, color: active ? cfg.color : 'rgba(247,247,245,0.35)', lineHeight: 1 }}>{cfg.label}</Typography>
                    </Box>
                  )
                })}
              </Box>
            </Box>

            {/* Table header */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { md: '1fr 140px 72px 130px 108px 140px 78px 72px 34px', xl: '1.2fr 160px 82px 150px 118px 156px 88px 80px 34px' },
              px: 2, py: 0.8, gap: { md: 1, xl: 1.5 },
              borderBottom: '1px solid rgba(247,247,245,0.07)', flexShrink: 0,
            }}>
              {['Título', 'Cliente', 'Tipo', 'Responsável', 'Prazo', 'Status', 'Prioridade', 'Progresso', ''].map(col => (
                <Typography key={col} onClick={col === 'Prazo' ? () => { setTableSortDir(d => d === 'asc' ? 'desc' : 'asc'); setTablePage(0) } : undefined}
                  sx={{
                    fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
                    color: col === 'Prazo' ? 'rgba(247,247,245,0.45)' : 'rgba(247,247,245,0.25)',
                    cursor: col === 'Prazo' ? 'pointer' : 'default',
                    display: 'flex', alignItems: 'center', gap: 0.4,
                    '&:hover': col === 'Prazo' ? { color: DS.accent } : {},
                    transition: 'color 0.15s',
                  }}>
                  {col}
                  {col === 'Prazo' && (
                    <Typography component="span" sx={{ fontSize: '0.6rem', color: 'inherit' }}>
                      {tableSortDir === 'asc' ? '↑' : '↓'}
                    </Typography>
                  )}
                </Typography>
              ))}
            </Box>

            {/* Table rows */}
            <Box sx={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: 'rgba(247,247,245,0.16) transparent', '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { background: 'rgba(255,122,0,0.4)', borderRadius: 4 } }}>
              {tableItems.slice(tablePage * TABLE_PAGE_SIZE, (tablePage + 1) * TABLE_PAGE_SIZE).map(item => {
                const st = states[item.i] ?? { status: item.s, title: '', link: '', caption: '', notes: '' }
                const statusCfg = STATUS_CONFIG[st.status] ?? STATUS_CONFIG[0]
                // Tabela de quem produz mostra a ENTREGA; a postagem é do Social.
                const refData = isIsolado(currentUser) || ehApenasEntrega(st) ? st.deliveryDate : item.dt
                const dtMs = refData ? new Date(refData).setHours(0, 0, 0, 0) : NaN
                const todayMs = new Date().setHours(0, 0, 0, 0)
                const diffDays = Math.round((dtMs - todayMs) / 86400000)
                const isLate = diffDays < 0 && isOpenStatus(st.status)
                const typeColor = TYPE_COLOR[item.tp] ?? '#888'
                const resp = st.responsible ? (NAME_MAP[st.responsible as keyof typeof NAME_MAP] ?? null) : null
                const priorityColor = st.priority === 'alta' ? DS.red : st.priority === 'media' ? DS.amber : DS.orangeDim
                const progress = Math.round((statusRank(st.status) / (STATUS_ORDER.length - 1)) * 100)
                return (
                  <Box key={item.i} onClick={() => handleOpenEdit(item.i)} sx={{
                    display: 'grid',
                    gridTemplateColumns: { md: '1fr 140px 72px 130px 108px 140px 78px 72px 34px', xl: '1.2fr 160px 82px 150px 118px 156px 88px 80px 34px' },
                    px: 2, py: 0.85, gap: { md: 1, xl: 1.5 }, alignItems: 'center',
                    borderBottom: '1px solid rgba(247,247,245,0.032)',
                    cursor: 'pointer', transition: 'background 0.1s ease',
                    '&:hover': { bgcolor: 'rgba(247,247,245,0.03)' },
                  }}>
                    {/* Título */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, minWidth: 0 }}>
                      {bulkMode && (
                        <Box onClick={e => { e.stopPropagation(); toggleBulk(item.i) }}
                          sx={{ width: 14, height: 14, borderRadius: '3px', flexShrink: 0, cursor: 'pointer',
                            border: `1.5px solid ${bulkSelected.has(item.i) ? DS.accent : 'rgba(247,247,245,0.2)'}`,
                            bgcolor: bulkSelected.has(item.i) ? 'rgba(255,122,0,0.18)' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {bulkSelected.has(item.i) && <Box sx={{ width: 6, height: 6, bgcolor: DS.accent, borderRadius: '1px' }} />}
                        </Box>
                      )}
                      <Typography sx={{ fontSize: '0.78rem', lineHeight: 1, flexShrink: 0 }}>{TYPE_EMOJI[item.tp] ?? '📄'}</Typography>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'rgba(247,247,245,0.88)', lineHeight: 1.25 }} noWrap>
                          {st.title || item.n}
                        </Typography>
                        {isLate && <Typography sx={{ fontSize: '0.5rem', fontWeight: 700, color: DS.red, lineHeight: 1, letterSpacing: '0.04em' }}>ATRASADO</Typography>}
                      </Box>
                    </Box>
                    {/* Cliente */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
                      <Box sx={{ width: 20, height: 20, borderRadius: '5px', bgcolor: 'rgba(255,122,0,0.12)', border: '1px solid rgba(255,122,0,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Typography sx={{ fontSize: '0.48rem', fontWeight: 800, color: DS.accent, lineHeight: 1 }}>{item.c.slice(0, 2).toUpperCase()}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: '0.65rem', color: 'rgba(247,247,245,0.68)', fontWeight: 500 }} noWrap>{nomeDoCliente(item.c)}</Typography>
                    </Box>
                    {/* Tipo */}
                    <Box sx={{ px: 0.65, py: 0.22, borderRadius: '6px', bgcolor: typeColor === '#888' ? 'rgba(247,247,245,0.05)' : `${typeColor}14`, border: `1px solid ${typeColor === '#888' ? 'rgba(247,247,245,0.08)' : typeColor + '28'}`, display: 'inline-flex', width: 'fit-content' }}>
                      <Typography sx={{ fontSize: '0.57rem', fontWeight: 700, color: typeColor === '#888' ? 'rgba(247,247,245,0.42)' : typeColor, lineHeight: 1 }}>{item.tp}</Typography>
                    </Box>
                    {/* Responsável */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                      {resp ? (
                        <>
                          <Typography sx={{ fontSize: '0.7rem', lineHeight: 1, flexShrink: 0 }}>{resp.emoji}</Typography>
                          <Typography sx={{ fontSize: '0.62rem', color: resp.color, fontWeight: 600 }} noWrap>
                            {st.responsible!.charAt(0).toUpperCase() + st.responsible!.slice(1)}
                          </Typography>
                        </>
                      ) : (
                        <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.18)' }}>—</Typography>
                      )}
                    </Box>
                    {/* Prazo */}
                    <Box>
                      <Typography sx={{ fontSize: '0.64rem', fontWeight: isLate ? 700 : 400, color: isLate ? DS.red : diffDays === 0 ? DS.amber : 'rgba(247,247,245,0.62)', lineHeight: 1.3 }}>
                        {refData ? new Date(refData).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'sem entrega'}
                      </Typography>
                      <Typography sx={{ fontSize: '0.54rem', color: isLate ? DS.red : diffDays === 0 ? DS.amber : 'rgba(247,247,245,0.28)', fontWeight: (isLate || diffDays === 0) ? 700 : 400, lineHeight: 1 }}>
                        {!refData ? '' : isLate ? `${-diffDays}d atrasado` : diffDays === 0 ? 'hoje' : `em ${diffDays}d`}
                      </Typography>
                    </Box>
                    {/* Status */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 0.7, py: 0.28, borderRadius: '7px', bgcolor: `${statusCfg.color}10`, border: `1px solid ${statusCfg.color}24`, width: 'fit-content', maxWidth: '100%' }}>
                      <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: statusCfg.color, flexShrink: 0 }} />
                      <Typography sx={{ fontSize: '0.57rem', fontWeight: 700, color: statusCfg.color, lineHeight: 1 }} noWrap>{statusCfg.label}</Typography>
                    </Box>
                    {/* Prioridade */}
                    {st.priority ? (
                      <Box sx={{ px: 0.65, py: 0.22, borderRadius: '6px', bgcolor: `${priorityColor}12`, border: `1px solid ${priorityColor}24`, display: 'inline-flex', width: 'fit-content' }}>
                        <Typography sx={{ fontSize: '0.57rem', fontWeight: 700, color: priorityColor, lineHeight: 1, textTransform: 'capitalize' }}>{st.priority}</Typography>
                      </Box>
                    ) : (
                      <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.15)' }}>—</Typography>
                    )}
                    {/* Progresso */}
                    <Box>
                      <Typography sx={{ fontSize: '0.55rem', fontWeight: 700, color: 'rgba(247,247,245,0.42)', lineHeight: 1, mb: 0.35 }}>{progress}%</Typography>
                      <Box sx={{ height: 3, borderRadius: '2px', bgcolor: 'rgba(247,247,245,0.07)', overflow: 'hidden' }}>
                        <Box sx={{ height: '100%', borderRadius: '2px', width: `${progress}%`, bgcolor: statusCfg.color, transition: 'width 0.3s ease' }} />
                      </Box>
                    </Box>
                    {/* Ações */}
                    <IconButton size="small" onClick={e => { e.stopPropagation(); handleOpenEdit(item.i) }}
                      sx={{ width: 24, height: 24, color: 'rgba(247,247,245,0.22)', '&:hover': { color: DS.accent, bgcolor: 'rgba(255,122,0,0.1)' } }}>
                      <MoreVertIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </Box>
                )
              })}
              {tableItems.length === 0 && (
                <Box sx={{ py: 7, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.18)' }}>Nenhum item encontrado</Typography>
                </Box>
              )}
            </Box>

            {/* Pagination */}
            {tableItems.length > TABLE_PAGE_SIZE && (
              <Box sx={{ px: 2, py: 0.9, display: 'flex', alignItems: 'center', gap: 0.8, borderTop: '1px solid rgba(247,247,245,0.05)', flexShrink: 0, flexWrap: 'wrap' }}>
                <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.3)' }}>
                  {tablePage * TABLE_PAGE_SIZE + 1}–{Math.min((tablePage + 1) * TABLE_PAGE_SIZE, tableItems.length)} de {tableItems.length}
                </Typography>
                <Box sx={{ flex: 1 }} />
                {Array.from({ length: Math.min(Math.ceil(tableItems.length / TABLE_PAGE_SIZE), 10) }, (_, i) => (
                  <Box key={i} onClick={() => setTablePage(i)} sx={{
                    width: 24, height: 24, borderRadius: '6px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    bgcolor: tablePage === i ? 'rgba(255,122,0,0.15)' : 'rgba(247,247,245,0.04)',
                    border: `1px solid ${tablePage === i ? 'rgba(255,122,0,0.4)' : 'rgba(247,247,245,0.08)'}`,
                    color: tablePage === i ? DS.accent : 'rgba(247,247,245,0.38)',
                    fontSize: '0.6rem', fontWeight: 700, transition: 'all 0.15s ease',
                  }}>
                    {i + 1}
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* ── Visualizador Drive ──────────────────────────────── */}
      <Dialog
        open={Boolean(driveViewTask)}
        onClose={() => setDriveViewTask(null)}
        maxWidth="md" fullWidth
        slotProps={{ paper: { sx: {
          background: 'rgba(10,10,10,0.98)', backdropFilter: 'blur(40px)',
          border: '1px solid rgba(255,122,0,0.18)', borderRadius: '20px',
          overflow: 'hidden',
        }}}}
      >
        <Box sx={{
          px: 2.5, py: 1.8, display: 'flex', alignItems: 'center', gap: 1.5,
          borderBottom: '1px solid rgba(247,247,245,0.06)',
        }}>
          <Box sx={{
            width: 34, height: 34, borderRadius: '10px', flexShrink: 0,
            background: 'rgba(255,122,0,0.12)', border: '1px solid rgba(255,122,0,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
          }}>📂</Box>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff', lineHeight: 1 }}>
              {driveViewTask?.clientName}
            </Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.35)', lineHeight: 1.4 }}>
              Material subido · gravação de{' '}
              {driveViewTask && new Date(driveViewTask.sessionDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.8 }}>
            {driveViewTask?.driveLink && (
              <Box
                component="a" href={driveViewTask.driveLink} target="_blank" rel="noopener noreferrer"
                sx={{
                  display: 'flex', alignItems: 'center', gap: 0.5, px: 1.2, py: 0.5, borderRadius: '8px',
                  background: 'rgba(255,122,0,0.08)', border: '1px solid rgba(255,122,0,0.2)',
                  textDecoration: 'none', color: DS.accent, fontSize: '0.62rem', fontWeight: 700,
                  '&:hover': { background: 'rgba(255,122,0,0.16)' }, transition: 'all 0.15s ease',
                }}
              >
                ↗ Abrir no Drive
              </Box>
            )}
            <IconButton size="small" onClick={() => setDriveViewTask(null)}
              sx={{ color: 'rgba(247,247,245,0.4)', '&:hover': { color: '#fff', bgcolor: 'rgba(247,247,245,0.06)' } }}>
              <Box sx={{ fontSize: '1rem', lineHeight: 1, pb: 0.2 }}>✕</Box>
            </IconButton>
          </Box>
        </Box>
        <Box sx={{ position: 'relative', height: { md: '60vh', xl: '65vh' }, bgcolor: '#fff' }}>
          {driveViewTask?.driveLink && (
            <Box
              component="iframe"
              src={getDriveEmbedUrl(driveViewTask.driveLink)}
              sx={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
              title="Drive materials"
              allow="autoplay"
            />
          )}
        </Box>
      </Dialog>

      {/* ── Add dialog ──────────────────────────────────────── */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="xs" fullWidth
        slotProps={{ paper: { sx: { background: 'rgba(12,12,12,0.98)', backdropFilter: 'blur(20px)', border: `1px solid ${BOARDS[subTab].color}30`, borderRadius: 3 } } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ fontSize: '1.1rem', lineHeight: 1 }}>{BOARDS[subTab].emoji}</Box>
            <Box sx={{ flex: 1 }}>
              <Typography fontWeight={800} sx={{ fontSize: '0.95rem' }}>
                {subTab === 4 ? `Novo card — ${BOARDS[subTab].label}` : 'Novo conteúdo'}
              </Typography>
              <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>
                {subTab === 4 ? `Adicionar à produção de ${BOARDS[subTab].label.toLowerCase()}` : subTab === 3 ? 'Entra na Programação como Aprovado' : 'Entra em A fazer na Produção'}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        {subTab !== 4 ? (
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: '8px !important' }}>
          {/* Card novo com só o que a equipe usa (2026-09-29): cliente, tipo, nome,
              responsável, entrega, postagem, material e roteiro. Status nasce no
              começo do quadro (A fazer / Aprovado na Programação). */}
          <Box>
            <Typography variant="caption" sx={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', mb: 0.7, display: 'block' }}>
              Finalidade
            </Typography>
            <ToggleButtonGroup exclusive value={addSoEntrega ? 'entrega' : 'postagem'} size="small" fullWidth onChange={(_, v) => {
              if (!v) return
              setAddSoEntrega(v === 'entrega')
              // O campo livre trabalha com o NOME; a lista, com o id. Cliente avulso não
              // passa para Postagem: postagem é só da carteira.
              setAddClient(v === 'entrega' ? nomeDoCliente(addClient) : resolverCliente(addClient, clientOptions, carregarCarteira()) ?? '')
            }}>
              {([['postagem', 'Postagem'], ['entrega', 'Apenas entrega']] as const).map(([v, rotulo]) => (
                <ToggleButton key={v} value={v} sx={{
                  fontSize: { xs: '0.68rem', xl: '0.76rem' }, fontWeight: 700, py: 0.6,
                  '&.Mui-selected': { color: DS.accent, bgcolor: `${DS.accent}18`, borderColor: `${DS.accent}50` },
                }}>{rotulo}</ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Typography sx={{ fontSize: { xs: '0.66rem', xl: '0.74rem' }, color: DS.t3, mt: 0.6 }}>
              {addSoEntrega ? 'Só para entregar: não vai para o Calendário e não tem data de postagem.' : 'Vai ser publicado: aparece em Produções e no Calendário.'}
            </Typography>
          </Box>

          {addSoEntrega ? (
            <Autocomplete
              freeSolo size="small" options={clientOptions} getOptionLabel={nomeDoCliente}
              inputValue={addClient} onInputChange={(_, v) => setAddClient(v)}
              slotProps={{ listbox: { sx: { fontSize: '0.78rem' } } }}
              renderInput={params => (
                <TextField {...params} label="Cliente" error={addClienteDesativado}
                  helperText={addClienteDesativado ? 'Cliente desativado — reative em Clientes → Todos os clientes.' : 'Escolha da carteira ou digite o nome de um cliente avulso (não é cadastrado).'} />
              )}
            />
          ) : (
          <TextField
            label="Cliente" size="small" fullWidth select autoFocus
            value={addClient} onChange={e => setAddClient(e.target.value)}
          >
            {clientOptions.map(c => <MenuItem key={c} value={c} sx={{ fontSize: '0.72rem' }}>{nomeDoCliente(c)}</MenuItem>)}
          </TextField>
          )}

          <Box>
            <Typography variant="caption" sx={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', mb: 0.7, display: 'block' }}>
              Tipo de conteúdo
            </Typography>
            <ToggleButtonGroup exclusive value={addType} onChange={(_, v) => v && setAddType(v)} size="small" fullWidth>
              {TIPOS_CRIACAO.map(({ tp: t, rotulo }) => (
                <ToggleButton key={t} value={t} sx={{
                  fontSize: '0.6rem', fontWeight: 700, py: 0.6, gap: 0.3,
                  '&.Mui-selected': { color: DS.accent, bgcolor: `${DS.accent}18`, borderColor: `${DS.accent}50` },
                }}>
                  {rotulo}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <TextField
            label="Nome do conteúdo" size="small" fullWidth
            value={addTitle} onChange={e => setAddTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddSubmit()}
          />

          <TextField
            label="Responsável" size="small" fullWidth select
            value={addResp} onChange={e => setAddResp(e.target.value)}
            SelectProps={{ displayEmpty: true, renderValue: v => v ? nomeDoResponsavel(equipe, String(v)) : 'Definir depois' }}
            slotProps={{ inputLabel: { shrink: true } }}
          >
            <MenuItem value="" sx={{ fontSize: '0.72rem', color: DS.t3 }}>Definir depois</MenuItem>
            {[...new Set([...responsaveisDaArea(equipe, 'todas').map(chaveDoEncarregado), ...membrosDoCargo('socio')])].map(u => (
              <MenuItem key={u} value={u} sx={{ fontSize: '0.72rem' }}>
                {nomeDoResponsavel(equipe, u)}
                <Box component="span" sx={{ ml: 1, color: DS.t3 }}>{NAME_MAP[u]?.role ?? 'Encarregado'}</Box>
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ display: 'grid', gridTemplateColumns: addSoEntrega || isIsolado(currentUser) ? '1fr' : '1fr 1fr', gap: 1.5 }}>
            <TextField
              label="Data de entrega" required={addSoEntrega} type="date" size="small" fullWidth
              value={addDeliveryDate} onChange={e => setAddDeliveryDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            {/* Data de postagem é do Social — quem produz trabalha pela entrega. */}
            {!addSoEntrega && !isIsolado(currentUser) && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  label="Data de postagem" type="date" size="small" fullWidth
                  value={addDate} onChange={e => setAddDate(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                {/* Com a hora, a aprovação do Social programa direto — sem perguntar de novo. */}
                <TextField
                  label="Horário" type="time" size="small"
                  value={addHora} onChange={e => setAddHora(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ width: { xs: 110, xl: 130 }, flexShrink: 0 }}
                />
              </Box>
            )}
          </Box>

          <TextField
            label="Link do material" size="small" fullWidth
            value={addFootageLink} onChange={e => setAddFootageLink(e.target.value)}
            placeholder="https://drive.google.com/..."
            slotProps={{ input: { sx: { fontSize: '0.72rem' } } }}
          />
          <TextField
            label="Link do roteiro" size="small" fullWidth
            value={addRoteiroLink} onChange={e => setAddRoteiroLink(e.target.value)}
            placeholder="https://docs.google.com/..."
            slotProps={{ input: { sx: { fontSize: '0.72rem' } } }}
          />
        </DialogContent>
        ) : (
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: '8px !important' }}>

          <TextField
            label="Cliente" size="small" fullWidth select autoFocus
            value={addClient} onChange={e => setAddClient(e.target.value)}
          >
            {clientOptions.map(c => <MenuItem key={c} value={c} sx={{ fontSize: '0.72rem' }}>{nomeDoCliente(c)}</MenuItem>)}
          </TextField>

          <TextField
            label="Título / descrição do conteúdo" size="small" fullWidth
            value={addTitle} onChange={e => setAddTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddSubmit()}
          />

          {(
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mb: 0.8, px: 1, py: 0.6, borderRadius: 1.5, bgcolor: `${ROT_COLOR}10`, border: `1px solid ${ROT_COLOR}28` }}>
                <Typography sx={{ fontSize: '0.78rem', lineHeight: 1 }}>📅</Typography>
                <Typography sx={{ fontSize: '0.65rem', color: ROT_COLOR, fontWeight: 700 }}>
                  Será criado em {MONTH_NAMES_ROT[roteiroViewMonth]}/{String(roteiroViewYear).slice(2)} (mês selecionado)
                </Typography>
              </Box>
              <TextField
                label="Prazo de entrega (opcional)" type="date" size="small" fullWidth
                value={addDate} onChange={e => setAddDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>
          )}

          {subTab === 4 && (
            <TextField
              label="📄 Link do Docs (roteiro)" size="small" fullWidth
              value={addRoteiroLink} onChange={e => setAddRoteiroLink(e.target.value)}
              placeholder="https://docs.google.com/document/d/..."
              slotProps={{ input: { sx: { fontSize: '0.72rem' } } }}
            />
          )}

          <Box>
            <Typography variant="caption" sx={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', mb: 0.7, display: 'block' }}>
              Tipo de conteúdo
            </Typography>
            <ToggleButtonGroup exclusive value={addType} onChange={(_, v) => v && setAddType(v)} size="small" fullWidth>
              {TIPOS_CRIACAO.map(({ tp: t, rotulo }) => (
                <ToggleButton key={t} value={t} sx={{
                  fontSize: '0.6rem', fontWeight: 700, py: 0.6, gap: 0.3,
                  '&.Mui-selected': { color: TYPE_COLOR[t], bgcolor: `${TYPE_COLOR[t]}18`, borderColor: `${TYPE_COLOR[t]}50` },
                }}>
                  <Typography sx={{ fontSize: '0.72rem', lineHeight: 1 }}>{TYPE_EMOJI[t]}</Typography>
                  {rotulo}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {areaAtual && paineisArea.length > 0 && (
            <Box>
              <Typography variant="caption" sx={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', mb: 0.7, display: 'block' }}>
                Quem vai {areaAtual === 'vid' ? 'editar' : 'criar'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                {paineisArea.map(pn => {
                  const on = addPainel === pn.id
                  return (
                    <Box
                      key={pn.id}
                      {...clickable(() => setAddPainel(on ? '' : pn.id))}
                      aria-label={`Atribuir a ${pn.nome}`}
                      sx={{
                        px: 1.1, py: 0.55, borderRadius: '8px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 0.55,
                        bgcolor: on ? `${pn.cor}20` : DS.field,
                        border: `1px solid ${on ? pn.cor : DS.border}`,
                        transition: 'all 0.18s ease',
                        '&:hover': { borderColor: on ? pn.cor : DS.borderHov },
                      }}
                    >
                      <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: pn.cor, flexShrink: 0 }} />
                      <Typography sx={{ fontSize: '0.68rem', fontWeight: on ? 800 : 600, color: on ? DS.t1 : DS.t2 }}>
                        {pn.nome}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>
              <Typography sx={{ fontSize: '0.58rem', color: DS.t4, mt: 0.6 }}>
                Opcional — sem escolher, o card nasce em "Sem painel" e alguém pega depois.
              </Typography>
            </Box>
          )}

          <Box>
            <Typography variant="caption" sx={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', mb: 0.7, display: 'block' }}>
              Status inicial
            </Typography>
            {subTab === 4 ? (() => {
              let rotColLabels: Partial<Record<RoteiroStatus, string>> = {}
              try { rotColLabels = JSON.parse(localStorage.getItem('sm_roteiro_col_labels') ?? '{}') } catch { /* noop */ }
              return (
                <TextField
                  select size="small" fullWidth value={addRotStatus}
                  onChange={e => setAddRotStatus(e.target.value as RoteiroStatus)}
                  sx={{ '& .MuiInputBase-root': { fontSize: '0.72rem' } }}
                >
                  {ROTEIRO_STATUS_FLOW.map(st => {
                    const cfg = ROTEIRO_STATUS_CFG[st]
                    return (
                      <MenuItem key={st} value={st} sx={{ fontSize: '0.72rem', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: cfg.color, flexShrink: 0 }} />
                          {cfg.icon} {rotColLabels[st]?.trim() || cfg.label}
                        </Box>
                      </MenuItem>
                    )
                  })}
                </TextField>
              )
            })() : (
              <TextField
                select size="small" fullWidth value={addStatus}
                onChange={e => setAddStatus(Number(e.target.value) as Status)}
                sx={{ '& .MuiInputBase-root': { fontSize: '0.72rem' } }}
              >
                {BOARDS[subTab].cols.map(col => (
                  <MenuItem key={col.status} value={col.status} sx={{ fontSize: '0.72rem', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: col.color, flexShrink: 0 }} />
                      {col.label}
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Box>
        </DialogContent>
        )}
        <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
          <Button size="small" onClick={() => setAddOpen(false)}>Cancelar</Button>
          <Button
            size="small" variant="contained"
            startIcon={<AddIcon sx={{ fontSize: 14 }} />}
            disabled={!addPronto}
            onClick={handleAddSubmit}
            sx={{
              fontWeight: 700, px: 2,
              background: BOARDS[subTab].color,
              color: '#000', '&:hover': { filter: 'brightness(1.1)' },
            }}
          >
            Criar card
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Drawer: painel completo de edição ───────────────── */}
      <Drawer
        anchor="right"
        open={drawerCardId !== null}
        onClose={() => setDrawerCardId(null)}
        slotProps={{
          paper: {
            sx: {
              width: { xs: '100vw', sm: 420, md: 460, lg: 500, xl: 560 },
              background: 'rgba(11,11,11,0.98)',
              backdropFilter: 'blur(32px)',
              borderLeft: '1px solid rgba(247,247,245,0.07)',
              display: 'flex', flexDirection: 'column',
            },
          },
        }}
      >
        {/* Header do drawer */}
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1.2,
          px: 2, py: 1.5,
          borderBottom: '1px solid rgba(247,247,245,0.06)',
          flexShrink: 0,
        }}>
          {drawerItem && (
            <>
              <Box sx={{
                width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                bgcolor: clientColors?.[drawerItem.c] ?? 'primary.main',
              }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: '0.62rem', color: 'rgba(247,247,245,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                  {drawerItem.c}
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', lineHeight: 1.2 }} noWrap>
                  {states[drawerItem.i]?.title || drawerItem.n}
                </Typography>
              </Box>
            </>
          )}
          <IconButton
            size="small"
            onClick={() => setDrawerCardId(null)}
            sx={{ color: 'rgba(247,247,245,0.3)', '&:hover': { color: '#fff' }, flexShrink: 0 }}
          >
            <DeleteOutlineIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        {/* ContentCard completo */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.5,
          '&::-webkit-scrollbar': { width: 4 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(247,247,245,0.16)', borderRadius: 2 },
        }}>
          {drawerItem && drawerState && (
            <ContentCard
              item={drawerItem}
              state={drawerState}
              now={new Date()}
              onStatusChange={onStatusChange}
              onUpdate={onUpdateState ?? (() => {})}
              onSendToClient={onSendToClient ? pedirEnvio : undefined}
              onDelete={id => { onDelete?.(id); setDrawerCardId(null) }}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              clientColor={clientColors?.[drawerItem.c]}
              clientHashtags={clientHashtags?.[drawerItem.c]}
              onSaveHashtags={onSaveHashtags ? tags => onSaveHashtags(drawerItem.c, tags) : undefined}
              captionTemplates={captionTemplates?.[drawerItem.c]}
              onSaveTemplates={onSaveTemplates}
              currentUser={currentUser}
            />
          )}
        </Box>
      </Drawer>

      {/* ── Quick edit dialog (lápis no card → todas as infos) ─ */}
      <EditItemDialog
        ocultarPostagem={isIsolado(currentUser)}
        open={quickEditId !== null}
        item={quickEditId !== null ? (items.find(i => i.i === quickEditId) ?? null) : null}
        state={quickEditId !== null ? (states[quickEditId] ?? null) : null}
        onSave={(id, patch) => { onEdit?.(id, patch) }}
        onSaveState={(id, patch) => { onUpdateState?.(id, patch) }}
        onClose={() => setQuickEditId(null)}
      />

      {/* ── Bulk delete confirm ──────────────────────────────── */}
      <Dialog open={bulkDeleteConfirm} onClose={() => setBulkDeleteConfirm(false)} maxWidth="xs" fullWidth
        slotProps={{ paper: { sx: { background: 'rgba(12,12,12,0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(239,68,68,0.25)' } } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DeleteOutlineIcon sx={{ color: 'error.main', fontSize: 18 }} />
            <Typography fontWeight={800} color="error.main" sx={{ fontSize: '0.95rem' }}>
              Apagar {bulkSelected.size} card{bulkSelected.size !== 1 ? 's' : ''}?
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.6 }}>
            Ação permanente. Os {bulkSelected.size} cards selecionados serão removidos.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button size="small" onClick={() => setBulkDeleteConfirm(false)}>Cancelar</Button>
          <Button size="small" variant="contained" color="error"
            startIcon={<DeleteOutlineIcon sx={{ fontSize: 14 }} />}
            onClick={applyBulkDelete} sx={{ fontWeight: 700 }}>
            Apagar tudo
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Send-to-client confirm ───────────────────────────── */}
      <Dialog open={!!sendConfirmItem} onClose={() => setSendConfirmItem(null)} maxWidth="xs" fullWidth
        slotProps={{ paper: { sx: { background: 'rgba(12,12,12,0.98)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,154,54,0.25)' } } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SendIcon sx={{ color: DS.orangeDim, fontSize: 18 }} />
            <Typography fontWeight={800} sx={{ fontSize: '0.95rem' }}>Enviar ao cliente</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {sendConfirmItem && (() => {
            const item  = items.find(i => i.i === sendConfirmItem.id)
            const title = states[sendConfirmItem.id]?.title || item?.n || 'Este conteúdo'
            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255,154,54,0.06)', border: '1px solid rgba(255,154,54,0.2)' }}>
                  <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.5)', mb: 0.3 }}>Conteúdo</Typography>
                  <Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>{title}</Typography>
                  <Typography sx={{ fontSize: '0.7rem', color: DS.orangeDim, mt: 0.3 }}>{sendConfirmItem.clientName}</Typography>
                </Box>
                {linkDoMaterial(states[sendConfirmItem.id]) ? (
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(247,247,245,0.55)', lineHeight: 1.5, wordBreak: 'break-all' }}>
                    📤 Copia a mensagem padrão com o link do material ({linkDoMaterial(states[sendConfirmItem.id])}) e marca como Enviado ao cliente. Cole no WhatsApp do cliente.
                  </Typography>
                ) : (
                  <Typography sx={{ fontSize: '0.75rem', color: DS.redSoft, lineHeight: 1.5 }}>
                    Falta o link do material neste card — o editor cola o link do vídeo/arte final antes do envio.
                  </Typography>
                )}
                <Box onClick={() => setSendIsTraffic(v => !v)} sx={{
                  display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer',
                  p: 1.5, borderRadius: 2,
                  bgcolor: sendIsTraffic ? 'rgba(255,181,46,0.07)' : 'rgba(247,247,245,0.03)',
                  border: `1.5px solid ${sendIsTraffic ? 'rgba(255,181,46,0.4)' : 'rgba(247,247,245,0.08)'}`,
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'rgba(255,181,46,0.3)' },
                }}>
                  <Box sx={{ width: 36, height: 20, borderRadius: 10, flexShrink: 0, bgcolor: sendIsTraffic ? DS.amber : 'rgba(247,247,245,0.15)', position: 'relative', transition: 'all 0.2s' }}>
                    <Box sx={{ position: 'absolute', top: 3, width: 14, height: 14, borderRadius: '50%', bgcolor: '#fff', transition: 'left 0.2s', left: sendIsTraffic ? 19 : 3, boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: sendIsTraffic ? DS.amber : 'rgba(247,247,245,0.6)' }}>
                      ⚡ Usar em tráfego pago
                    </Typography>
                    <Typography sx={{ fontSize: '0.65rem', color: 'rgba(247,247,245,0.35)', lineHeight: 1.4 }}>
                      {sendIsTraffic ? 'Cliente será notificado que vai para anúncios' : 'Ativar se o criativo será impulsionado'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )
          })()}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
          <Button size="small" onClick={() => setSendConfirmItem(null)}>Cancelar</Button>
          <Button size="small" variant="contained" onClick={handleConfirmSendToClient} disabled={!sendConfirmItem || !linkDoMaterial(states[sendConfirmItem.id])}
            startIcon={<WhatsAppIcon sx={{ fontSize: 14 }} />}
            sx={{ background: BRAND.whatsapp, color: '#fff', fontWeight: 800, '&:hover': { filter: 'brightness(1.1)' } }}>
            Copiar mensagem e enviar
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Planejamento de mês ──────────────────────────────── */}
      {onAddManyRoteiros && (
        <PlanejamentoDialog
          open={planejamentoOpen}
          onClose={() => setPlanejamentoOpen(false)}
          allClients={allClients ?? []}
          defaultMonth={roteiroViewMonth}
          defaultYear={roteiroViewYear}
          onGenerate={(clientName, list, year, month) => {
            onAddManyRoteiros(clientName, list, year, month)
          }}
        />
      )}

      {/* ── Inbox do Drive: botão fixo + painel lateral ──────── */}
      {pendingCount > 0 && !inboxOpen && (
        <Tooltip title={`${pendingCount} arquivo${pendingCount > 1 ? 's' : ''} aguardando vínculo`}>
          <Badge badgeContent={pendingCount} color="primary"
            sx={{
              position: 'fixed', right: { xs: 14, md: 22 }, bottom: { xs: 84, md: 26 }, zIndex: 1200,
              '& .MuiBadge-badge': { fontSize: '0.6rem', fontWeight: 800, minWidth: 18, height: 18 },
            }}>
            <IconButton
              aria-label="Abrir Inbox do Drive"
              onClick={() => setInboxOpen(true)}
              sx={{
                width: 46, height: 46, borderRadius: '14px',
                background: ctaGradient(90),
                color: DS.onAccent,
                boxShadow: '0 4px 16px rgba(255,122,0,0.28)',
                '&:hover': { filter: 'brightness(1.06)', transform: 'translateY(-1px)', boxShadow: '0 6px 22px rgba(255,122,0,0.4)' },
                transition: 'all 0.18s ease',
              }}>
              <InboxIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Badge>
        </Tooltip>
      )}

      <DriveInboxDrawer
        open={inboxOpen}
        loading={inboxLoading}
        pending={pendingVideos}
        ignored={ignoredVideos}
        onClose={handleCloseInbox}
        onRefresh={refreshInbox}
        onLink={setLinkVideo}
        onRemindLater={handleRemindLater}
        onIgnore={handleIgnoreVideo}
        onRestore={v => restoreIgnoredFile(v.drive_file_id)}
      />

      <LinkVideoDialog
        video={linkVideo}
        items={items}
        states={states}
        allClients={clientOptions}
        saving={linkSaving}
        onLink={handleLinkVideo}
        onClose={() => setLinkVideo(null)}
        onRemindLater={handleRemindLater}
        onIgnore={handleIgnoreVideo}
      />

      {/* ── Esteira Pronto: seleção manual e revisão ─────────── */}
      {readyPicker && (() => {
        const it = items.find(i => i.i === readyPicker.itemId)
        return (
          <ReadyPickerDialog
            open
            loading={readyPicker.loading}
            error={readyPicker.error}
            files={readyPicker.files}
            cardTitle={it ? (states[it.i]?.title || it.n) : `#${readyPicker.itemId}`}
            clientName={it?.c ?? ''}
            folderUrl={it ? publishFolders[it.c] : undefined}
            onPick={file => { void handlePickReadyFile(readyPicker.itemId, file) }}
            onClose={() => setReadyPicker(null)}
          />
        )
      })()}

      {reviewModal && (() => {
        const it = items.find(i => i.i === reviewModal.itemId)
        if (!it) return null
        const close = () => setReviewModal(null)
        // Só serve o vínculo que aponta para ESTE arquivo — o registro guarda o
        // fileId com prefixo, o modal recebe o ID cru do Drive.
        const candidate = boardMediaLinks[it.i]
        const link = candidate?.fileId.replace(/^drive:/, '') === reviewModal.fileId ? candidate : undefined
        return (
          <ReviewModal
            key={reviewModal.fileId}
            open
            clientName={it.c}
            title={states[it.i]?.title || it.n}
            fileId={reviewModal.fileId}
            filename={reviewModal.filename ?? link?.filename}
            // Design e Feed sobem criativo estático pela mesma esteira: sem o
            // mime o modal abria um <video> num JPEG e morria no onError.
            mimeType={link?.mimeType}
            contentType={it.tp}
            onApprove={notes => {
              onStatusChange(it.i, 3)
              onAppendHistory?.(it.i, `Revisão interna: aprovado${notes ? ` — ${notes}` : ''}`)
              close()
            }}
            onRequestFix={notes => {
              onStatusChange(it.i, 1)
              onUpdateState?.(it.i, { rejectionText: notes })
              onAppendHistory?.(it.i, `Revisão interna: ajuste solicitado${notes ? ` — ${notes}` : ''}`)
              close()
            }}
            onOpenWhatsApp={onReviewNotify && (isSocio(currentUser) || cargoDe(currentUser) === 'social') ? () => {
              void onReviewNotify(it.i, it.c, null).then(opened => {
                // Só marca quando abriu de verdade — popup bloqueado não avisou ninguém.
                if (opened) onUpdateState?.(it.i, { whatsappOpenedAt: Date.now() })
              })
            } : undefined}
            onClose={close}
          />
        )
      })()}

      <Snackbar open={pedirLinkAviso} autoHideDuration={6000} onClose={() => setPedirLinkAviso(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="warning" variant="outlined" onClose={() => setPedirLinkAviso(false)}
          sx={{ bgcolor: DS.surface, fontSize: '0.74rem' }}>
          Falta o link do material. Cole em "Link do criativo", salve e clique em enviar de novo.
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!inboxToast}
        autoHideDuration={4000}
        onClose={() => setInboxToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={inboxToast?.severity ?? 'info'} variant="outlined" onClose={() => setInboxToast(null)}
          action={
            <Button size="small" onClick={() => { setInboxToast(null); setInboxOpen(true) }}
              sx={{ fontSize: '0.62rem', fontWeight: 800 }}>
              Abrir Inbox
            </Button>
          }
          sx={{ bgcolor: 'rgba(16,18,23,0.99)', borderColor: 'rgba(255,122,0,0.35)', fontSize: '0.72rem' }}>
          {inboxToast?.msg}
        </Alert>
      </Snackbar>

      {/* Trocar quem edita — aberto pelo clique no nome, dentro do card.
          A gaveta atual aparece marcada: sem isso a pessoa não sabe se está
          confirmando o que já vale ou mudando de fato. */}
      <Menu
        anchorEl={editorMenu?.anchor ?? null}
        open={!!editorMenu}
        onClose={() => setEditorMenu(null)}
      >
        <Typography sx={{
          px: 2, pt: 0.5, pb: 0.75, fontSize: '0.58rem', fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: '0.08em', color: DS.t3,
        }}>
          Quem edita
        </Typography>
        {paineisArea.map(pn => {
          const atual = editorMenu ? atribuicoes[editorMenu.itemId] === pn.id : false
          return (
            <MenuItem
              key={pn.id}
              selected={atual}
              onClick={() => {
                if (editorMenu) mudarAtribuicoes(atribuirCards(atribuicoes, [editorMenu.itemId], pn.id))
                setEditorMenu(null)
              }}
              sx={{ fontSize: '0.75rem', gap: 1 }}
            >
              <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: pn.cor, flexShrink: 0 }} />
              {pn.nome}
              {pn.membro && NAME_MAP[pn.membro] && (
                <Box component="span" sx={{ ml: 'auto', pl: 1.5, fontSize: '0.62rem', color: DS.t3 }}>
                  {NAME_MAP[pn.membro].initials}
                </Box>
              )}
            </MenuItem>
          )
        })}
        <MenuItem
          onClick={() => {
            /* Tirar da gaveta NÃO apaga card nem responsável: ele volta para
               "Sem painel", que é a pilha por organizar. Gaveta é organização,
               não conteúdo — a mesma regra de excluir painel. */
            if (editorMenu) mudarAtribuicoes(atribuirCards(atribuicoes, [editorMenu.itemId], null))
            setEditorMenu(null)
          }}
          sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
        >
          Tirar do painel
        </MenuItem>
      </Menu>

      {equipeAberta && (
        <EquipeProducaoDialog open onClose={() => setEquipeAberta(false)} items={items} states={states} atribuicoes={atribuicoes} paineis={paineisStore} />
      )}
      {(boardFixo === 0 || boardFixo === 1) && (
        <EntreguesDoMesDialog open={entreguesAberto} onClose={() => setEntreguesAberto(false)}
          items={items} states={states} doQuadro={doQuadroFixo} rotulo={boardFixo === 0 ? 'vídeos' : 'artes'} />
      )}
    </Box>
  )
}
