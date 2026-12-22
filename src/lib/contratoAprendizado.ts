/**
 * A IA aprendendo com os ajustes da agência (2026-12-22).
 *
 * A IA não guarda memória entre pedidos. O "aprender" é este arquivo: quando o
 * sócio edita cláusulas de um contrato gerado, o painel acha o que mudou, tira
 * os dados do cliente e guarda como APRENDIZADO em `sm_contrato_licoes`. Todo
 * contrato novo leva a lista para a IA, que segue esses ajustes acima do modelo.
 *
 * Nada de cliente entra num aprendizado: valores voltam a ser tokens
 * (`{{MENSALIDADE}}`), nome/CNPJ/CPF/endereço viram marcadores genéricos, e
 * qualquer CPF, CNPJ, e-mail ou telefone que sobrar é apagado por padrão.
 */
import { syncToCloud } from './storage'
import { lerDocumento, type DadosParte, type TokenContrato } from './contrato'

export const LICOES_KEY = 'sm_contrato_licoes'

export interface LicaoContrato {
  id: string
  /** Título da cláusula ("CLÁUSULA DÉCIMA – DA MULTA") ou "Regra" para as escritas à mão. */
  titulo: string
  texto: string
  criadoEm: number
}

export interface AlteracaoClausula {
  titulo: string
  antes: string
  /** Vazio = a cláusula foi apagada do contrato. */
  depois: string
}

const ehClausula = (t: string) => /^CL[ÁA]USULA\b/i.test(t)
const normalizar = (t: string) => t.replace(/\s+/g, ' ').trim()
/** Chave estável do título: "CLÁUSULA DÉCIMA – DA MULTA" e "Cláusula décima - da multa" são a mesma. */
const chaveTitulo = (t: string) => normalizar(t).toLocaleUpperCase('pt-BR').replace(/[–—-]/g, '-')

/** Cláusulas do documento, na ordem: título → corpo (parágrafos unidos por linha em branco). */
export function clausulasDoDocumento(doc: string): { titulo: string; corpo: string }[] {
  const out: { titulo: string; corpo: string[] }[] = []
  let atual: { titulo: string; corpo: string[] } | null = null
  for (const b of lerDocumento(doc)) {
    if (b.tipo === 'secao' || b.tipo === 'subsecao' || b.tipo === 'titulo') {
      atual = ehClausula(b.texto) ? { titulo: b.texto, corpo: [] } : null
      if (atual) out.push(atual)
      continue
    }
    atual?.corpo.push(b.texto)
  }
  return out.map(c => ({ titulo: c.titulo, corpo: c.corpo.join('\n\n') }))
}

/** O que o sócio mudou em relação ao texto que a IA entregou: cláusulas editadas, novas e apagadas. */
export function clausulasAlteradas(original: string, atual: string): AlteracaoClausula[] {
  const antes = new Map(clausulasDoDocumento(original).map(c => [chaveTitulo(c.titulo), c]))
  const depois = clausulasDoDocumento(atual)
  const out: AlteracaoClausula[] = []
  const vistos = new Set<string>()
  for (const c of depois) {
    const k = chaveTitulo(c.titulo)
    vistos.add(k)
    const velha = antes.get(k)
    if (!velha) out.push({ titulo: c.titulo, antes: '', depois: c.corpo })
    else if (normalizar(velha.corpo) !== normalizar(c.corpo)) out.push({ titulo: c.titulo, antes: velha.corpo, depois: c.corpo })
  }
  for (const [k, c] of antes) if (!vistos.has(k)) out.push({ titulo: c.titulo, antes: c.corpo, depois: '' })
  return out
}

const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Tira o cliente do texto: valores calculados voltam a ser o token de onde
 * vieram, dados das partes viram marcadores, e o que sobrar com cara de
 * documento/contato é apagado.
 */
export function semDadosDoCliente(
  texto: string,
  valores: Partial<Record<TokenContrato, string>>,
  partes: { contratante: DadosParte; agencia: DadosParte },
): string {
  const trocas: [string, string][] = []
  const repetidos = new Set<string>()
  const vistos = new Set<string>()
  for (const v of Object.values(valores)) { const t = (v ?? '').trim(); if (vistos.has(t)) repetidos.add(t); vistos.add(t) }
  for (const [token, valor] of Object.entries(valores)) {
    // O cronograma tem várias linhas e é sempre gerado: não vale aprender o dele.
    // Valor igual em dois tokens (4 vídeos e 4 posts) não diz qual é: fica como está.
    if (token === 'CRONOGRAMA' || !valor || valor.trim().length < 3 || repetidos.has(valor.trim())) continue
    trocas.push([valor.trim(), `{{${token}}}`])
  }
  const dadosDe = (p: DadosParte, quem: string) => {
    if (p.cnpj.trim()) trocas.push([p.cnpj.trim(), `[CNPJ da ${quem}]`])
    if (p.cpf.trim()) trocas.push([p.cpf.trim(), `[CPF do representante da ${quem}]`])
    if (p.endereco.trim().length >= 5) trocas.push([p.endereco.trim(), `[endereço da ${quem}]`])
    if (p.representante.trim().length >= 3) trocas.push([p.representante.trim(), `[representante da ${quem}]`])
    if (p.telefone.trim().length >= 5) trocas.push([p.telefone.trim(), `[telefone da ${quem}]`])
    if (p.email.trim()) trocas.push([p.email.trim(), `[e-mail da ${quem}]`])
  }
  dadosDe(partes.contratante, 'CONTRATANTE')
  dadosDe(partes.agencia, 'agência')
  if (partes.contratante.razaoSocial.trim().length >= 3) trocas.push([partes.contratante.razaoSocial.trim(), '{{CONTRATANTE}}'])
  // Mais longo primeiro: "R$ 2.500,00 (dois mil…)" antes de um pedaço dele.
  trocas.sort((a, b) => b[0].length - a[0].length)
  let out = texto
  for (const [de, para] of trocas) out = out.replace(new RegExp(escapar(de), 'gi'), para)
  return out
    .replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, '[CNPJ]')
    .replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[CPF]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]')
    .replace(/(\+55\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[telefone]')
}

/** Texto do aprendizado a partir de uma alteração (já sem dado de cliente). */
export function textoDaLicao(a: AlteracaoClausula): string {
  if (!a.depois.trim()) return `Não incluir a cláusula "${a.titulo}" (a agência a retirou do contrato).`
  if (!a.antes.trim()) return `Incluir esta cláusula (a agência a acrescentou):\n\n${a.depois.trim()}`
  return `Redação que a agência quer para esta cláusula:\n\n${a.depois.trim()}`
}

// ── Persistência (só sócio, como os contratos) ───────────────────────────────

export const EVENTO_LICOES = 'ds:contratoLicoes'

export function carregarLicoes(): LicaoContrato[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LICOES_KEY) ?? '[]') as unknown
    return Array.isArray(raw)
      ? raw.filter((l): l is LicaoContrato => !!l && typeof l === 'object' && typeof (l as LicaoContrato).texto === 'string')
      : []
  } catch { return [] }
}

export function salvarLicoes(licoes: LicaoContrato[]): LicaoContrato[] {
  try { localStorage.setItem(LICOES_KEY, JSON.stringify(licoes)) } catch { /* sem armazenamento */ }
  syncToCloud(LICOES_KEY, licoes)
  window.dispatchEvent(new Event(EVENTO_LICOES))
  return licoes
}

/** Acrescenta aprendizados; um novo sobre a MESMA cláusula substitui o antigo (vale o ajuste mais recente). */
export function adicionarLicoes(atuais: LicaoContrato[], novas: Omit<LicaoContrato, 'id' | 'criadoEm'>[], agora = Date.now()): LicaoContrato[] {
  let out = [...atuais]
  novas.forEach((n, i) => {
    const k = chaveTitulo(n.titulo)
    if (ehClausula(n.titulo)) out = out.filter(l => chaveTitulo(l.titulo) !== k)
    out.push({ ...n, id: `${agora.toString(36)}-${i}-${Math.random().toString(36).slice(2, 6)}`, criadoEm: agora })
  })
  return out
}

/** O que vai no pedido à IA. */
export function licoesParaIA(licoes: LicaoContrato[]): { titulo: string; texto: string }[] {
  return licoes.filter(l => l.texto.trim()).map(l => ({ titulo: l.titulo, texto: l.texto }))
}
