import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  Box, Typography, Card, CardContent, LinearProgress,
  IconButton, Tooltip, Chip, Paper, Divider, Badge, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress,
  Menu, MenuItem,
} from '@mui/material'
import TableChartIcon from '@mui/icons-material/TableChart'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import MovieIcon from '@mui/icons-material/Movie'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import BoltIcon from '@mui/icons-material/Bolt'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline'
import PageHero from '../shared/ui/PageHero'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import AssessmentIcon from '@mui/icons-material/Assessment'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import LinkIcon from '@mui/icons-material/Link'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import RefreshIcon from '@mui/icons-material/Refresh'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import GridViewIcon from '@mui/icons-material/GridView'
import type { Client, ContentItem, ItemState, Roteiro, Status } from '../types'
import { STATUS_CONFIG, STATUS_ORDER } from '../types'
import { BRAND, DS, ctaGradient } from '../theme'
import HintCard from './HintCard'
import RoteirosModal from './RoteirosModal'
import ClientAvatar from './ClientAvatar'
import MonthlyReportModal from './MonthlyReportModal'
import ReportGeneratorModal from './ReportGeneratorModal'
import { ClientContextStore } from '../lib/clientContext'
import { countRealLate } from '../lib/todaySignals'
import { normalizeGroupLink } from '../lib/whatsapp'
import ApprovalGallery from './ApprovalGallery'
import { CLIENT_PALETTE } from '../lib/brandColors'
import {
  carregarCarteira, salvarCarteira, carregarOrdem, salvarOrdem, naCarteira, situacaoNoMes, migrarCarteiraLegada,
  ordenarClientes, moverNaOrdem, chaveMes, rotuloMes, type CarteiraStore, type ClienteNaCarteira,
} from '../lib/planejamentoMes'
import { EVENTO_PADRAO, carregarPadroes, salvarPadroes, padraoDo, type PadroesStore } from '../lib/padraoEditorial'
import { clientesComConteudoNoMes, clientesRemovidos, conferirClientes, nomeCliente, voltarParaCarteira } from '../lib/clientes'
import { ARCHIVED_CLIENTS } from '../lib/clientRoster'
import ConferenciaClientes from './clientes/ConferenciaClientes'
import ClientesRemovidos from './clientes/ClientesRemovidos'
import ClientesDesativados from './clientes/ClientesDesativados'
import PadraoDialog from './calendario/PadraoDialog'
import VisaoOperacional from './clientes/VisaoOperacional'
import { InicialCliente, NovoClienteDialog, EditarClienteDialog, RemoverClienteDialog, type NovoCliente } from './clientes/CadastroCliente'

const ClientContextModal = lazy(() => import('./ClientContextModal'))

const MONTH_NAMES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

/**
 * Cor do cliente. Cada valor precisa ser ÚNICO: a lista é renderizada com a cor
 * como chave do React, e o redesign laranja→azul deixou DS.accent duas vezes
 * aqui — duas bolinhas idênticas na paleta e o aviso de chave duplicada, que faz
 * o React duplicar ou omitir filhos.
 */
const PALETTE = CLIENT_PALETTE

interface Props {
  items: ContentItem[]
  states: Record<number, ItemState>
  roteiros: Record<string, Roteiro[]>
  clientFolders: Record<string, string>
  clientColors: Record<string, string>
  allClients: Client[]
  onAddRoteiro: (clientName: string, r: Omit<Roteiro, 'id' | 'clientName' | 'distributed'>, year: number, month: number) => void
  onAddManyRoteiros: (clientName: string, list: Omit<Roteiro, 'id' | 'clientName' | 'distributed'>[], year: number, month: number) => void
  onBulkCreate: (clientName: string, posts: number, reels: number, year: number, month: number) => void
  onDistributeAll: (year: number, month: number) => void
  onStartNewMonth: (year: number, month: number) => void
  onAddClient: (client: Client) => void
  onDeleteClient: (clientName: string) => void
  /** Clientes desativados (somem do painel inteiro) — lib/clientesDesativados. */
  desativados?: string[]
  podeDesativar?: boolean
  onDesativar?: (clientName: string) => void
  onAtivar?: (clientName: string) => void
  onRemoveRoteiro: (clientName: string, id: string) => void
  onRedistribute: (clientName: string, year: number, month: number) => void
  onClearDistribution: (clientName: string, year: number, month: number) => void
  onSetClientFolder: (clientName: string, url: string) => void
  onSetClientColor: (clientName: string, color: string) => void
  onClientFocus: (clientName: string) => void
  onStatusChange?: (id: number, s: Status) => void
  onBulkSendToClient?: (clientName: string, itemIds: number[]) => void
  clientPhones: Record<string, string>
  onSetClientPhone: (clientName: string, phone: string) => void
  clientGroups?: Record<string, string>
  onSetClientGroup?: (clientName: string, groupUrl: string) => void
  publishFolders: Record<string, string>
  onSetPublishFolder: (clientName: string, url: string) => void
}

export default function ClientsTab({
  items, states, roteiros, clientFolders, clientColors, allClients: clientesDoCadastro,
  onAddRoteiro, onAddManyRoteiros, onBulkCreate, onDistributeAll, onStartNewMonth, onAddClient, onDeleteClient,
  desativados = [], podeDesativar = false, onDesativar, onAtivar,
  onRemoveRoteiro, onRedistribute, onClearDistribution, onSetClientFolder, onClientFocus,
  onStatusChange, onBulkSendToClient,
  clientPhones, onSetClientPhone,
  clientGroups = {}, onSetClientGroup,
  publishFolders, onSetPublishFolder,
}: Props) {
  // ── Cadastro (2026-10-01): carteira mensal, ordem manual e padrão — sincronizados.
  const [carteira, setCarteira] = useState<CarteiraStore>(() => carregarCarteira())
  const [ordem, setOrdem] = useState<string[]>(() => carregarOrdem())
  const [padroes, setPadroes] = useState<PadroesStore>(() => carregarPadroes())
  const [ordenacao, setOrdenacao] = useState<'manual' | 'az' | 'za'>(() => {
    try { const v = localStorage.getItem('sm_clientes_ordenacao'); return v === 'az' || v === 'za' ? v : 'manual' } catch { return 'manual' }
  })
  useEffect(() => {
    const reler = () => { setCarteira(carregarCarteira()); setOrdem(carregarOrdem()); setPadroes(carregarPadroes()) }
    window.addEventListener(EVENTO_PADRAO, reler)
    return () => window.removeEventListener(EVENTO_PADRAO, reler)
  }, [])
  const [novoAberto, setNovoAberto] = useState(false)
  const [editandoCliente, setEditandoCliente] = useState<string | null>(null)
  const [removendoCliente, setRemovendoCliente] = useState<string | null>(null)
  const [padraoCliente, setPadraoCliente] = useState<string | null>(null)
  const salvarNaCarteira = (nome: string, c: ClienteNaCarteira) => {
    const next = { ...carteira, [nome]: c }
    setCarteira(next); salvarCarteira(next)
  }
  // Nicho e segmento editados no cadastro valem em toda a aba (filtros, cartões).
  const allClients = useMemo(() => clientesDoCadastro.map(c => ({
    ...c,
    nicho: carteira[c.name]?.nicho ?? c.nicho,
    subnicho: carteira[c.name]?.segmento ?? c.subnicho,
  })), [clientesDoCadastro, carteira])
  const tipoDe = (n: string) => naCarteira(carteira, n).tipo

  const [roteiroClient, setRoteiroClient] = useState<string | null>(null)
  const [showDistributeAll, setShowDistributeAll] = useState(false)
  const [showNewMonth, setShowNewMonth] = useState(false)
  const [newMonthIdx, setNewMonthIdx] = useState(1)
  const [showReport, setShowReport] = useState(false)
  const [distributeAllMonth, setDistributeAllMonth] = useState(new Date().getMonth())
  const [distributeAllYear, setDistributeAllYear] = useState(new Date().getFullYear())
  const [viewMonth, setViewMonth] = useState(new Date().getMonth())
  const [viewYear, setViewYear] = useState(new Date().getFullYear())
  const [showAddClient, setShowAddClient] = useState(false)
  const [newClientName, setNewClientName] = useState('')
  const [newClientPosts, setNewClientPosts] = useState(8)
  const [newClientReels, setNewClientReels] = useState(4)
  const [newClientType, setNewClientType] = useState<'mensal' | 'freelancer'>('mensal')
  const [newClientSocial, setNewClientSocial] = useState(true)
  const [deleteConfirmClient, setDeleteConfirmClient] = useState<string | null>(null)
  const [showHidden, setShowHidden] = useState(false)
  const [clientTypeFilter, setClientTypeFilter] = useState<'all' | 'mensal' | 'freelancer'>('all')

  // Per-month hidden clients — não afeta outros meses
  const [monthHidden, setMonthHidden] = useState<Record<string, string[]>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_hidden_clients_monthly') ?? '{}') } catch { return {} }
  })
  const monthKey = `${viewYear}-${viewMonth}`

  function hideForMonth(name: string) {
    setMonthHidden(prev => {
      const next = { ...prev, [monthKey]: [...(prev[monthKey] ?? []), name] }
      localStorage.setItem('sm_hidden_clients_monthly', JSON.stringify(next))
      return next
    })
  }
  function restoreForMonth(name: string) {
    setMonthHidden(prev => {
      const next = { ...prev, [monthKey]: (prev[monthKey] ?? []).filter(c => c !== name) }
      localStorage.setItem('sm_hidden_clients_monthly', JSON.stringify(next))
      return next
    })
  }

  // ── Item 1: Client types (mensal / freelancer) ────────────
  const [clientTypes, setClientTypes] = useState<Record<string, 'mensal' | 'freelancer'>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_types') ?? '{}') } catch { return {} }
  })
  const [freelancerMonths, setFreelancerMonths] = useState<Record<string, string[]>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_freelancer_months') ?? '{}') } catch { return {} }
  })

  function toggleClientType(name: string) {
    const atual = naCarteira(carteira, name)
    salvarNaCarteira(name, { ...atual, tipo: atual.tipo === 'mensal' ? 'freelancer' : 'mensal' })
  }
  function toggleClientTypeLegado(name: string) {
    const currentType = clientTypes[name] ?? 'mensal'
    const newType = currentType === 'mensal' ? 'freelancer' as const : 'mensal' as const
    const next = { ...clientTypes, [name]: newType }
    setClientTypes(next)
    localStorage.setItem('sm_client_types', JSON.stringify(next))
    if (newType === 'freelancer') {
      const months = freelancerMonths[name] ?? []
      if (!months.includes(monthKey)) {
        const nextAll = { ...freelancerMonths, [name]: [...months, monthKey] }
        setFreelancerMonths(nextAll)
        localStorage.setItem('sm_freelancer_months', JSON.stringify(nextAll))
      }
    }
  }
  function toggleFreelancerMonth(name: string, key: string) {
    const months = freelancerMonths[name] ?? []
    const next = months.includes(key) ? months.filter(m => m !== key) : [...months, key]
    const nextAll = { ...freelancerMonths, [name]: next }
    setFreelancerMonths(nextAll)
    localStorage.setItem('sm_freelancer_months', JSON.stringify(nextAll))
  }

  // ── Social media flag ─────────────────────────────────────
  const [clientSocial, setClientSocial] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_social') ?? '{}') } catch { return {} }
  })

  function toggleClientSocial(name: string) {
    const next = { ...clientSocial, [name]: !(clientSocial[name] ?? true) }
    setClientSocial(next)
    localStorage.setItem('sm_client_social', JSON.stringify(next))
  }

  // ── Item 2: Client display name rename ────────────────────
  const [clientDisplayNames, setClientDisplayNames] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_display_names') ?? '{}') } catch { return {} }
  })
  const [renamingClient, setRenamingClient] = useState<string | null>(null)
  const [renameClientInput, setRenameClientInput] = useState('')

  function applyRenameClient() {
    if (!renamingClient) return
    const trimmed = renameClientInput.trim()
    const next = trimmed ? { ...clientDisplayNames, [renamingClient]: trimmed } : (() => {
      const n = { ...clientDisplayNames }; delete n[renamingClient]; return n
    })()
    setClientDisplayNames(next)
    localStorage.setItem('sm_client_display_names', JSON.stringify(next))
    setRenamingClient(null)
  }

  // ── Item 3: Delete from month onwards ────────────────────
  const [clientDeletedFrom, setClientDeletedFrom] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('sm_client_deleted_from') ?? '{}') } catch { return {} }
  })
  const [deleteFromConfirm, setDeleteFromConfirm] = useState<string | null>(null)
  const [clientOptionsAnchor, setClientOptionsAnchor] = useState<HTMLElement | null>(null)
  const [clientOptionsName, setClientOptionsName] = useState<string | null>(null)

  function deleteClientFromMonth(name: string) {
    const next = { ...clientDeletedFrom, [name]: monthKey }
    setClientDeletedFrom(next)
    localStorage.setItem('sm_client_deleted_from', JSON.stringify(next))
    setDeleteFromConfirm(null)
  }

  // Traz para a carteira sincronizada o que a aba antiga guardava só neste navegador.
  useEffect(() => {
    const base = carregarCarteira()
    const m = migrarCarteiraLegada(base, { tipos: clientTypes, removidoDesde: clientDeletedFrom, mesesFreelancer: freelancerMonths, nomes: clientDisplayNames })
    if (JSON.stringify(m) !== JSON.stringify(base)) { setCarteira(m); salvarCarteira(m) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [reportClient, setReportClient] = useState<string | null>(null)
  const [portalClient, setPortalClient]   = useState<string | null>(null)
  const [portalLink, setPortalLink]       = useState('')
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalCopied, setPortalCopied]   = useState(false)
  const [phoneEditClient, setPhoneEditClient] = useState<string | null>(null)
  const [phoneInput, setPhoneInput] = useState('')
  const [groupInput, setGroupInput] = useState('')
  const [publishFolderClient, setPublishFolderClient] = useState<string | null>(null)
  const [publishFolderInput, setPublishFolderInput] = useState('')
  const [nichoFilter, setNichoFilter] = useState<'all' | 'gastronomico' | 'variados'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [aiContextClient, setAiContextClient] = useState<string | null>(null)
  const [galleryClient, setGalleryClient] = useState<string | null>(null)
  // Visão operacional (2026-10-02) é a tela padrão; cards e tabela seguem a um clique.
  const [layoutView, setLayoutView] = useState<'visao' | 'cards' | 'table'>('visao')

  const hiddenThisMonth = monthHidden[monthKey] ?? []
  const hiddenClientList = allClients.filter(c => hiddenThisMonth.includes(c.name))

  // Clientes com conteúdo no mês (data de postagem, a mesma do Calendário).
  const comConteudoNoMes = useMemo(() => clientesComConteudoNoMes(items, states, viewYear, viewMonth), [items, states, viewYear, viewMonth])

  const visibleClients = useMemo(() => {
    return allClients.filter(c => {
      if (!showHidden && hiddenThisMonth.includes(c.name)) return false
      // Carteira mensal: entrou depois / saiu antes deste mês → fora (o histórico fica).
      // Exceção (regra única do painel, lib/clientes): com conteúdo no mês ele aparece,
      // com o selo "fora da carteira" — não some daqui enquanto aparece na Produção.
      if (!showHidden && situacaoNoMes(carteira, c.name, viewYear, viewMonth) !== 'ativo' && !comConteudoNoMes.has(c.name)) return false
      return true
    })
  }, [allClients, showHidden, hiddenThisMonth, carteira, viewYear, viewMonth, comConteudoNoMes])

  const conferencia = useMemo(
    () => conferirClientes({ items, states, ids: clientesDoCadastro.map(c => c.name), arquivados: ARCHIVED_CLIENTS, carteira }),
    [items, states, clientesDoCadastro, carteira],
  )

  const clientStats = useMemo(() => {
    const stats = visibleClients.map(client => {
      const clientItems    = items.filter(i =>
        i.c === client.name &&
        i.dt.getFullYear() === viewYear &&
        i.dt.getMonth() === viewMonth,
      )
      const posts          = clientItems.filter(i => i.tp === 'Post')
      const reels          = clientItems.filter(i => i.tp === 'Reel')
      const postsPublished = posts.filter(i => (states[i.i]?.status ?? i.s) === 7).length
      const reelsPublished = reels.filter(i => (states[i.i]?.status ?? i.s) === 7).length
      const total          = posts.length + reels.length
      const totalDone      = postsPublished + reelsPublished
      const pct            = total > 0 ? Math.round((totalDone / total) * 100) : 0
      const monthRoteiros  = (roteiros[client.name] ?? []).filter(r =>
        !r.year || (r.year === viewYear && r.month === viewMonth),
      )
      const roteiroCount   = monthRoteiros.length
      const distributed    = monthRoteiros.some(r => r.distributed)
      const customCount    = items.filter(i =>
        i.c === client.name && i.custom &&
        i.dt.getFullYear() === viewYear && i.dt.getMonth() === viewMonth,
      ).length

      const today = new Date(); today.setHours(0, 0, 0, 0)
      const lateCount     = countRealLate(clientItems, states, today)
      const blockedCount  = clientItems.filter(i => (states[i.i]?.impedimento ?? '').trim()).length
      const rejectedCount = clientItems.filter(i => (states[i.i]?.status ?? i.s) === 6).length
      const awaitingCount = clientItems.filter(i => [2, 4].includes(states[i.i]?.status ?? i.s)).length
      const hasFolder     = !!clientFolders[client.name]
      const statusCounts = STATUS_ORDER.reduce((acc, s) => {
        acc[s] = clientItems.filter(i => (states[i.i]?.status ?? i.s) === s).length
        return acc
      }, {} as Record<Status, number>)

      // Health score 0-100
      const healthBase     = pct * 0.5                             // 50pts: published progress
      const healthOntime   = Math.max(0, 30 - lateCount * 6)      // 30pts: on-time delivery
      const healthApproval = Math.max(0, 15 - rejectedCount * 8)  // 15pts: no rejections
      const healthDrive    = hasFolder ? 5 : 0                    //  5pts: drive configured
      const healthScore    = Math.min(100, Math.round(healthBase + healthOntime + healthApproval + healthDrive))

      // Risco operacional + próxima ação (a decisão que o card precisa entregar)
      const riskLevel: 'critico' | 'atencao' | 'saudavel' =
        (lateCount >= 3 || rejectedCount >= 2) ? 'critico'
        : (lateCount >= 1 || rejectedCount >= 1) ? 'atencao' : 'saudavel'
      const nextAction =
        rejectedCount > 0 ? `Refazer ${rejectedCount} reprovado${rejectedCount > 1 ? 's' : ''}`
        : lateCount > 0 ? `Publicar ${lateCount} atrasado${lateCount > 1 ? 's' : ''}`
        : awaitingCount > 0 ? `Cobrar ${awaitingCount} aprovação${awaitingCount > 1 ? 'ões' : ''}`
        : roteiroCount === 0 && total === 0 ? 'Planejar o mês (sem roteiros)'
        : pct === 100 ? 'Mês concluído — enviar relatório'
        : `Avançar produção — ${pct}% entregue`

      return {
        ...client,
        postsTotal: posts.length || client.postsPerMonth,
        reelsTotal: reels.length || client.reelsPerMonth,
        postsPublished, reelsPublished, totalDone, total, pct,
        roteiroCount, distributed, customCount,
        lateCount, blockedCount, rejectedCount, awaitingCount, hasFolder, healthScore, statusCounts,
        riskLevel, nextAction,
      }
    })
    return ordenarClientes(stats, ordem, ordenacao)
  }, [visibleClients, items, states, roteiros, clientFolders, viewYear, viewMonth, ordem, ordenacao])

  const globalStats = useMemo(() => {
    const total = clientStats.reduce((s: number, c) => s + c.total, 0)
    const done  = clientStats.reduce((s: number, c) => s + c.totalDone, 0)
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 }
  }, [clientStats])

  const done100    = clientStats.filter(c => c.pct === 100).length
  const inProgress = clientStats.filter(c => c.pct > 0 && c.pct < 100).length
  const notStarted = clientStats.filter(c => c.pct === 0).length

  const monthOptions = useMemo(() => {
    const opts: { year: number; month: number; label: string }[] = []
    // Começa em Maio/2026 (primeiro mês com dados) e vai até 12 meses à frente do atual
    let y = 2026, m = 4  // maio = índice 4
    const now = new Date()
    const limitYear = now.getFullYear()
    const limitMonth = now.getMonth() + 12
    while (y < limitYear || (y === limitYear && m <= limitMonth) || opts.length < 1) {
      opts.push({ year: y, month: m, label: `${MONTH_NAMES[m]}/${String(y).slice(2)}` })
      m++
      if (m > 11) { m = 0; y++ }
      if (opts.length > 30) break
    }
    return opts
  }, [])

  const selectedRoteiros      = roteiroClient ? (roteiros[roteiroClient] ?? []) : []
  const selectedDistribCount  = roteiroClient ? items.filter(i => i.c === roteiroClient && i.custom).length : 0
  const selectedFolder        = roteiroClient ? (clientFolders[roteiroClient] ?? '') : ''

  // ── Briefing ──────────────────────────────────────────────
  const [briefingClient, setBriefingClient]   = useState<string | null>(null)
  const [briefingLink, setBriefingLink]       = useState('')
  const [briefingLoading, setBriefingLoading] = useState(false)
  const [briefingCopied, setBriefingCopied]   = useState(false)
  const [briefingData, setBriefingData]       = useState<Record<string, unknown> | null>(null)
  const [briefingFilled, setBriefingFilled]   = useState<Record<string, boolean>>({})
  const [viewBriefing, setViewBriefing]       = useState(false)

  const openBriefing = async (clientName: string) => {
    setBriefingClient(clientName)
    setBriefingLink('')
    setBriefingData(null)
    setBriefingCopied(false)
    setViewBriefing(false)
    setBriefingLoading(true)
    try {
      const res = await fetch('/api/briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', clientName }),
      }).then(r => r.json()) as { ok: boolean; token?: string }
      if (res.ok && res.token) {
        const url = `${window.location.origin}/briefing/${res.token}`
        setBriefingLink(url)
        // Check if already filled
        const check = await fetch(`/api/briefing?token=${res.token}`).then(r => r.json()) as { ok: boolean; data?: Record<string, unknown> }
        if (check.ok && check.data) {
          setBriefingData(check.data)
          setBriefingFilled(prev => ({ ...prev, [clientName]: true }))
        }
      }
    } finally {
      setBriefingLoading(false)
    }
  }

  const openPortal = async (clientName: string, revoke = false) => {
    setPortalClient(clientName)
    setPortalLink('')
    setPortalLoading(true)
    try {
      const res = await fetch('/api/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: revoke ? 'revoke' : 'generate', clientName }),
      }).then(r => r.json())
      if (res.ok) {
        const url = `${window.location.origin}/c/${res.token}`
        setPortalLink(url)
      }
    } finally {
      setPortalLoading(false)
    }
  }

  const mudarOrdenacao = (v: 'manual' | 'az' | 'za') => {
    setOrdenacao(v)
    try { localStorage.setItem('sm_clientes_ordenacao', v) } catch { /* sem armazenamento */ }
  }
  const linkDiscreto = { fontSize: { xs: '0.7rem', xl: '0.76rem' }, color: DS.t2, fontWeight: 700, justifyContent: 'center', '&:hover': { color: DS.t1, bgcolor: DS.surfaceAlt } }

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>

      {/* Valem em qualquer modo da aba (visão operacional, cards, tabela). */}
      <ConferenciaClientes conferencia={conferencia} nomeDe={id => nomeCliente(id, carteira)} />
      <ClientesRemovidos removidos={clientesRemovidos(clientesDoCadastro.map(c => c.name), carteira, new Date())}
        onVoltar={id => { const next = voltarParaCarteira(carteira, id); setCarteira(next); salvarCarteira(next) }} />
      <ClientesDesativados desativados={desativados} nomeDe={id => nomeCliente(id, carteira)}
        podeAtivar={podeDesativar && !!onAtivar} onAtivar={id => onAtivar?.(id)} />

      {layoutView === 'visao' && (<>
        <Typography sx={{ fontSize: { xs: '0.66rem', xl: '0.72rem' }, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: DS.accent }}>
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
        </Typography>
        <VisaoOperacional
          clientes={clientStats}
          items={items} states={states} carteira={carteira} padroes={padroes}
          ano={viewYear} mes={viewMonth}
          mesesDisponiveis={monthOptions}
          onMudarMes={(a, m) => { setViewYear(a); setViewMonth(m) }}
          ordenacao={ordenacao} onOrdenacao={mudarOrdenacao}
          onNovo={() => setNovoAberto(true)}
          onEditar={setEditandoCliente}
          onRemover={setRemovendoCliente}
          onVerConteudos={onClientFocus}
          acoes={nome => [
            { rotulo: 'Ver conteúdos', onClick: () => onClientFocus(nome) },
            { rotulo: 'Roteiros', onClick: () => setRoteiroClient(nome) },
            { rotulo: 'WhatsApp', onClick: () => { setPhoneEditClient(nome); setPhoneInput(clientPhones[nome] ?? ''); setGroupInput(clientGroups[nome] ?? '') } },
            { rotulo: 'Briefing', onClick: () => openBriefing(nome) },
            { rotulo: 'Relatório', onClick: () => setReportClient(nome) },
            { rotulo: 'Brand Kit', onClick: () => setAiContextClient(nome) },
            { rotulo: 'Galeria', onClick: () => setGalleryClient(nome) },
            { rotulo: 'Mais opções', onClick: el => { setClientOptionsAnchor(el); setClientOptionsName(nome) } },
          ]}
          rodape={
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Button size="small" fullWidth onClick={() => setLayoutView('cards')} sx={linkDiscreto}>Cards</Button>
              <Button size="small" fullWidth onClick={() => setLayoutView('table')} sx={linkDiscreto}>Tabela</Button>
              <Button size="small" fullWidth onClick={() => setShowReport(true)} sx={linkDiscreto}>Relatório</Button>
            </Box>
          }
        />
      </>)}

      {layoutView !== 'visao' && (<>
      {/* ── Header (PageHero) ── */}
      <PageHero
        compact
        title="Clientes"
        subtitle="Progresso do mês, roteiros e pastas de cada cliente."
      />

      {/* ── Resumo geral ─────────────────────────────── */}
      <Paper sx={{ p: 2, border: `1px solid ${DS.border}`, background: DS.surface }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <TrendingUpIcon sx={{ color: DS.t3, fontSize: 18 }} />
          <Typography variant="subtitle2" fontWeight={700}>Progresso Geral</Typography>
          <Button size="small" startIcon={<AssessmentIcon sx={{ fontSize: 13 }} />} onClick={() => setShowReport(true)}
            sx={{ ml: 'auto', fontSize: '0.6rem', color: DS.t2 }}>
            Relatório
          </Button>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mb: 1.5 }}>
          {[
            { label: 'Concluídos',    value: done100,    color: 'success.main' },
            { label: 'Em andamento',  value: inProgress, color: 'text.primary' },
            { label: 'Não iniciados', value: notStarted, color: 'text.primary' },
          ].map(s => (
            <Box key={s.label} sx={{ textAlign: 'center' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '1.3rem', color: s.color, lineHeight: 1 }}>{s.value}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.58rem' }}>{s.label}</Typography>
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">Total do mês</Typography>
          <Typography variant="caption" fontWeight={700} color={globalStats.pct === 100 ? 'success.main' : 'text.primary'}>
            {globalStats.done}/{globalStats.total} · {globalStats.pct}%
          </Typography>
        </Box>
        <LinearProgress variant="determinate" value={globalStats.pct} color={globalStats.pct === 100 ? 'success' : 'inherit'} sx={{ height: 6, borderRadius: 4, bgcolor: 'rgba(247,247,245,0.06)', color: DS.t3 }} />
      </Paper>

      <HintCard text="Toque em 'Roteiros' para adicionar scripts — eles vão direto para o calendário. Cole a pasta do Drive e todos os roteiros herdam o link." />
      <Divider sx={{ borderColor: 'rgba(247,247,245,0.05)' }} />


      {/* ── Ações globais ─────────────────────────────── */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="outlined" size="small"
          startIcon={<CalendarMonthIcon />}
          onClick={() => setShowNewMonth(true)}
          sx={{ fontWeight: 700, fontSize: '0.68rem', color: DS.t1, borderColor: DS.border, '&:hover': { borderColor: DS.borderHov, bgcolor: DS.surfaceAlt } }}
        >
          Iniciar Novo Mês
        </Button>
        <Button
          size="small" variant="outlined" color="primary"
          startIcon={<PersonAddIcon />}
          onClick={() => setNovoAberto(true)}
          sx={{ fontWeight: 700, fontSize: '0.65rem', whiteSpace: 'nowrap' }}
        >
          Novo cliente
        </Button>
      </Box>

      {/* ── Seletor de mês ──────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 1, flexShrink: 0 }}>
          {visibleClients.length} Clientes Ativos
        </Typography>
        {hiddenClientList.length > 0 && (
          <Box
            onClick={() => setShowHidden(v => !v)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer',
              px: 1, py: 0.3, borderRadius: '6px',
              bgcolor: showHidden ? 'rgba(255,122,0,0.12)' : 'rgba(247,247,245,0.05)',
              border: `1px solid ${showHidden ? 'rgba(255,122,0,0.3)' : 'rgba(247,247,245,0.08)'}`,
              '&:hover': { bgcolor: 'rgba(255,122,0,0.1)' },
              transition: 'all 0.15s ease',
            }}
          >
            <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, color: showHidden ? DS.accent : 'rgba(247,247,245,0.4)' }}>
              {showHidden ? '🙈 Ocultar' : `👁 +${hiddenClientList.length} oculto${hiddenClientList.length > 1 ? 's' : ''} neste mês`}
            </Typography>
          </Box>
        )}
        <Box sx={{ flex: 1 }} />
        <Box sx={{ display: 'flex', gap: 0.4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {monthOptions.map(opt => {
            const active = opt.month === viewMonth && opt.year === viewYear
            return (
              <Chip
                key={opt.label} label={opt.label} size="small"
                variant={active ? 'filled' : 'outlined'}
                color={active ? 'primary' : 'default'}
                onClick={() => { setViewMonth(opt.month); setViewYear(opt.year) }}
                sx={{ fontSize: '0.58rem', height: 20, cursor: 'pointer' }}
              />
            )
          })}
        </Box>
      </Box>

      {/* ── Tipo de cliente: Mensal / Freelancer ──────── */}
      {(() => {
        const mensalCount     = visibleClients.filter(c => tipoDe(c.name) === 'mensal').length
        const freelancerCount = visibleClients.filter(c => tipoDe(c.name) === 'freelancer').length
        const tabs = [
          { key: 'all',        label: 'Todos',      count: visibleClients.length, color: DS.accent,  icon: '👥' },
          { key: 'mensal',     label: 'Mensais',    count: mensalCount,           color: DS.accent,  icon: '📅' },
          { key: 'freelancer', label: 'Freelancer', count: freelancerCount,       color: DS.purple,  icon: '⚡' },
        ] as const
        return (
          <Box sx={{ display: 'flex', gap: 1, p: 0.5, borderRadius: '14px', bgcolor: 'rgba(247,247,245,0.03)', border: '1px solid rgba(247,247,245,0.06)' }}>
            {tabs.map(tab => {
              const active = clientTypeFilter === tab.key
              return (
                <Box
                  key={tab.key}
                  onClick={() => setClientTypeFilter(tab.key)}
                  sx={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.8,
                    px: 2, py: 0.9, borderRadius: '10px', cursor: 'pointer',
                    bgcolor: active ? `${tab.color}18` : 'transparent',
                    border: `1px solid ${active ? `${tab.color}35` : 'transparent'}`,
                    boxShadow: active ? `0 0 12px ${tab.color}22` : 'none',
                    transition: 'all 0.18s ease',
                    '&:hover': { bgcolor: `${tab.color}12`, border: `1px solid ${tab.color}25` },
                  }}
                >
                  <Typography sx={{ fontSize: '0.75rem' }}>{tab.icon}</Typography>
                  <Typography sx={{
                    fontSize: { md: '0.72rem', xl: '0.8rem' }, fontWeight: 700,
                    color: active ? tab.color : 'rgba(247,247,245,0.45)',
                    letterSpacing: '-0.01em',
                    transition: 'color 0.18s ease',
                  }}>
                    {tab.label}
                  </Typography>
                  <Box sx={{
                    minWidth: 22, height: 18, px: 0.6, borderRadius: '6px',
                    bgcolor: active ? `${tab.color}28` : 'rgba(247,247,245,0.07)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.18s ease',
                  }}>
                    <Typography sx={{ fontSize: '0.58rem', fontWeight: 800, color: active ? tab.color : 'rgba(247,247,245,0.35)' }}>
                      {tab.count}
                    </Typography>
                  </Box>
                </Box>
              )
            })}
          </Box>
        )
      })()}

      {/* ── Nicho filter tabs ────────────────────────── */}
      <Box sx={{ display: 'flex', borderRadius: 2, overflow: 'hidden', border: '1px solid rgba(247,247,245,0.08)', flexShrink: 0, alignSelf: 'flex-start' }}>
        {([
          { key: 'all',         label: '🌐 Todos',          color: DS.accent },
          { key: 'gastronomico',label: '🍽 Gastronômico',   color: DS.red },
          { key: 'variados',    label: '🎯 Variados',        color: DS.orangeDim },
        ] as const).map((tab, idx, arr) => {
          const count = tab.key === 'all'
            ? allClients.length
            : allClients.filter(c => c.nicho === tab.key).length
          return (
            <Box key={tab.key} onClick={() => setNichoFilter(tab.key)} sx={{
              px: 1.5, py: 0.6, cursor: 'pointer', fontSize: '0.62rem', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 0.5,
              bgcolor: nichoFilter === tab.key ? `${tab.color}18` : 'transparent',
              color: nichoFilter === tab.key ? tab.color : 'rgba(247,247,245,0.35)',
              borderRight: idx < arr.length - 1 ? '1px solid rgba(247,247,245,0.08)' : 'none',
              transition: 'all 0.15s',
              '&:hover': { bgcolor: `${tab.color}10`, color: tab.color },
            }}>
              {tab.label}
              <Box sx={{
                minWidth: 18, height: 16, borderRadius: 8, px: 0.5,
                bgcolor: nichoFilter === tab.key ? `${tab.color}22` : 'rgba(247,247,245,0.07)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Typography sx={{ fontSize: '0.5rem', fontWeight: 800, color: nichoFilter === tab.key ? tab.color : 'rgba(247,247,245,0.4)' }}>
                  {count}
                </Typography>
              </Box>
            </Box>
          )
        })}
      </Box>

      {/* ── Busca + layout toggle ─────────────────── */}
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <Box sx={{
          flex: 1, display: 'flex', alignItems: 'center', gap: 1,
          px: 1.2, py: 0.7, borderRadius: 2,
          bgcolor: 'rgba(247,247,245,0.04)', border: '1px solid rgba(247,247,245,0.08)',
        }}>
          <ZoomInIcon sx={{ fontSize: 16, color: 'rgba(247,247,245,0.35)', flexShrink: 0 }} />
          <TextField
            variant="standard" size="small" placeholder="Buscar cliente..." fullWidth
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            InputProps={{ disableUnderline: true }}
            inputProps={{ style: { fontSize: '0.78rem', padding: 0 } }}
          />
          {searchQuery && (
            <Box onClick={() => setSearchQuery('')} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: 0.5, '&:hover': { opacity: 1 } }}>
              <DeleteOutlineIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            </Box>
          )}
        </Box>
        <TextField select size="small" value={ordenacao} aria-label="Ordenar clientes"
          onChange={e => { const v = e.target.value as 'manual' | 'az' | 'za'; setOrdenacao(v); try { localStorage.setItem('sm_clientes_ordenacao', v) } catch { /* sem armazenamento */ } }}
          sx={{ width: { xs: 120, md: 150 }, flexShrink: 0, '& .MuiInputBase-root': { fontSize: '0.72rem', height: 32 } }}>
          <MenuItem value="manual" sx={{ fontSize: '0.75rem' }}>Ordem manual</MenuItem>
          <MenuItem value="az" sx={{ fontSize: '0.75rem' }}>A → Z</MenuItem>
          <MenuItem value="za" sx={{ fontSize: '0.75rem' }}>Z → A</MenuItem>
        </TextField>
        {/* Layout toggle */}
        <Box sx={{ display: 'flex', borderRadius: 1.5, overflow: 'hidden', border: '1px solid rgba(247,247,245,0.08)', flexShrink: 0 }}>
          {([
            { key: 'visao', icon: <AssessmentIcon sx={{ fontSize: 14 }} />, label: 'Visão' },
            { key: 'cards', icon: <GridViewIcon sx={{ fontSize: 14 }} />, label: 'Cards' },
            { key: 'table', icon: <TableChartIcon sx={{ fontSize: 14 }} />, label: 'Tabela' },
          ] as const).map(v => (
            <Box key={v.key} onClick={() => setLayoutView(v.key)} sx={{
              display: 'flex', alignItems: 'center', gap: 0.5,
              px: 1.2, py: 0.6, cursor: 'pointer',
              bgcolor: layoutView === v.key ? 'rgba(255,122,0,0.15)' : 'transparent',
              color: layoutView === v.key ? DS.accent : 'rgba(247,247,245,0.4)',
              transition: 'all 0.15s',
              '&:hover': { bgcolor: 'rgba(247,247,245,0.06)' },
            }}>
              {v.icon}
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, display: { xs: 'none', md: 'block' } }}>{v.label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── TABELA de clientes ────────────────────────── */}
      {layoutView === 'table' && (() => {
        const filtered = clientStats.filter(client =>
          (clientTypeFilter === 'all' || tipoDe(client.name) === clientTypeFilter) &&
          (nichoFilter === 'all' || client.nicho === nichoFilter) &&
          (!searchQuery || client.name.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        const colStyle = { fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: 'rgba(247,247,245,0.35)' }
        return (
          <Paper sx={{ border: '1px solid rgba(247,247,245,0.07)', overflow: 'hidden' }}>
            {/* Table header */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 60px 50px 50px', md: '1fr 100px 70px 70px 70px 80px 40px', xl: '1fr 130px 80px 80px 80px 80px 90px 40px' },
              gap: 1, px: 2, py: 1,
              bgcolor: 'rgba(247,247,245,0.025)', borderBottom: '1px solid rgba(247,247,245,0.06)',
            }}>
              {['Cliente', 'Progresso', 'Atrasados', 'Reprovados', 'Publicados', 'Saúde', 'Risco', ''].map((h, i) => (
                <Typography key={h || i} sx={{ ...colStyle, display: i >= 6 ? { xs: 'none', xl: 'block' } : i >= 5 ? { xs: 'none', md: 'block' } : 'block' }}>{h}</Typography>
              ))}
            </Box>
            {/* Rows */}
            {filtered.map((client, idx) => {
              // Painel sóbrio: cartão neutro — a cor do cliente fica no avatar/relatório, não na moldura.
              const accentColor = DS.t4
              const healthColor = client.healthScore >= 80 ? DS.green : client.healthScore >= 50 ? DS.amber : DS.red
              const riskColor = client.riskLevel === 'critico' ? DS.red : client.riskLevel === 'atencao' ? DS.amber : DS.green
              const riskLabel = client.riskLevel === 'critico' ? 'Crítico' : client.riskLevel === 'atencao' ? 'Atenção' : 'Saudável'
              return (
                <Box key={client.name} sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr 60px 50px 50px', md: '1fr 100px 70px 70px 70px 80px 40px', xl: '1fr 130px 80px 80px 80px 80px 90px 40px' },
                  gap: 1, px: 2, py: 1, alignItems: 'center',
                  borderBottom: idx < filtered.length - 1 ? '1px solid rgba(247,247,245,0.04)' : 'none',
                  bgcolor: idx % 2 === 0 ? 'rgba(247,247,245,0.01)' : 'transparent',
                  borderLeft: `3px solid ${accentColor}`,
                  transition: 'background 0.12s',
                  '&:hover': { bgcolor: 'rgba(247,247,245,0.04)', cursor: 'pointer' },
                }}
                  onClick={() => onClientFocus(client.name)}
                >
                  {/* Cliente */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <InicialCliente nome={carteira[client.name]?.nome ?? client.name} tamanho={26} />
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, minWidth: 0 }}>
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(247,247,245,0.88)' }} noWrap>
                          {(carteira[client.name]?.nome ?? clientDisplayNames[client.name] ?? client.name)}
                        </Typography>
                        {client.blockedCount > 0 && (
                          <Box
                            title={`${client.blockedCount} card${client.blockedCount > 1 ? 's' : ''} travado${client.blockedCount > 1 ? 's' : ''} — impedimento anotado`}
                            sx={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', px: 0.5, py: 0.1, borderRadius: '5px', bgcolor: `${DS.amber}18`, border: `1px solid ${DS.amber}40`, animation: 'none' }}
                          >
                            <Typography sx={{ fontSize: '0.5rem', fontWeight: 800, color: DS.amber, lineHeight: 1 }}>🚩 {client.blockedCount}</Typography>
                          </Box>
                        )}
                      </Box>
                      <Typography sx={{ fontSize: '0.52rem', color: 'rgba(247,247,245,0.35)' }}>
                        {client.total} ítens · {client.postsTotal}P {client.reelsTotal}R
                      </Typography>
                    </Box>
                  </Box>
                  {/* Progresso */}
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
                      <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.35)' }}>{client.totalDone}/{client.total}</Typography>
                      <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, color: client.pct === 100 ? DS.green : accentColor }}>{client.pct}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={client.pct}
                      sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(247,247,245,0.06)', '& .MuiLinearProgress-bar': { bgcolor: client.pct === 100 ? DS.green : accentColor } }} />
                  </Box>
                  {/* Atrasados */}
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: client.lateCount > 0 ? DS.red : 'rgba(247,247,245,0.2)', textAlign: 'center' }}>
                    {client.lateCount > 0 ? client.lateCount : '—'}
                  </Typography>
                  {/* Reprovados */}
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: client.rejectedCount > 0 ? DS.red : 'rgba(247,247,245,0.2)', textAlign: 'center' }}>
                    {client.rejectedCount > 0 ? client.rejectedCount : '—'}
                  </Typography>
                  {/* Publicados */}
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: DS.green, textAlign: 'center' }}>
                    {client.totalDone}
                  </Typography>
                  {/* Saúde */}
                  <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: healthColor }}>{client.healthScore}</Typography>
                    <Typography sx={{ fontSize: '0.5rem', color: 'rgba(247,247,245,0.3)' }}>/100</Typography>
                  </Box>
                  {/* Risco */}
                  <Box sx={{ display: { xs: 'none', xl: 'flex' } }}>
                    <Box sx={{ px: 0.8, py: 0.2, borderRadius: '6px', bgcolor: `${riskColor}12`, border: `1px solid ${riskColor}30` }}>
                      <Typography sx={{ fontSize: '0.52rem', fontWeight: 700, color: riskColor }}>{riskLabel}</Typography>
                    </Box>
                  </Box>
                  {/* Ações */}
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: riskColor, boxShadow: `0 0 5px ${riskColor}60` }} />
                  </Box>
                </Box>
              )
            })}
            {filtered.length === 0 && (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.25)' }}>Nenhum cliente encontrado</Typography>
              </Box>
            )}
          </Paper>
        )
      })()}

      {/* ── Grid de clientes ─────────────────────────── */}
      {layoutView === 'cards' && <Box sx={{ display: 'grid', gridTemplateColumns: { md: '1fr', lg: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: { md: 1.5, lg: 2, xl: 2 } }}>
        {clientStats.filter(client =>
          (clientTypeFilter === 'all' || tipoDe(client.name) === clientTypeFilter) &&
          (nichoFilter === 'all' || client.nicho === nichoFilter) &&
          (!searchQuery || client.name.toLowerCase().includes(searchQuery.toLowerCase()))
        ).map(client => {
          const postPct   = client.postsTotal > 0 ? Math.round((client.postsPublished / client.postsTotal) * 100) : 0
          const reelPct   = client.reelsTotal > 0 ? Math.round((client.reelsPublished / client.reelsTotal) * 100) : 0
          const hasFolder = client.hasFolder
          // Painel sóbrio: cartão neutro — a cor do cliente fica no avatar/relatório, não na moldura.
              const accentColor = DS.t4
          const healthColor = client.healthScore >= 80 ? DS.green : client.healthScore >= 50 ? DS.amber : DS.red
          const riskColor = client.riskLevel === 'critico' ? DS.red : client.riskLevel === 'atencao' ? DS.amber : DS.green
          const isHiddenThisMonth = hiddenThisMonth.includes(client.name)

          return (
            <Card
              key={client.name}
              sx={{
                position: 'relative', overflow: 'visible',
                border: `1px solid ${client.pct === 100 ? 'rgba(32,216,120,0.22)' : `${accentColor}22`}`,
                borderLeft: `4px solid ${isHiddenThisMonth ? 'rgba(247,247,245,0.12)' : accentColor}`,
                opacity: isHiddenThisMonth ? 0.45 : 1,
                filter: isHiddenThisMonth ? 'grayscale(0.5)' : 'none',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: isHiddenThisMonth ? 'none' : 'translateY(-2px)',
                  boxShadow: `0 8px 32px ${accentColor}18, 0 2px 8px rgba(0,0,0,0.5)`,
                  borderColor: `${accentColor}44`,
                },
              }}
            >
              {/* Faixa "oculto neste mês" + botão restaurar */}
              {isHiddenThisMonth && (
                <Box sx={{
                  position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  px: 2, py: 0.7, borderRadius: '16px 16px 0 0',
                  bgcolor: 'rgba(247,247,245,0.04)', borderBottom: '1px solid rgba(247,247,245,0.06)',
                }}>
                  <Typography sx={{ fontSize: '0.62rem', color: 'rgba(247,247,245,0.3)', fontWeight: 700, letterSpacing: '0.06em' }}>
                    OCULTO NESTE MÊS
                  </Typography>
                  <Box onClick={() => restoreForMonth(client.name)} sx={{
                    cursor: 'pointer', px: 1, py: 0.3, borderRadius: '6px',
                    bgcolor: 'rgba(255,122,0,0.12)', border: '1px solid rgba(255,122,0,0.25)',
                    color: DS.accent, fontSize: '0.62rem', fontWeight: 700,
                    '&:hover': { bgcolor: 'rgba(255,122,0,0.2)' },
                  }}>↩ Restaurar</Box>
                </Box>
              )}

              <CardContent sx={{ p: { md: 1.8, xl: 2.2 }, '&:last-child': { pb: { md: 1.8, xl: 2.2 } } }}>

                {/* ── Header: avatar + nome + score + ações ──── */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.2 }}>
                  <InicialCliente nome={carteira[client.name]?.nome ?? client.name} tamanho={40} />

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.3 }}>
                      <Typography fontWeight={800} sx={{ fontSize: { md: '0.9rem', xl: '1rem' }, lineHeight: 1.15, color: 'rgba(247,247,245,0.95)' }} noWrap>
                        {(carteira[client.name]?.nome ?? clientDisplayNames[client.name] ?? client.name)}
                      </Typography>
                      {tipoDe(client.name) === 'freelancer' && (
                        <Box sx={{ px: 0.7, py: 0.2, borderRadius: '5px', fontSize: '0.5rem', fontWeight: 800, bgcolor: 'rgba(200,206,216,0.12)', border: '1px solid rgba(200,206,216,0.3)', color: DS.purple, lineHeight: 1, letterSpacing: '0.05em', flexShrink: 0 }}>
                          FREELANCER
                        </Box>
                      )}
                      {(clientSocial[client.name] ?? true) === false && (
                        <Box sx={{ px: 0.7, py: 0.2, borderRadius: '5px', fontSize: '0.5rem', fontWeight: 800, bgcolor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: 'rgba(255,100,100,0.7)', lineHeight: 1, letterSpacing: '0.05em', flexShrink: 0 }}>
                          SEM SM
                        </Box>
                      )}
                      {client.blockedCount > 0 && (
                        <Box
                          title={`${client.blockedCount} card${client.blockedCount > 1 ? 's' : ''} travado${client.blockedCount > 1 ? 's' : ''} — impedimento anotado`}
                          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, px: 0.7, py: 0.2, borderRadius: '5px', fontSize: '0.5rem', fontWeight: 800, bgcolor: `${DS.amber}18`, border: `1px solid ${DS.amber}40`, color: DS.amber, lineHeight: 1, flexShrink: 0, animation: 'none' }}
                        >
                          🚩 {client.blockedCount} TRAVADO{client.blockedCount > 1 ? 'S' : ''}
                        </Box>
                      )}
                    </Box>
                    {(() => {
                      const cad = carteira[client.name]
                      const pad = padraoDo(padroes, client.name)
                      const sit = situacaoNoMes(carteira, client.name, viewYear, viewMonth)
                      const info = [
                        client.nicho === 'gastronomico' ? 'Gastronômico' : client.nicho === 'variados' ? 'Variados' : '',
                        client.subnicho, cad?.cidade,
                        tipoDe(client.name) === 'mensal' ? (pad.plano && pad.plano !== 'livre' ? `plano ${pad.plano}` : `${client.reelsPerMonth}+${client.postsPerMonth}`) : '',
                      ].filter(Boolean).join(' · ')
                      return (
                        <>
                          {info && <Typography noWrap sx={{ fontSize: { md: '0.64rem', xl: '0.7rem' }, color: DS.t2, fontWeight: 600, lineHeight: 1.3 }}>{info}</Typography>}
                          <Typography sx={{ fontSize: { md: '0.6rem', xl: '0.66rem' }, color: sit === 'ativo' ? DS.t3 : DS.amber, fontWeight: 700, mt: 0.3 }}>
                            {sit === 'futuro' ? `Entra em ${rotuloMes(cad!.entrada!)}`
                              : sit === 'saiu' ? `Fora da carteira desde ${rotuloMes(cad!.saida!)}`
                              : cad?.saida ? `Ativo · sai em ${rotuloMes(cad.saida)}`
                              : cad?.entrada ? `Ativo desde ${rotuloMes(cad.entrada)}` : 'Ativo'}
                          </Typography>
                        </>
                      )
                    })()}
                  </Box>

                  {/* KPIs right: % + health */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5, flexShrink: 0 }}>
                    <Box sx={{
                      px: 1.2, py: 0.4, borderRadius: '8px',
                      bgcolor: 'transparent',
                      border: `1px solid ${DS.border}`,
                    }}>
                      <Typography sx={{ fontSize: { md: '1rem', xl: '1.1rem' }, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em', color: client.pct === 100 ? DS.green : DS.t1 }}>
                        {client.pct}%
                      </Typography>
                    </Box>
                    <Tooltip title={`Saúde operacional ${client.healthScore}/100`} placement="left">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, cursor: 'default' }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: healthColor, flexShrink: 0 }} />
                        <Typography sx={{ fontSize: { md: '0.62rem', xl: '0.68rem' }, fontWeight: 700, color: healthColor }}>
                          {client.healthScore}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </Box>
                </Box>

                {/* ── Barras de progresso ──────────────────────── */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.2, mb: 1.2 }}>
                  {[
                    { label: 'Posts', done: client.postsPublished, total: client.postsTotal, pct: postPct },
                    { label: 'Reels', done: client.reelsPublished, total: client.reelsTotal, pct: reelPct },
                  ].map(({ label, done, total, pct }) => (
                    <Box key={label}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                        <Typography sx={{ fontSize: { md: '0.62rem', xl: '0.68rem' }, color: 'rgba(247,247,245,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {label}
                        </Typography>
                        <Typography sx={{ fontSize: { md: '0.7rem', xl: '0.76rem' }, color: pct === 100 ? DS.green : 'rgba(247,247,245,0.7)', fontWeight: 700 }}>
                          {done}/{total}
                        </Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={pct} sx={{
                        height: 5, borderRadius: 3,
                        bgcolor: 'rgba(247,247,245,0.07)',
                        '& .MuiLinearProgress-bar': { bgcolor: pct === 100 ? DS.green : accentColor, borderRadius: 3 },
                      }} />
                    </Box>
                  ))}
                </Box>

                {/* ── Funil de status (barra compacta + resumo) ── */}
                {client.total > 0 && (
                  <Box sx={{ mb: 1.2 }}>
                    <Tooltip title={
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
                        {STATUS_ORDER.map(s => client.statusCounts[s] > 0 && (
                          <Box key={s} sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STATUS_CONFIG[s].color, flexShrink: 0 }} />
                            <Typography sx={{ fontSize: '0.7rem', color: '#fff' }}>{STATUS_CONFIG[s].label}: <strong>{client.statusCounts[s]}</strong></Typography>
                          </Box>
                        ))}
                      </Box>
                    }>
                      <Box sx={{ display: 'flex', height: 8, borderRadius: '4px', overflow: 'hidden', bgcolor: 'rgba(247,247,245,0.05)', gap: '1px' }}>
                        {STATUS_ORDER.map(s => {
                          const cnt = client.statusCounts[s]; if (cnt === 0) return null
                          return <Box key={s} sx={{ width: `${(cnt/client.total)*100}%`, bgcolor: STATUS_CONFIG[s].color, opacity: 0.85, minWidth: 3 }} />
                        })}
                      </Box>
                    </Tooltip>
                    <Box sx={{ display: 'flex', gap: 1.2, mt: 0.5, alignItems: 'center' }}>
                      {(() => {
                        const prod = client.statusCounts[0]+client.statusCounts[1]+client.statusCounts[2]+client.statusCounts[3]
                        const cli  = client.statusCounts[4]+client.statusCounts[5]+client.statusCounts[6]
                        const pub  = client.statusCounts[7]
                        return (<>
                          {prod > 0 && <Typography sx={{ fontSize: { md: '0.6rem', xl: '0.66rem' }, color: DS.neutral, fontWeight: 700 }}>{prod} produção</Typography>}
                          {cli  > 0 && <Typography sx={{ fontSize: { md: '0.6rem', xl: '0.66rem' }, color: DS.amber, fontWeight: 700 }}>{cli} no cliente</Typography>}
                          {pub  > 0 && <Typography sx={{ fontSize: { md: '0.6rem', xl: '0.66rem' }, color: DS.green, fontWeight: 700 }}>{pub} publicados</Typography>}
                          <Typography sx={{ fontSize: { md: '0.6rem', xl: '0.66rem' }, color: 'rgba(247,247,245,0.3)', ml: 'auto' }}>{client.total} total</Typography>
                        </>)
                      })()}
                    </Box>
                  </Box>
                )}

                {/* ── Próxima ação — a decisão do card ─────────── */}
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: 0.8, mb: 1.2,
                  px: 1.1, py: 0.8, borderRadius: 2,
                  bgcolor: `${riskColor}0a`, border: `1px solid ${riskColor}26`,
                }}>
                  <BoltIcon sx={{ fontSize: 13, color: riskColor, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: { md: '0.68rem', xl: '0.74rem' }, fontWeight: 700, color: 'rgba(247,247,245,0.82)', lineHeight: 1.3, flex: 1 }} noWrap>
                    {client.nextAction}
                  </Typography>
                  {(() => {
                    const extras = [
                      client.rejectedCount > 0 && client.lateCount > 0 ? `${client.lateCount} atras.` : null,
                      client.awaitingCount > 0 ? `${client.awaitingCount} aguard.` : null,
                      !hasFolder ? 'sem Drive' : null,
                    ].filter(Boolean)
                    return extras.length > 0 ? (
                      <Typography sx={{ fontSize: { md: '0.56rem', xl: '0.62rem' }, color: 'rgba(247,247,245,0.35)', flexShrink: 0 }}>
                        {extras.join(' · ')}
                      </Typography>
                    ) : null
                  })()}
                </Box>

                {/* ── Ações rápidas (ícones compactos) ─────────── */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1, pb: 1, borderBottom: '1px solid rgba(247,247,245,0.06)' }}>
                  {hasFolder && <Tooltip title="Drive configurado"><CheckCircleIcon sx={{ fontSize: 15, color: 'success.main' }} /></Tooltip>}
                  {client.sheetUrl && (
                    <Tooltip title="Planilha">
                      <IconButton size="small" component="a" href={client.sheetUrl} target="_blank" rel="noopener" sx={{ p: 0.5 }}>
                        <TableChartIcon sx={{ fontSize: 15, color: 'primary.main' }} />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title={clientPhones[client.name] ? `WhatsApp: ${clientPhones[client.name]}` : 'Configurar WhatsApp'}>
                    <IconButton size="small" onClick={() => { setPhoneEditClient(client.name); setPhoneInput(clientPhones[client.name] ?? ''); setGroupInput(clientGroups[client.name] ?? '') }} sx={{ p: 0.5 }}>
                      <WhatsAppIcon sx={{ fontSize: 15, color: clientPhones[client.name] ? BRAND.whatsapp : clientGroups[client.name] ? 'rgba(37,211,102,0.5)' : 'rgba(247,247,245,0.25)' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Brand Kit">
                    <IconButton size="small" onClick={() => setAiContextClient(client.name)} sx={{ p: 0.5 }}>
                      <AutoAwesomeIcon sx={{ fontSize: 15, color: ClientContextStore.get(client.name) ? DS.accent : 'rgba(247,247,245,0.25)' }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Galeria">
                    <IconButton size="small" onClick={() => setGalleryClient(client.name)} sx={{ p: 0.5 }}>
                      <GridViewIcon sx={{ fontSize: 15, color: DS.purple }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Ver todos os conteúdos">
                    <IconButton size="small" onClick={() => onClientFocus(client.name)} sx={{ p: 0.5 }}>
                      <ZoomInIcon sx={{ fontSize: 15, color: 'info.main' }} />
                    </IconButton>
                  </Tooltip>
                  <Box sx={{ flex: 1 }} />
                  <Tooltip title="Opções">
                    <IconButton size="small" onClick={e => { setClientOptionsAnchor(e.currentTarget); setClientOptionsName(client.name) }} sx={{ p: 0.5 }}>
                      <MoreVertIcon sx={{ fontSize: 15, color: 'rgba(247,247,245,0.35)', '&:hover': { color: DS.accent } }} />
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* ── Botões de ação (uma linha só) ────────────── */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0.8 }}>
                  <Button fullWidth size="small" variant="outlined"
                    startIcon={<LinkIcon sx={{ fontSize: 13 }} />}
                    onClick={() => openPortal(client.name)}
                    sx={{ fontSize: { md: '0.65rem', xl: '0.7rem' }, py: 0.7, fontWeight: 700, borderRadius: '10px', borderColor: `${DS.blue}59`, color: DS.blue, '&:hover': { bgcolor: `${DS.blue}14`, borderColor: DS.blue } }}
                  >
                    Portal
                  </Button>

                  <Button fullWidth size="small" variant="outlined"
                    startIcon={briefingFilled[client.name] ? <CheckCircleIcon sx={{ fontSize: 13 }} /> : <DriveFileRenameOutlineIcon sx={{ fontSize: 13 }} />}
                    onClick={() => openBriefing(client.name)}
                    sx={{ fontSize: { md: '0.65rem', xl: '0.7rem' }, py: 0.7, fontWeight: 700, borderRadius: '10px', borderColor: briefingFilled[client.name] ? `${DS.green}66` : `${DS.violet}4d`, color: briefingFilled[client.name] ? DS.green : DS.violet, '&:hover': { bgcolor: briefingFilled[client.name] ? `${DS.green}14` : `${DS.violet}14` } }}
                  >
                    Briefing
                  </Button>

                  <Button fullWidth size="small" variant="outlined"
                    startIcon={<AssessmentIcon sx={{ fontSize: 13 }} />}
                    onClick={() => setReportClient(client.name)}
                    sx={{ fontSize: { md: '0.65rem', xl: '0.7rem' }, py: 0.7, fontWeight: 700, borderRadius: '10px', borderColor: DS.border, color: DS.t1, '&:hover': { bgcolor: DS.surfaceAlt, borderColor: DS.borderHov } }}
                  >
                    Relatório
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )
        })}
      </Box>}

      </>)}

      {/* ── Menu de opções do cliente ─────────────────── */}
      <Menu
        open={!!clientOptionsAnchor}
        anchorEl={clientOptionsAnchor}
        onClose={() => { setClientOptionsAnchor(null); setClientOptionsName(null) }}
        slotProps={{ paper: { sx: { bgcolor: 'rgba(18,18,18,0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(247,247,245,0.1)', borderRadius: 2, minWidth: 210 } } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {clientOptionsName && [
          <Box key="header" sx={{ px: 1.8, py: 0.8, borderBottom: '1px solid rgba(247,247,245,0.06)' }}>
            <Typography sx={{ fontSize: '0.6rem', color: 'rgba(247,247,245,0.3)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 700 }}>
              {(carteira[clientOptionsName]?.nome ?? clientDisplayNames[clientOptionsName] ?? clientOptionsName)}
            </Typography>
          </Box>,
          <MenuItem key="editar" onClick={() => {
            setEditandoCliente(clientOptionsName)
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <DriveFileRenameOutlineIcon sx={{ fontSize: 15, color: 'rgba(247,247,245,0.45)' }} />
            <Box>
              <Typography sx={{ fontSize: '0.72rem' }}>Editar cliente</Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.3)' }}>Nome, nicho, cidade, tipo, carteira e histórico</Typography>
            </Box>
          </MenuItem>,
          tipoDe(clientOptionsName) === 'mensal' && (
            <MenuItem key="padrao" onClick={() => {
              setPadraoCliente(clientOptionsName)
              setClientOptionsAnchor(null); setClientOptionsName(null)
            }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
              <CalendarMonthIcon sx={{ fontSize: 15, color: 'rgba(247,247,245,0.45)' }} />
              <Typography sx={{ fontSize: '0.72rem' }}>Padrão editorial e preferências</Typography>
            </MenuItem>
          ),
          ordenacao === 'manual' && (
            <MenuItem key="subir" onClick={() => {
              const nova = moverNaOrdem(clientStats.map(c => c.name), clientOptionsName, -1)
              setOrdem(nova); salvarOrdem(nova)
            }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
              <Box sx={{ width: 15, textAlign: 'center', color: 'rgba(247,247,245,0.45)' }}>↑</Box>
              <Typography sx={{ fontSize: '0.72rem' }}>Mover para cima</Typography>
            </MenuItem>
          ),
          ordenacao === 'manual' && (
            <MenuItem key="descer" onClick={() => {
              const nova = moverNaOrdem(clientStats.map(c => c.name), clientOptionsName, 1)
              setOrdem(nova); salvarOrdem(nova)
            }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
              <Box sx={{ width: 15, textAlign: 'center', color: 'rgba(247,247,245,0.45)' }}>↓</Box>
              <Typography sx={{ fontSize: '0.72rem' }}>Mover para baixo</Typography>
            </MenuItem>
          ),
          <MenuItem key="publish-folder" onClick={() => {
            setPublishFolderClient(clientOptionsName)
            setPublishFolderInput(publishFolders[clientOptionsName] ?? '')
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <Box sx={{ width: 15, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography sx={{ fontSize: '0.8rem', lineHeight: 1 }}>📁</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem' }}>Pasta Publicar</Typography>
              <Typography sx={{ fontSize: '0.58rem', color: publishFolders[clientOptionsName] ? DS.green : 'rgba(247,247,245,0.3)' }}>
                {publishFolders[clientOptionsName] ? '✅ Configurada' : 'Configurar pasta Drive'}
              </Typography>
            </Box>
          </MenuItem>,
          <MenuItem key="toggle-type" onClick={() => {
            toggleClientType(clientOptionsName)
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <Box sx={{ width: 15, height: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Typography sx={{ fontSize: '0.75rem' }}>{tipoDe(clientOptionsName) === 'mensal' ? '🔄' : '📅'}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem' }}>
                Tipo: <strong>{tipoDe(clientOptionsName) === 'mensal' ? 'Mensal' : 'Freelancer'}</strong>
              </Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.3)' }}>
                {tipoDe(clientOptionsName) === 'mensal' ? 'Mudar para Freelancer' : 'Mudar para Mensal'}
              </Typography>
            </Box>
          </MenuItem>,
          <MenuItem key="toggle-social" onClick={() => {
            toggleClientSocial(clientOptionsName)
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <Box sx={{ width: 15, height: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Typography sx={{ fontSize: '0.75rem' }}>{(clientSocial[clientOptionsName] ?? true) ? '📱' : '🚫'}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem' }}>
                Social Media: <strong>{(clientSocial[clientOptionsName] ?? true) ? 'Com SM' : 'Sem SM'}</strong>
              </Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.3)' }}>
                {(clientSocial[clientOptionsName] ?? true) ? 'Aparece no calendário' : 'Oculto no calendário'}
              </Typography>
            </Box>
          </MenuItem>,
          <MenuItem key="hide" onClick={() => {
            hideForMonth(clientOptionsName)
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <DeleteOutlineIcon sx={{ fontSize: 15, color: 'rgba(247,247,245,0.35)' }} />
            <Typography sx={{ fontSize: '0.72rem', color: 'rgba(247,247,245,0.65)' }}>Ocultar neste mês</Typography>
          </MenuItem>,
          <MenuItem key="delete-from" onClick={() => {
            setRemovendoCliente(clientOptionsName)
            setClientOptionsAnchor(null); setClientOptionsName(null)
          }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
            <DeleteOutlineIcon sx={{ fontSize: 15, color: DS.red }} />
            <Box>
              <Typography sx={{ fontSize: '0.72rem', color: DS.red }}>Remover cliente</Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(239,68,68,0.5)' }}>Escolhe o mês · o histórico fica</Typography>
            </Box>
          </MenuItem>,
          podeDesativar && onDesativar && (
            <MenuItem key="desativar" onClick={() => {
              const id = clientOptionsName
              const nome = carteira[id]?.nome ?? id
              setClientOptionsAnchor(null); setClientOptionsName(null)
              if (window.confirm(`Desativar "${nome}"?

O cliente e TODOS os conteúdos dele somem do painel (Produções, Calendário, Agendamento, Meu Dia…). Nada é apagado: em Clientes → "Clientes desativados" dá para ativar de novo.`)) onDesativar(id)
            }} sx={{ gap: 1.2, fontSize: '0.72rem', py: 0.9 }}>
              <Box sx={{ width: 15, textAlign: 'center', color: DS.red }}>⏻</Box>
              <Box>
                <Typography sx={{ fontSize: '0.72rem', color: DS.red }}>Desativar cliente</Typography>
                <Typography sx={{ fontSize: '0.58rem', color: 'rgba(239,68,68,0.5)' }}>Some de todo o painel · dá para ativar depois</Typography>
              </Box>
            </MenuItem>
          ),
        ]}
      </Menu>

      {/* ── Dialog: Renomear cliente ──────────────────── */}
      <Dialog open={!!renamingClient} onClose={() => setRenamingClient(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { bgcolor: 'rgba(11,11,11,0.97)', backdropFilter: 'blur(40px)', border: '1px solid rgba(247,247,245,0.07)', borderRadius: '20px' } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography variant="subtitle1" fontWeight={700}>Renomear cliente</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.62rem' }}>
            Apenas o nome exibido no painel — não afeta o conteúdo
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TextField
            autoFocus fullWidth size="small" placeholder={renamingClient ?? ''}
            value={renameClientInput}
            onChange={e => setRenameClientInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') applyRenameClient(); if (e.key === 'Escape') setRenamingClient(null) }}
            sx={{ '& .MuiInputBase-root': { fontSize: '0.85rem', fontWeight: 700 } }}
          />
          {clientDisplayNames[renamingClient ?? ''] && (
            <Typography
              variant="caption" color="primary.main"
              sx={{ mt: 0.8, display: 'block', cursor: 'pointer', fontSize: '0.62rem' }}
              onClick={() => setRenameClientInput('')}
            >
              ↩ Limpar e usar nome original: {renamingClient}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setRenamingClient(null)}>Cancelar</Button>
          <Button size="small" variant="contained" onClick={applyRenameClient} sx={{ fontWeight: 700 }}>Salvar</Button>
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Confirmar remover a partir deste mês ─ */}
      <Dialog open={!!deleteFromConfirm} onClose={() => setDeleteFromConfirm(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { bgcolor: 'rgba(11,11,11,0.97)', backdropFilter: 'blur(40px)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '20px' } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography variant="subtitle1" fontWeight={700} color="error.main">Remover a partir de {MONTH_NAMES[viewMonth]}/{String(viewYear).slice(2)}</Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            <strong style={{ color: '#fff' }}>{deleteFromConfirm}</strong> não aparecerá mais em{' '}
            <strong style={{ color: DS.accent }}>{MONTH_NAMES[viewMonth]}/{String(viewYear).slice(2)}</strong> e meses futuros.
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.8, display: 'block', fontSize: '0.62rem' }}>
            Meses anteriores não são afetados. Para restaurar, edite o tipo do cliente.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setDeleteFromConfirm(null)}>Cancelar</Button>
          <Button
            size="small" variant="contained" color="error"
            onClick={() => deleteFromConfirm && deleteClientFromMonth(deleteFromConfirm)}
            sx={{ fontWeight: 700 }}
          >
            Remover
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Confirmar exclusão de cliente ──────── */}
      <Dialog open={!!deleteConfirmClient} onClose={() => setDeleteConfirmClient(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography variant="subtitle1" fontWeight={700} color="error.main">Excluir cliente</Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Tem certeza que deseja remover <strong style={{ color: '#fff' }}>{deleteConfirmClient}</strong> da lista de clientes ativos?
          </Typography>
          <Typography variant="caption" color="error.main" sx={{ mt: 1, display: 'block' }}>
            O histórico de conteúdos não será apagado.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setDeleteConfirmClient(null)}>Cancelar</Button>
          <Button
            size="small" variant="contained" color="error"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => {
              if (deleteConfirmClient) onDeleteClient(deleteConfirmClient)
              setDeleteConfirmClient(null)
            }}
            sx={{ fontWeight: 700 }}
          >
            Excluir
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Modal de roteiros ─────────────────────────── */}
      {roteiroClient && (
        <RoteirosModal
          open
          clientName={roteiroClient}
          roteiros={selectedRoteiros}
          distributedCount={selectedDistribCount}
          driveFolder={selectedFolder || undefined}
          onAdd={(r, year, month) => onAddRoteiro(roteiroClient, r, year, month)}
          onAddMany={(list, year, month) => onAddManyRoteiros(roteiroClient, list, year, month)}
          onBulkCreate={(posts, reels, year, month) => onBulkCreate(roteiroClient, posts, reels, year, month)}
          onRemove={id => onRemoveRoteiro(roteiroClient, id)}
          onRedistribute={(year, month) => onRedistribute(roteiroClient, year, month)}
          onClearDistribution={(year, month) => onClearDistribution(roteiroClient, year, month)}
          onSetDriveFolder={url => onSetClientFolder(roteiroClient, url)}
          onClose={() => setRoteiroClient(null)}
        />
      )}

      {/* ── Dialog: Pasta Publicar (Drive Monitor) ───── */}
      <Dialog open={!!publishFolderClient} onClose={() => setPublishFolderClient(null)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: 'rgba(11,11,11,0.97)', backdropFilter: 'blur(40px)', border: '1px solid rgba(247,247,245,0.07)', borderRadius: '20px' } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography variant="subtitle1" fontWeight={700}>📁 Pasta Publicar — Drive Monitor</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.62rem' }}>
            Cole o link da pasta do Google Drive onde <strong>{publishFolderClient}</strong> envia vídeos para publicar
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {publishFolderClient && publishFolders[publishFolderClient] && (
            <Box sx={{ px: 1.5, py: 1, borderRadius: '10px', bgcolor: 'rgba(32,216,120,0.08)', border: '1px solid rgba(32,216,120,0.2)' }}>
              <Typography sx={{ fontSize: '0.62rem', color: DS.green, fontWeight: 700, mb: 0.3 }}>✅ Pasta configurada</Typography>
              <Typography sx={{ fontSize: '0.58rem', color: 'rgba(247,247,245,0.4)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                {publishFolders[publishFolderClient]}
              </Typography>
            </Box>
          )}
          <TextField
            autoFocus fullWidth size="small"
            placeholder="https://drive.google.com/drive/folders/..."
            value={publishFolderInput}
            onChange={e => setPublishFolderInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') setPublishFolderClient(null) }}
            helperText="Compartilhe a pasta com dshub-drive-monitor@agenciaos-495311.iam.gserviceaccount.com"
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: '0.72rem' } }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5, gap: 1 }}>
          {publishFolderClient && publishFolders[publishFolderClient] && (
            <Button size="small" onClick={() => {
              onSetPublishFolder(publishFolderClient!, '')
              setPublishFolderClient(null)
            }} sx={{ color: DS.red, mr: 'auto', fontSize: '0.62rem' }}>Remover</Button>
          )}
          <Button size="small" onClick={() => setPublishFolderClient(null)}>Cancelar</Button>
          <Button size="small" variant="contained" disabled={!publishFolderInput.trim()}
            onClick={() => {
              if (publishFolderClient && publishFolderInput.trim()) {
                onSetPublishFolder(publishFolderClient, publishFolderInput.trim())
                setPublishFolderClient(null)
              }
            }}
            sx={{ background: ctaGradient(135), color: DS.onAccent, fontWeight: 700 }}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Distribuir todos os clientes ─────── */}
      <Dialog open={showDistributeAll} onClose={() => setShowDistributeAll(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Typography variant="subtitle1" fontWeight={700}>Distribuir todos os clientes</Typography>
          <Typography variant="caption" color="text.secondary">Cria posts e reels para cada cliente no mês selecionado</Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.6rem' }}>
            Mês de distribuição
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {monthOptions.map(opt => (
              <Chip
                key={opt.label} label={opt.label} size="small"
                variant={distributeAllMonth === opt.month && distributeAllYear === opt.year ? 'filled' : 'outlined'}
                color={distributeAllMonth === opt.month && distributeAllYear === opt.year ? 'primary' : 'default'}
                onClick={() => { setDistributeAllMonth(opt.month); setDistributeAllYear(opt.year) }}
                sx={{ fontSize: '0.6rem', cursor: 'pointer' }}
              />
            ))}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
            Serão criados <strong>{allClients.reduce((s, c) => s + c.postsPerMonth + c.reelsPerMonth, 0)}</strong> itens no total ({allClients.length} clientes com suas quantidades padrão)
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setShowDistributeAll(false)}>Cancelar</Button>
          <Button
            size="small" variant="contained"
            startIcon={<BoltIcon />}
            onClick={() => { onDistributeAll(distributeAllYear, distributeAllMonth); setShowDistributeAll(false) }}
            sx={{ fontWeight: 700, background: DS.accent }}
          >
            Distribuir todos em {MONTH_NAMES[distributeAllMonth]}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Portal do Cliente ────────────────── */}
      <Dialog open={!!portalClient} onClose={() => { setPortalClient(null); setPortalLink(''); setPortalCopied(false) }} maxWidth="xs" fullWidth
        PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid rgba(255,122,0,0.25)', borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LinkIcon sx={{ color: DS.accent, fontSize: 18 }} />
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>Portal do Cliente</Typography>
              <Typography variant="caption" color="text.secondary">{portalClient}</Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {portalLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <Typography color="text.secondary" sx={{ fontSize: '0.8rem' }}>Gerando link...</Typography>
            </Box>
          ) : portalLink ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: 'rgba(255,122,0,0.06)', border: '1px solid rgba(255,122,0,0.2)', wordBreak: 'break-all' }}>
                <Typography sx={{ fontSize: '0.72rem', color: DS.accent, fontFamily: 'monospace' }}>{portalLink}</Typography>
              </Box>

              {/* QR Code */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 1 }}>
                <Box
                  component="img"
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(portalLink)}&color=ff9039&bgcolor=0e0e0e&margin=8`}
                  alt="QR Code do portal"
                  sx={{ width: 180, height: 180, borderRadius: 2, border: '1px solid rgba(255,122,0,0.2)' }}
                />
                <Typography sx={{ fontSize: '0.58rem', color: 'text.disabled', textAlign: 'center' }}>
                  Mostre este QR code ao cliente em reunião
                </Typography>
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                Compartilhe o link ou o QR code. O cliente aprova ou reprova sem precisar fazer login.
              </Typography>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1, flexWrap: 'wrap' }}>
          <Button size="small" color="inherit" onClick={() => { setPortalClient(null); setPortalLink(''); setPortalCopied(false) }}>Fechar</Button>
          {portalLink && (
            <>
              <Button
                size="small" variant="outlined" color="error"
                startIcon={<RefreshIcon sx={{ fontSize: 13 }} />}
                onClick={() => portalClient && openPortal(portalClient, true)}
                sx={{ fontSize: '0.62rem', fontWeight: 700 }}
              >
                Revogar e gerar novo
              </Button>
              <Button
                size="small" variant="contained"
                startIcon={portalCopied ? <CheckCircleIcon sx={{ fontSize: 13 }} /> : <ContentCopyIcon sx={{ fontSize: 13 }} />}
                onClick={() => { navigator.clipboard.writeText(portalLink); setPortalCopied(true); setTimeout(() => setPortalCopied(false), 2500) }}
                sx={{ fontWeight: 700, fontSize: '0.65rem', bgcolor: DS.accent, '&:hover': { bgcolor: DS.accentStrong } }}
              >
                {portalCopied ? 'Copiado!' : 'Copiar link'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* ── Dialog: Briefing ─────────────────────────── */}
      <Dialog open={!!briefingClient} onClose={() => { setBriefingClient(null); setBriefingLink(''); setBriefingData(null); setViewBriefing(false) }} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid rgba(200,206,216,0.25)', borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography sx={{ fontSize: '1.1rem', lineHeight: 1 }}>📋</Typography>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>Briefing Estratégico</Typography>
              <Typography variant="caption" color="text.secondary">{briefingClient}</Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {briefingLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={24} sx={{ color: DS.purple }} />
            </Box>
          ) : briefingData && viewBriefing ? (
            // ── Respostas completas organizadas por seção ──
            <Box sx={{ maxHeight: 480, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 0 }}>
              <Box sx={{ px: 1.5, py: 1, mb: 1.5, borderRadius: 2, bgcolor: 'rgba(32,216,120,0.08)', border: '1px solid rgba(32,216,120,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.7rem', color: DS.green, fontWeight: 700 }}>✅ Preenchido pelo cliente</Typography>
                <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled' }}>
                  {briefingData._submittedAt ? new Date(briefingData._submittedAt as string).toLocaleDateString('pt-BR') : ''}
                </Typography>
              </Box>
              {([
                { title: '🏗 Sobre a Empresa', keys: ['repName','razaoSocial','cpf','cnpj','endereco','telefone','email','nomeEmpresa','servPrincipal','outrosServ','tempoMercado','diferencial'] },
                { title: '🎯 Objetivos', keys: ['_objectives','expectativas','referencias'] },
                { title: '🎥 Redes Sociais', keys: ['_hasMedia','igLogin','igSenha','fbLogin','fbSenha','gmEmail','gmSenha'] },
                { title: '📍 Público-Alvo', keys: ['publicoAlvo','regioes','naoClientes'] },
                { title: '📝 Considerações Finais', keys: ['particularidades','infoAdicionais'] },
              ] as { title: string; keys: string[] }[]).map(section => (
                <Box key={section.title} sx={{ mb: 2 }}>
                  <Typography sx={{ fontSize: '0.62rem', fontWeight: 800, color: DS.purple, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>
                    {section.title}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {section.keys.map(key => {
                      const val = (briefingData as Record<string, unknown>)[key]
                      const LABELS: Record<string, string> = {
                        repName:'Representante Legal', razaoSocial:'Razão Social', cpf:'CPF', cnpj:'CNPJ',
                        endereco:'Endereço', telefone:'Telefone', email:'E-mail', nomeEmpresa:'Nome da Empresa',
                        servPrincipal:'Serviço Principal', outrosServ:'Outros Serviços', tempoMercado:'Tempo no Mercado',
                        diferencial:'Diferencial', _objectives:'Objetivos', expectativas:'Expectativas', referencias:'Referências',
                        _hasMedia:'Banco de mídia profissional', igLogin:'Instagram (login)', igSenha:'Instagram (senha)',
                        fbLogin:'Facebook (login)', fbSenha:'Facebook (senha)', gmEmail:'Google Meu Negócio (e-mail)', gmSenha:'Google Meu Negócio (senha)',
                        publicoAlvo:'Público-Alvo', regioes:'Regiões Atendidas', naoClientes:'Clientes Indesejados',
                        particularidades:'Particularidades', infoAdicionais:'Informações Adicionais',
                      }
                      const display = Array.isArray(val) ? (val as string[]).join(', ') :
                        val === true ? 'Sim' : val === false ? 'Não' :
                        val ? String(val) : null
                      return (
                        <Box key={key} sx={{ display: 'flex', gap: 1.5, py: 0.5, borderBottom: '1px solid rgba(247,247,245,0.05)' }}>
                          <Typography sx={{ fontSize: '0.65rem', color: 'rgba(247,247,245,0.38)', minWidth: 130, flexShrink: 0, lineHeight: 1.5 }}>
                            {LABELS[key] ?? key}
                          </Typography>
                          <Typography sx={{ fontSize: '0.72rem', color: display ? 'rgba(247,247,245,0.88)' : 'rgba(247,247,245,0.2)', lineHeight: 1.5, fontStyle: display ? 'normal' : 'italic' }}>
                            {display ?? 'Não informado'}
                          </Typography>
                        </Box>
                      )
                    })}
                  </Box>
                </Box>
              ))}
            </Box>
          ) : briefingLink ? (
            // ── Link + QR code ──
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {briefingData && (
                <Box sx={{ px: 1.5, py: 1, borderRadius: 2, bgcolor: 'rgba(32,216,120,0.08)', border: '1px solid rgba(32,216,120,0.25)', cursor: 'pointer', '&:hover': { bgcolor: 'rgba(32,216,120,0.14)' } }}
                  onClick={() => setViewBriefing(true)}>
                  <Typography sx={{ fontSize: '0.72rem', color: DS.green, fontWeight: 700 }}>✅ Briefing preenchido — clique para ver respostas →</Typography>
                </Box>
              )}
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(200,206,216,0.06)', border: '1px solid rgba(200,206,216,0.2)', wordBreak: 'break-all' }}>
                <Typography sx={{ fontSize: '0.68rem', color: DS.purple, fontFamily: 'monospace' }}>{briefingLink}</Typography>
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 1 }}>
                <Box component="img"
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(briefingLink)}&color=b45aff&bgcolor=0e0e0e&margin=8`}
                  alt="QR Code do briefing"
                  sx={{ width: 150, height: 150, borderRadius: 2, border: '1px solid rgba(200,206,216,0.2)' }}
                />
                <Typography sx={{ fontSize: '0.58rem', color: 'text.disabled', textAlign: 'center' }}>
                  Envie o link ou mostre o QR code ao cliente
                </Typography>
              </Box>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1, flexWrap: 'wrap' }}>
          <Button size="small" color="inherit" onClick={() => { setBriefingClient(null); setBriefingLink(''); setBriefingData(null); setViewBriefing(false) }}>Fechar</Button>
          {viewBriefing && (
            <Button size="small" onClick={() => setViewBriefing(false)}
              sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>
              ← Voltar
            </Button>
          )}
          {briefingData && (
            <Button size="small" variant="outlined"
              onClick={async () => {
                if (!briefingLink) return
                const token = briefingLink.split('/briefing/')[1]
                await fetch('/api/briefing', {
                  method: 'POST', headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'submit', token, data: {} }),
                })
                setBriefingData(null)
                setBriefingFilled(prev => { const n = { ...prev }; delete n[briefingClient!]; return n })
                setViewBriefing(false)
              }}
              sx={{ fontSize: '0.62rem', fontWeight: 700, borderColor: 'rgba(239,68,68,0.3)', color: DS.red, '&:hover': { bgcolor: 'rgba(239,68,68,0.08)' } }}>
              Limpar respostas
            </Button>
          )}
          {briefingLink && !viewBriefing && (
            <Button size="small" variant="contained"
              startIcon={briefingCopied ? <CheckCircleIcon sx={{ fontSize: 13 }} /> : <ContentCopyIcon sx={{ fontSize: 13 }} />}
              onClick={() => { navigator.clipboard.writeText(briefingLink); setBriefingCopied(true); setTimeout(() => setBriefingCopied(false), 2500) }}
              sx={{ fontWeight: 700, fontSize: '0.65rem', bgcolor: DS.purple, '&:hover': { bgcolor: '#B4BAC4' } }}>
              {briefingCopied ? 'Copiado!' : 'Copiar link'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* ── Dialog: WhatsApp do cliente ──────────────── */}
      <Dialog open={!!phoneEditClient} onClose={() => setPhoneEditClient(null)} maxWidth="xs" fullWidth
        PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid rgba(37,211,102,0.25)', borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WhatsAppIcon sx={{ color: BRAND.whatsapp, fontSize: 20 }} />
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>WhatsApp do cliente</Typography>
              <Typography variant="caption" color="text.secondary">{phoneEditClient}</Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {/* Campo 1: número individual */}
          <Box>
            <Typography sx={{ fontSize: '0.62rem', fontWeight: 700, color: BRAND.whatsapp, mb: 0.5, letterSpacing: '0.04em' }}>
              📱 NÚMERO INDIVIDUAL — automação sem Ctrl+V
            </Typography>
            <TextField
              fullWidth size="small"
              placeholder="11999998888"
              helperText="Só os dígitos com DDD. O WhatsApp abre com mensagem pré-preenchida."
              value={phoneInput}
              onChange={e => {
                // Link de grupo colado aqui viraria string vazia no replace — redireciona pro campo certo
                const asGroup = normalizeGroupLink(e.target.value)
                if (asGroup) { setGroupInput(asGroup); return }
                setPhoneInput(e.target.value.replace(/\D/g, ''))
              }}
              autoFocus
              inputProps={{ inputMode: 'numeric' }}
              sx={{ '& .MuiFormHelperText-root': { fontSize: '0.6rem', color: 'rgba(247,247,245,0.3)' } }}
            />
          </Box>
          {/* Campo 2: link de grupo (opcional) */}
          <Box>
            <Typography sx={{ fontSize: '0.62rem', fontWeight: 700, color: 'rgba(247,247,245,0.4)', mb: 0.5, letterSpacing: '0.04em' }}>
              💬 GRUPO WHATSAPP — opcional, para visibilidade da equipe
            </Typography>
            <TextField
              fullWidth size="small"
              placeholder="https://chat.whatsapp.com/..."
              helperText="Após enviar pelo número, o sistema oferece compartilhar no grupo."
              value={groupInput}
              onChange={e => setGroupInput(e.target.value.trim())}
              sx={{ '& .MuiFormHelperText-root': { fontSize: '0.6rem', color: 'rgba(247,247,245,0.3)' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5, gap: 1 }}>
          <Button size="small" onClick={() => setPhoneEditClient(null)}>Cancelar</Button>
          <Button
            size="small" variant="contained"
            startIcon={<WhatsAppIcon sx={{ fontSize: 14 }} />}
            disabled={!phoneInput.trim() && !groupInput.trim()}
            onClick={() => {
              if (phoneEditClient) {
                onSetClientPhone(phoneEditClient, phoneInput.trim())
                onSetClientGroup?.(phoneEditClient, normalizeGroupLink(groupInput) ?? groupInput.trim())
              }
              setPhoneEditClient(null)
            }}
            sx={{ fontWeight: 700, bgcolor: BRAND.whatsapp, '&:hover': { bgcolor: '#1EB857' }, '&.Mui-disabled': { bgcolor: 'rgba(37,211,102,0.2)', color: 'rgba(247,247,245,0.3)' } }}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Relatório mensal ─────────────────────────── */}
      <MonthlyReportModal
        open={showReport}
        items={items}
        states={states}
        allClients={allClients}
        now={new Date()}
        onClose={() => setShowReport(false)}
      />

      {reportClient && (
        <ReportGeneratorModal
          open={!!reportClient}
          onClose={() => setReportClient(null)}
          clientName={reportClient}
          clientColor={clientColors[reportClient]}
          items={items}
          states={states}
        />
      )}

      {/* ── Dialog: Iniciar novo mês ─────────────────── */}
      <Dialog open={showNewMonth} onClose={() => setShowNewMonth(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pb: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarMonthIcon sx={{ color: 'primary.main', fontSize: 20 }} />
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>Iniciar Novo Mês</Typography>
              <Typography variant="caption" color="text.secondary">Distribui todos os clientes no mês escolhido</Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {monthOptions.map((opt, idx) => (
              <Chip
                key={opt.label} label={opt.label} size="small"
                variant={newMonthIdx === idx ? 'filled' : 'outlined'}
                color={newMonthIdx === idx ? 'primary' : 'default'}
                onClick={() => setNewMonthIdx(idx)}
                sx={{ fontSize: '0.6rem', cursor: 'pointer' }}
              />
            ))}
          </Box>
          <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: 'rgba(255,122,0,0.06)', border: '1px solid rgba(255,122,0,0.15)' }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
              ✅ Clientes <strong>com roteiros</strong> — usa os roteiros cadastrados
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', display: 'block', mt: 0.3 }}>
              📅 Clientes <strong>sem roteiros</strong> — cria posts/reels genéricos pelas quantidades padrão
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.62rem' }}>
            {allClients.length} clientes · {allClients.reduce((s, c) => s + c.postsPerMonth + c.reelsPerMonth, 0)} itens no total
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setShowNewMonth(false)}>Cancelar</Button>
          <Button
            size="small" variant="contained"
            startIcon={<BoltIcon />}
            onClick={() => {
              const opt = monthOptions[newMonthIdx]
              onStartNewMonth(opt.year, opt.month)
              setShowNewMonth(false)
            }}
            sx={{ fontWeight: 700, background: DS.accent }}
          >
            Iniciar {monthOptions[newMonthIdx]?.label}
          </Button>
        </DialogActions>
      </Dialog>

      <NovoClienteDialog
        open={novoAberto}
        mesAtual={chaveMes(viewYear, viewMonth)}
        nomesExistentes={clientesDoCadastro.map(c => c.name)}
        onClose={() => setNovoAberto(false)}
        onCriar={(n: NovoCliente) => {
          onAddClient({ name: n.nome, postsPerMonth: n.posts, reelsPerMonth: n.reels, nicho: n.nicho, ...(n.segmento ? { subnicho: n.segmento } : {}) })
          salvarNaCarteira(n.nome, { tipo: n.tipo, entrada: n.entrada, nicho: n.nicho, ...(n.segmento ? { segmento: n.segmento } : {}), ...(n.cidade ? { cidade: n.cidade } : {}) })
          if (n.tipo === 'mensal') {
            const store = { ...padroes, [n.nome]: { dias: { Reel: [], Post: [], Feed: [] }, plano: n.plano, meta: { Reel: n.reels, Post: n.posts } } }
            setPadroes(store); salvarPadroes(store)
          }
          if (!n.social) {
            const nextSocial = { ...clientSocial, [n.nome]: false }
            setClientSocial(nextSocial)
            localStorage.setItem('sm_client_social', JSON.stringify(nextSocial))
          }
          setNovoAberto(false)
          // Mensal: segue direto para escolher os dias da semana do padrão.
          if (n.tipo === 'mensal') setPadraoCliente(n.nome)
        }}
      />

      {editandoCliente && (
        <EditarClienteDialog
          open={!!editandoCliente}
          cliente={editandoCliente}
          nichoOriginal={clientesDoCadastro.find(c => c.name === editandoCliente)?.nicho}
          segmentoOriginal={clientesDoCadastro.find(c => c.name === editandoCliente)?.subnicho}
          carteira={carteira}
          onClose={() => setEditandoCliente(null)}
          onSalvar={c => { salvarNaCarteira(editandoCliente, c); setEditandoCliente(null) }}
          onAbrirPadrao={() => { setPadraoCliente(editandoCliente); setEditandoCliente(null) }}
        />
      )}

      {removendoCliente && (
        <RemoverClienteDialog
          open={!!removendoCliente}
          cliente={removendoCliente}
          nomeExibido={carteira[removendoCliente]?.nome ?? removendoCliente}
          mesAtual={chaveMes(viewYear, viewMonth)}
          onClose={() => setRemovendoCliente(null)}
          onConfirmar={ym => { salvarNaCarteira(removendoCliente, { ...naCarteira(carteira, removendoCliente), saida: ym }); setRemovendoCliente(null) }}
        />
      )}

      {padraoCliente && (
        <PadraoDialog
          open={!!padraoCliente}
          modo="padrao"
          cliente={padraoCliente}
          nomeMes=""
          inicial={padraoDo(padroes, padraoCliente)}
          plano={clientesDoCadastro.find(c => c.name === padraoCliente)}
          carteira={naCarteira(carteira, padraoCliente)}
          onClose={() => setPadraoCliente(null)}
          onSalvar={(novo, cart) => {
            const store = { ...padroes, [padraoCliente]: novo }
            setPadroes(store); salvarPadroes(store)
            if (cart) salvarNaCarteira(padraoCliente, { ...naCarteira(carteira, padraoCliente), ...cart })
            setPadraoCliente(null)
          }}
        />
      )}

      {aiContextClient && (
        <Suspense fallback={null}>
          <ClientContextModal
            open={Boolean(aiContextClient)}
            onClose={() => setAiContextClient(null)}
            clientName={aiContextClient}
          />
        </Suspense>
      )}
      {galleryClient && onStatusChange && (
        <ApprovalGallery
          open={Boolean(galleryClient)}
          onClose={() => setGalleryClient(null)}
          clientName={galleryClient}
          items={items}
          states={states}
          onStatusChange={onStatusChange}
          onSendToClient={onBulkSendToClient}
        />
      )}
    </Box>
  )
}
