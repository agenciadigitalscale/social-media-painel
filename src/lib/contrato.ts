/**
 * Contrato do cliente (2026-12-21) — tudo que NÃO é texto da IA.
 *
 * A IA (`/api/contrato`) adapta as cláusulas do modelo ao projeto, mas nunca vê
 * nem escreve dado sensível ou número: ela escreve TOKENS (`{{MENSALIDADE}}`,
 * `{{CRONOGRAMA}}`…) e este arquivo troca cada um pelo valor calculado aqui.
 * Assim o CPF/CNPJ não saem do painel, e conta errada não depende de a IA somar
 * direito. A qualificação das partes e as assinaturas também são montadas aqui.
 */

export const AGENCIA_KEY = 'sm_contrato_agencia'
export const CONTRATOS_KEY = 'sm_contratos'
export const EVENTO_CONTRATOS = 'ds:contratos'

export interface DadosParte {
  razaoSocial: string
  cnpj: string
  representante: string
  cpf: string
  endereco: string
  telefone: string
  email: string
}

export interface DadosAgencia extends DadosParte {
  /** Cidade da assinatura ("Atibaia/SP"). */
  cidade: string
}

export interface TermosContrato {
  mensalidade: number
  prazoMeses: number
  /** AAAA-MM-DD */
  inicio: string
  diaVencimento: number
  socialMedia: boolean
  videos: number
  posts: number
  captacoes: number
  trafego: boolean
  landing: boolean
  valorLanding: number
  /** Condição de pagamento da landing page, em texto ("à vista na assinatura"). */
  pagamentoLanding: string
  /** Serviços fora do padrão do modelo (texto livre). */
  servicosExtras: string
  /** O que é particular deste projeto — a IA usa para adaptar as cláusulas. */
  detalhes: string
  /** AAAA-MM-DD */
  dataAssinatura: string
}

export interface ContratoSalvo {
  contratante: DadosParte
  termos: TermosContrato
  /** Documento final (marcação simples), já com os valores no lugar dos tokens. */
  texto: string
  geradoEm: number
  /** O documento como a IA entregou — é contra ele que se acham os ajustes para ensinar. */
  original?: string
  /** Assinatura das alterações já ensinadas (ou dispensadas), para não perguntar de novo. */
  ensinado?: string
}

export type ContratosStore = Record<string, ContratoSalvo>

export const PARTE_VAZIA: DadosParte = { razaoSocial: '', cnpj: '', representante: '', cpf: '', endereco: '', telefone: '', email: '' }
export const AGENCIA_VAZIA: DadosAgencia = { ...PARTE_VAZIA, cidade: 'Atibaia/SP' }

// ── Números por extenso ──────────────────────────────────────────────────────

const UNIDADES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez',
  'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove']
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']

function ate999(n: number): string {
  if (n === 100) return 'cem'
  const c = Math.floor(n / 100), r = n % 100
  const partes: string[] = []
  if (c) partes.push(CENTENAS[c])
  if (r) {
    if (r < 20) partes.push(UNIDADES[r])
    else {
      const d = Math.floor(r / 10), u = r % 10
      partes.push(u ? `${DEZENAS[d]} e ${UNIDADES[u]}` : DEZENAS[d])
    }
  }
  return partes.join(' e ')
}

/** Inteiro por extenso, até 999.999.999. Gênero feminino troca um/dois por uma/duas (e as centenas). */
export function inteiroPorExtenso(n: number, genero: 'm' | 'f' = 'm'): string {
  n = Math.max(0, Math.floor(n))
  if (n === 0) return 'zero'
  const grupos: { valor: number; texto: string }[] = []
  const milhoes = Math.floor(n / 1_000_000), milhares = Math.floor((n % 1_000_000) / 1000), resto = n % 1000
  if (milhoes) grupos.push({ valor: milhoes * 1_000_000, texto: milhoes === 1 ? 'um milhão' : `${ate999(milhoes)} milhões` })
  if (milhares) grupos.push({ valor: milhares * 1000, texto: milhares === 1 ? 'mil' : `${ate999(milhares)} mil` })
  if (resto) grupos.push({ valor: resto, texto: ate999(resto) })
  let out = grupos[0].texto
  for (let i = 1; i < grupos.length; i++) {
    const g = grupos[i]
    // "dois mil e quinhentos", mas "dois mil trezentos e quarenta".
    const usaE = i === grupos.length - 1 && (g.valor < 100 || g.valor % 100 === 0)
    out += (usaE ? ' e ' : ' ') + g.texto
  }
  if (genero === 'f') {
    out = out.replace(/\bum\b(?! milhão)/g, 'uma').replace(/\bdois\b(?! milhões)/g, 'duas').replace(/entos\b(?! mil)/g, 'entas')
  }
  return out
}

/** "R$ 2.500,00" */
export function formatarReais(v: number): string {
  return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/** "dois mil e quinhentos reais", "um real e cinquenta centavos". */
export function reaisPorExtenso(v: number): string {
  const centavosTotais = Math.round(Math.max(0, v) * 100)
  const inteiro = Math.floor(centavosTotais / 100), centavos = centavosTotais % 100
  const partes: string[] = []
  if (inteiro) {
    const moeda = inteiro === 1 ? 'real' : (inteiro % 1_000_000 === 0 ? 'de reais' : 'reais')
    partes.push(`${inteiroPorExtenso(inteiro)} ${moeda}`)
  }
  if (centavos) partes.push(`${inteiroPorExtenso(centavos)} ${centavos === 1 ? 'centavo' : 'centavos'}`)
  return partes.length ? partes.join(' e ') : 'zero real'
}

/** "R$ 2.500,00 (dois mil e quinhentos reais)" */
export function valorComExtenso(v: number): string {
  return `${formatarReais(v)} (${reaisPorExtenso(v)})`
}

/** "4 (quatro)", "2 (duas)" */
export function quantidadeComExtenso(n: number, genero: 'm' | 'f' = 'm'): string {
  return `${n} (${inteiroPorExtenso(n, genero)})`
}

// ── Datas ────────────────────────────────────────────────────────────────────

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

function lerData(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

/** Mesmo dia N meses depois; dia que não existe no mês vira o último dia (31/01 + 1 → 28/02). */
function somarMeses(d: Date, meses: number, dia = d.getDate()): Date {
  const alvo = new Date(d.getFullYear(), d.getMonth() + meses, 1)
  const ultimo = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate()
  return new Date(alvo.getFullYear(), alvo.getMonth(), Math.min(dia, ultimo))
}

export function dataPorExtenso(d: Date): string {
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`
}

export function dataCurta(d: Date): string {
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** Último dia de vigência: início + prazo − 1 dia (01/01 por 12 meses → 31/12). */
export function dataTermino(inicio: string, prazoMeses: number): Date | null {
  const d = lerData(inicio)
  if (!d || prazoMeses < 1) return null
  const fim = somarMeses(d, prazoMeses)
  return new Date(fim.getFullYear(), fim.getMonth(), fim.getDate() - 1)
}

export interface Parcela { numero: number; valor: number; vencimento: Date }

/**
 * Uma parcela por mês de vigência. A primeira vence no dia de vencimento do mês
 * de início — ou do mês seguinte, se esse dia já passou quando o contrato começa.
 */
export function cronogramaDeParcelas(t: Pick<TermosContrato, 'mensalidade' | 'prazoMeses' | 'inicio' | 'diaVencimento'>): Parcela[] {
  const ini = lerData(t.inicio)
  if (!ini || t.prazoMeses < 1) return []
  const dia = Math.min(31, Math.max(1, Math.round(t.diaVencimento)))
  let primeira = somarMeses(new Date(ini.getFullYear(), ini.getMonth(), 1), 0, dia)
  if (primeira < ini) primeira = somarMeses(new Date(ini.getFullYear(), ini.getMonth(), 1), 1, dia)
  const out: Parcela[] = []
  for (let i = 0; i < t.prazoMeses; i++) {
    out.push({ numero: i + 1, valor: t.mensalidade, vencimento: somarMeses(new Date(primeira.getFullYear(), primeira.getMonth(), 1), i, dia) })
  }
  return out
}

export function totaisDoContrato(t: TermosContrato): { honorarios: number; landing: number; total: number } {
  const honorarios = Math.round(t.mensalidade * t.prazoMeses * 100) / 100
  const landing = t.landing ? t.valorLanding : 0
  return { honorarios, landing, total: Math.round((honorarios + landing) * 100) / 100 }
}

// ── Tokens ───────────────────────────────────────────────────────────────────

/** Os únicos tokens que a IA pode escrever. O servidor manda a mesma lista no pedido. */
export const TOKENS_CONTRATO = [
  'CONTRATANTE', 'MENSALIDADE', 'PRAZO_MESES', 'TOTAL_HONORARIOS', 'VALOR_LANDING', 'VALOR_TOTAL',
  'DIA_VENCIMENTO', 'DATA_INICIO', 'DATA_TERMINO', 'CRONOGRAMA', 'QTD_VIDEOS', 'QTD_POSTS', 'QTD_CAPTACOES',
] as const
export type TokenContrato = (typeof TOKENS_CONTRATO)[number]

export function valoresDosTokens(contratante: DadosParte, t: TermosContrato): Record<TokenContrato, string> {
  const { honorarios, landing, total } = totaisDoContrato(t)
  const fim = dataTermino(t.inicio, t.prazoMeses)
  const ini = lerData(t.inicio)
  const parcelas = cronogramaDeParcelas(t)
  const linhas = parcelas.map(p => `${p.numero}ª parcela: ${formatarReais(p.valor)}, com vencimento em ${dataCurta(p.vencimento)};`)
  if (t.landing && landing > 0) {
    linhas.push(`Landing page: ${valorComExtenso(landing)}${t.pagamentoLanding.trim() ? `, ${t.pagamentoLanding.trim().replace(/[.;]+$/, '')}` : ''};`)
  }
  linhas.push(`Valor total do contrato: ${valorComExtenso(total)}.`)
  return {
    CONTRATANTE: contratante.razaoSocial.trim(),
    MENSALIDADE: valorComExtenso(t.mensalidade),
    PRAZO_MESES: quantidadeComExtenso(t.prazoMeses),
    TOTAL_HONORARIOS: valorComExtenso(honorarios),
    VALOR_LANDING: valorComExtenso(landing),
    VALOR_TOTAL: valorComExtenso(total),
    DIA_VENCIMENTO: quantidadeComExtenso(t.diaVencimento),
    DATA_INICIO: ini ? dataPorExtenso(ini) : '',
    DATA_TERMINO: fim ? dataPorExtenso(fim) : '',
    CRONOGRAMA: linhas.join('\n'),
    QTD_VIDEOS: quantidadeComExtenso(t.videos),
    QTD_POSTS: quantidadeComExtenso(t.posts),
    QTD_CAPTACOES: quantidadeComExtenso(t.captacoes, 'f'),
  }
}

/**
 * Troca `{{TOKEN}}` pelos valores. Devolve também os tokens que a IA inventou
 * (fora da lista) — eles ficam no texto, visíveis, para alguém corrigir à mão
 * em vez de sumirem calados.
 */
export function substituirTokens(texto: string, valores: Record<string, string>): { texto: string; desconhecidos: string[] } {
  const desconhecidos = new Set<string>()
  const out = texto.replace(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g, (inteiro, nome: string) => {
    if (nome in valores) return valores[nome]
    desconhecidos.add(nome)
    return inteiro
  })
  return { texto: out, desconhecidos: [...desconhecidos] }
}

// ── Documento ────────────────────────────────────────────────────────────────

function qualificacao(p: DadosParte, rotuloRazao: string, rotuloRepresentante: string): string[] {
  const linhas = [`${rotuloRazao}: ${p.razaoSocial.trim()}`]
  if (p.cnpj.trim()) linhas.push(`CNPJ: ${p.cnpj.trim()}`)
  linhas.push(`${rotuloRepresentante}: ${p.representante.trim()}`)
  if (p.cpf.trim()) linhas.push(`CPF: ${p.cpf.trim()}`)
  linhas.push(`Endereço: ${p.endereco.trim()}`)
  if (p.telefone.trim()) linhas.push(`Telefone/WhatsApp: ${p.telefone.trim()}`)
  if (p.email.trim()) linhas.push(`E-mail: ${p.email.trim()}`)
  return linhas
}

function assinatura(p: DadosParte, rotuloRepresentante: string): string[] {
  const id = [p.razaoSocial.trim(), p.cnpj.trim() && `CNPJ: ${p.cnpj.trim()}`].filter(Boolean).join(' · ')
  const rep = [`${rotuloRepresentante}: ${p.representante.trim()}`, p.cpf.trim() && `CPF: ${p.cpf.trim()}`].filter(Boolean).join(' · ')
  return ['Assinatura: ____________________________________________', id, rep]
}

export const TITULO_CONTRATO = 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE MARKETING DIGITAL'

/** Documento inteiro em marcação simples: `# ` título, `## ` seção, `### ` subseção, resto parágrafo. */
export function montarDocumento(agencia: DadosAgencia, contratante: DadosParte, termos: TermosContrato, clausulas: string): string {
  const assin = lerData(termos.dataAssinatura)
  return [
    `# ${TITULO_CONTRATO}`,
    '## CONTRATANTE',
    ...qualificacao(contratante, 'Razão Social', 'Representante'),
    '## CONTRATADO',
    ...qualificacao(agencia, 'Razão Social', 'Representante Legal'),
    'As partes acima qualificadas têm entre si justo e contratado o seguinte:',
    clausulas.trim(),
    `${agencia.cidade.trim() || 'Atibaia/SP'}, ${assin ? dataPorExtenso(assin) : '____ de ______________ de ______'}.`,
    '## CONTRATANTE',
    ...assinatura(contratante, 'Representante'),
    '## CONTRATADO',
    ...assinatura(agencia, 'Representante Legal'),
  ].join('\n\n')
}

export type BlocoDoc = { tipo: 'titulo' | 'secao' | 'subsecao' | 'paragrafo'; texto: string }

function ehCaixaAlta(t: string): boolean {
  return t.length <= 160 && t === t.toLocaleUpperCase('pt-BR') && /[A-ZÀ-Ý]/.test(t)
}

export function lerDocumento(texto: string): BlocoDoc[] {
  const out: BlocoDoc[] = []
  for (const bruta of texto.replace(/\r/g, '').split('\n')) {
    const linha = bruta.trim()
    if (!linha) continue
    if (linha.startsWith('### ')) out.push({ tipo: 'subsecao', texto: linha.slice(4).trim() })
    else if (linha.startsWith('## ')) out.push({ tipo: 'secao', texto: linha.slice(3).trim() })
    else if (linha.startsWith('# ')) out.push({ tipo: 'titulo', texto: linha.slice(2).trim() })
    else {
      // Texto colado de fora vem sem "## ": reconhece o título e as cláusulas pela forma.
      const limpa = linha.replace(/\*\*/g, '').trim()
      if (out.length === 0 && /^CONTRATO\b/.test(limpa) && ehCaixaAlta(limpa)) out.push({ tipo: 'titulo', texto: limpa })
      else if (/^CL[ÁA]USULA\b/i.test(limpa) && limpa.length <= 160) out.push({ tipo: 'secao', texto: limpa })
      else if (/^(CONTRATANTE|CONTRATAD[OA])\s*:?$/.test(limpa)) out.push({ tipo: 'secao', texto: limpa.replace(/:$/, '') })
      else out.push({ tipo: 'paragrafo', texto: limpa })
    }
  }
  return out
}

/** O que falta preencher antes de gerar. Vazio = pode gerar. */
export function pendenciasDoContrato(agencia: DadosAgencia, contratante: DadosParte, t: TermosContrato): string[] {
  const falta: string[] = []
  if (!contratante.razaoSocial.trim()) falta.push('razão social do cliente')
  if (!contratante.representante.trim()) falta.push('representante do cliente')
  if (!contratante.endereco.trim()) falta.push('endereço do cliente')
  if (!contratante.cnpj.trim() && !contratante.cpf.trim()) falta.push('CNPJ ou CPF do cliente')
  if (!agencia.razaoSocial.trim() || !agencia.representante.trim() || !agencia.endereco.trim()) falta.push('dados da agência')
  if (!(t.mensalidade > 0)) falta.push('mensalidade')
  if (!(t.prazoMeses >= 1)) falta.push('prazo em meses')
  if (!lerData(t.inicio)) falta.push('data de início')
  if (!(t.diaVencimento >= 1 && t.diaVencimento <= 31)) falta.push('dia de vencimento')
  if (t.landing && !(t.valorLanding > 0)) falta.push('valor da landing page')
  return falta
}
