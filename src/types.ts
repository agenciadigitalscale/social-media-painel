export type ContentType = 'Post' | 'Reel' | 'Story' | 'Carrossel' | 'Feed'

// ── Status system v2 ─────────────────────────────────────
// 0 = Pendente
// 1 = Em edição
// 2 = Aprovação interna
// 3 = Aprovado interno
// 4 = Enviado ao cliente
// 5 = Aprovado pelo cliente
// 6 = Reprovado pelo cliente
// 7 = Publicado
// 8 = Pronto (aguardando o arquivo aparecer na pasta Publicar) — acrescentado no
//     FIM da numeração de propósito: os valores 0–7 já estão gravados no D1 e em
//     localStorage de todo mundo. A POSIÇÃO no fluxo (entre 1 e 2) é dada por
//     STATUS_ORDER, não pelo número.
// 9 (Programado) nasceu em 2026-09-28 com a esteira única: data e hora de
// publicação definidas pelo Social Media, entre a aprovação e o Publicado.
export type Status = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export const STATUS_CONFIG: Record<Status, {
  label: string
  shortLabel: string
  color: string
  dot: string
  glow: string
  emoji: string
  group: 'internal' | 'client' | 'done'
}> = {
  0: { label: 'A fazer',            shortLabel: 'A fazer',   color: '#9298A5', dot: '#9298A5', glow: 'rgba(146,152,165,0.30)', emoji: '⏳', group: 'internal' },
  1: { label: 'Em produção',        shortLabel: 'Produção',  color: '#FF7A00', dot: '#FF7A00', glow: 'rgba(255,122,0,0.35)',  emoji: '✏', group: 'internal' },
  2: { label: 'Revisão',            shortLabel: 'Revisão',   color: '#C8CED8', dot: '#C8CED8', glow: 'rgba(200,206,216,0.25)',   emoji: '👁', group: 'internal' },
  // 3 = aprovado pela REVISÃO interna — fim da produção, entra na Programação.
  3: { label: 'Aprovado',           shortLabel: 'Aprovado',  color: '#20D878', dot: '#20D878', glow: 'rgba(32,216,120,0.30)',  emoji: '📨', group: 'internal' },
  4: { label: 'Enviado ao cliente', shortLabel: 'Enviado',   color: '#FFB52E', dot: '#FFB52E', glow: 'rgba(255,181,46,0.35)',  emoji: '📤', group: 'client'   },
  5: { label: 'Aprovado pelo cliente', shortLabel: 'Cliente ok', color: '#20D878', dot: '#20D878', glow: 'rgba(32,216,120,0.40)',  emoji: '🎉', group: 'client'   },
  6: { label: 'Ajuste',             shortLabel: 'Ajuste',    color: '#FF5F6D', dot: '#FF5F6D', glow: 'rgba(255,95,109,0.40)',   emoji: '🔄', group: 'client'   },
  7: { label: 'Publicado',          shortLabel: 'Publicado', color: '#20D878', dot: '#20D878', glow: 'rgba(32,216,120,0.35)',  emoji: '🚀', group: 'done'     },
  8: { label: 'Pronto',             shortLabel: 'Pronto',    color: '#20D878', dot: '#20D878', glow: 'rgba(32,216,120,0.40)',  emoji: '✅', group: 'internal' },
  9: { label: 'Programado',         shortLabel: 'Programado', color: '#8DF4B7', dot: '#8DF4B7', glow: 'rgba(141,244,183,0.35)', emoji: '🗓', group: 'client'   },
}

/**
 * Ordem real do fluxo. O número do status é só identidade — quem manda na
 * sequência é esta lista. O 8 nasceu depois do 7 porque os valores 0–7 já estão
 * gravados no D1 e no localStorage de todo mundo; renumerar quebraria os dados.
 */
export const STATUS_ORDER: Status[] = [0, 1, 8, 2, 3, 4, 5, 6, 9, 7]

const STATUS_RANK = STATUS_ORDER.reduce((acc, s, i) => {
  acc[s] = i
  return acc
}, {} as Record<Status, number>)

export function statusRank(s: Status): number {
  return STATUS_RANK[s] ?? 0
}

/** Ainda dentro de casa: nada foi enviado ao cliente (0, 1, 8, 2, 3). */
export function isPreClientStatus(s: Status): boolean {
  return STATUS_CONFIG[s]?.group === 'internal'
}

/**
 * Trabalho ainda aberto — tudo que não é "Publicado".
 *
 * Existe porque `status < 7` PARECE dizer isto e não diz: o 8 ("Pronto") nasceu
 * depois do 7 e é numericamente maior, então card parado em Pronto sumia de
 * toda contagem de atraso, badge e score de saúde. É justamente onde o card
 * espera a esteira achar o arquivo — pode ficar dias ali.
 */
export function isOpenStatus(s: Status): boolean {
  return s !== 7
}

/**
 * `s` vem antes de `ref` no fluxo REAL (`STATUS_ORDER`), não na ordem numérica.
 * Use no lugar de `status < 3` e afins.
 */
export function statusBefore(s: Status, ref: Status): boolean {
  return statusRank(s) < statusRank(ref)
}

/**
 * A prévia do criativo só é liberada a partir da revisão interna. Antes disso o
 * card está em produção e não tem arquivo aprovado para mostrar — nem quando o
 * cliente já tem outros vídeos publicados.
 */
export function statusAllowsPreview(s: Status): boolean {
  return s !== 0 && s !== 1 && s !== 8
}

// Migration: convert v1 status (0-4) to v2 (0-7)
export function migrateStatus(status: number): Status {
  if (status === 2) return 3  // Aprovado → Aprovado interno
  if (status === 3) return 7  // Publicado → Publicado
  if (status === 4) return 6  // Reprovado → Reprovado pelo cliente
  return status as Status     // 0, 1 unchanged
}

// ── Core entities ────────────────────────────────────────

export interface ContentItem {
  i: number
  c: string
  dt: Date
  tp: ContentType
  n: string
  s: Status
  custom?: boolean
}

export interface ItemEditPatch {
  dt?: Date
  tp?: ContentType
  n?: string
  /** Cliente — só card criado à mão (os semeados vêm do código). */
  c?: string
}

export interface HistoryEntry {
  action: string
  ts: number
  user?: string
}

export interface Comment {
  id: string
  text: string
  author: string
  authorType: 'internal' | 'client'
  createdAt: number
  statusAt?: Status
}

export interface ItemState {
  status: Status
  title: string
  link: string
  caption: string
  notes: string
  rejectionText?: string
  /**
   * Impedimento que trava o card, escrito à mão e visível na FACE do card para o
   * social media entender por que o editor ainda não fez ("sem material na pasta",
   * "sem roteiro"). Enquanto preenchido, o card pulsa em âmbar; o ✓ resolve limpa.
   * Vazio/ausente = sem impedimento. Estilo Trello.
   */
  impedimento?: string
  history?: HistoryEntry[]
  comments?: Comment[]
  engagement?: {
    likes?: number
    comments?: number
    reach?: number
  }
  responsible?: string
  priority?: 'alta' | 'media' | 'baixa'
  sentToClientAt?: number
  approvedByClientAt?: number
  publishedAt?: number
  /** Dia e hora combinados para publicar (etapa Programado, 9) — definidos pelo Social Media. */
  programadoPara?: number
  /** Produção só para entregar, sem publicação (lib/finalidade): fora do Calendário, sem data de postagem. */
  apenasEntrega?: boolean
  /** Hora de postagem combinada no card ("HH:MM") — junto com o dia da pauta, é quando o post vai ao ar. */
  horaPostagem?: string
  /** Link do post no Instagram, gravado quando o painel publica sozinho. */
  igPermalink?: string
  /** Link do post na Página do Facebook, gravado quando o painel publica sozinho. */
  fbPermalink?: string
  /** Publicado fora do painel e registrado à mão ("Publiquei manualmente"). */
  publicadoManual?: boolean
  /** Arquivos anexados direto no painel ("Criar publicação"), guardados no R2. Mandam sobre o link. */
  anexos?: { key: string; url: string; nome: string; tipo: string }[]
  /** Link do vídeo/arte final colado à mão por quem produziu — vai na mensagem ao cliente e aparece no Agendamento. */
  linkMaterial?: string
  lastReminderAt?: number
  approvalToken?: string
  footageLink?: string       // link para o arquivo bruto de gravação (Drive)
  roteiroLink?: string       // link para o roteiro no Google Docs
  deliveryDate?: number      // prazo de entrega do vídeo editado (timestamp)
  assignedEditor?: string    // editor responsável pela edição (key do NAME_MAP)
  isTraffic?: boolean        // criativo será usado em tráfego pago
  whatsappOpenedAt?: number           // revisão já foi para o WhatsApp — não abrir de novo
  reviewAutomationCompletedAt?: number // automação Pronto → Revisão já concluída neste card
  tags?: string[]            // etiquetas personalizadas
  /** Versão do status: quando ele mudou (ms). Status mais velho que este nunca o substitui. */
  statusAt?: number
  creative?: string          // direção criativa gerada no Creative Engine (não é a legenda)
}

export type Nicho = 'gastronomico' | 'variados'

export interface HandoffNotif {
  id: string
  to: string        // NAME_MAP key do destinatário
  by: string        // NAME_MAP key de quem fez a mudança
  itemId: number
  itemTitle: string
  clientName: string
  newStatus: Status
  ts: number
  readBy: string[]  // NAME_MAP keys de quem já dispensou
  /** Impedimento em vez de passagem de bastão — o card travou por um motivo escrito. */
  kind?: 'impediment'
  /** O texto do impedimento, quando `kind === 'impediment'`. */
  note?: string
}

export interface Client {
  name: string
  postsPerMonth: number
  reelsPerMonth: number
  sheetUrl?: string
  scriptUrl?: string
  whatsapp?: string
  instagram?: string
  logo?: string
  responsible?: string
  nicho?: Nicho
  subnicho?: string
}

// Estágios do pipeline de produção de um roteiro (kanban da Central de Roteiros)
export type RoteiroStatus = 'ideia' | 'escrevendo' | 'revisao' | 'pronto'

export interface Roteiro {
  id: string
  clientName: string
  title: string
  type: ContentType
  driveLink?: string
  docsLink?: string
  refLink?: string    // referências usadas no roteiro (inspirações, links externos)
  notes?: string
  distributed: boolean
  status?: RoteiroStatus  // undefined = 'ideia' (retrocompatível)
  year?: number
  month?: number
  deadline?: number   // prazo de entrega (timestamp) — meta interna definida pelo Sócio
}

// ── Prospecting / CRM ────────────────────────────────────

export type LeadStage = 'contato' | 'reuniao' | 'proposta' | 'fechado' | 'perdido'

export interface Lead {
  id: string
  name: string
  address: string
  phone?: string
  website?: string
  instagram?: string
  rating?: number
  ratingsTotal?: number
  placeId?: string
  photoUrl?: string
  stage: LeadStage
  notes?: string
  estimatedTicket?: number
  addedAt: number
  updatedAt: number
  source?: 'maps' | 'manual'
  category?: string
  city?: string
  followUpAt?: number
  pitch?: string
}

// ── Notification system ──────────────────────────────────

export interface Notification {
  id: string
  title: string
  message: string
  type: 'approval' | 'rejection' | 'comment' | 'delay' | 'published' | 'info' | 'internal'
  itemId?: number
  clientName?: string
  read: boolean
  createdAt: number
}

// ── SaaS foundation (future) ─────────────────────────────

export interface Workspace {
  id: string
  name: string
  logo?: string
  plan: 'starter' | 'pro' | 'agency'
  ownerId: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  workspaceId: string
}

export interface ApiResponse<T> {
  ok: boolean
  data?: T
  error?: string
}

// ── Creative Studio ──────────────────────────────────────

export interface BrandingKit {
  primaryColor?: string      // hex, ex: "#ff9039"
  secondaryColor?: string    // hex, ex: "#ff5339"
  style?: string             // "minimalista e elegante" | "vibrante e moderno" | ...
  font?: string              // "serifada premium" | "moderna sans-serif" | ...
  logoUrl?: string           // URL pública do logo (Drive)
  extraContext?: string      // "padaria artesanal, público classe A/B, tom sofisticado"
}

export type CreativeFormat = 'story' | 'post' | 'carrossel'

export interface GeneratedCreative {
  id: string
  clientName: string
  command: string
  format: CreativeFormat
  imageUrl: string           // URL temporária da OpenAI (expira em ~1h)
  revisedPrompt?: string
  createdAt: number
}

// ── Financial Module ─────────────────────────────────────

export type PayStatus = 'pago' | 'pendente' | 'atrasado'
export type MeioPagamento = 'pix' | 'dinheiro' | 'cartao' | 'transferencia' | 'boleto'
export type CategoriaEntrada = 'mensalidade' | 'projeto' | 'consultoria' | 'trafego' | 'design' | 'outros'
export type CategoriaSaida = 'salario' | 'software' | 'imposto' | 'marketing' | 'equipamento' | 'servico' | 'outros'
export type CategoriaFixo = 'salario' | 'software' | 'imposto' | 'cartao' | 'ferramenta' | 'assinatura' | 'internet' | 'aluguel' | 'outros'

export interface RecorrenciaEntry {
  id: string
  clientName: string
  valor: number
  diaCobranca: number          // dia do mês (1-31)
  status: PayStatus
  meioPagamento: MeioPagamento
  dataRealPagamento?: string   // YYYY-MM-DD
  observacoes?: string
  phone?: string
  isTemplate?: boolean         // se true, replica todo mês automaticamente
}

export interface CaixaEntrada {
  id: string
  data: string                 // YYYY-MM-DD
  descricao: string
  clienteOuOrigem: string
  valor: number
  meioPagamento: MeioPagamento
  categoria: CategoriaEntrada
  status: 'recebido' | 'pendente'
  observacoes?: string
}

export interface CaixaSaida {
  id: string
  data: string                 // YYYY-MM-DD
  descricao: string
  categoria: CategoriaSaida
  valor: number
  meioPagamento: MeioPagamento
  status: 'pago' | 'pendente'
  observacoes?: string
}

export interface CustoFixo {
  id: string
  nome: string
  categoria: CategoriaFixo
  valor: number
  vencimento: number           // dia do mês
  status: PayStatus
  observacoes?: string
  isTemplate?: boolean         // replica todo mês
}

export interface FinanceiroMes {
  recorrencia: RecorrenciaEntry[]
  entradas: CaixaEntrada[]
  saidas: CaixaSaida[]
  custosFixos: CustoFixo[]
}

export type CaixaEmpresaTipo = 'entrada' | 'saida'

export type CaixaEmpresaCategoria =
  | 'lucro_mes'
  | 'aporte'
  | 'investimento'
  | 'rendimento'
  | 'retirada'
  | 'equipamento'
  | 'infra'
  | 'taxa'
  | 'imposto'
  | 'outros'

export interface CaixaEmpresaEntry {
  id: string
  tipo: CaixaEmpresaTipo
  valor: number
  data: string          // YYYY-MM-DD
  descricao: string
  categoria: CaixaEmpresaCategoria
  observacao?: string
}
