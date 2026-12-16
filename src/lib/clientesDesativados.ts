/**
 * Clientes desativados (2026-11-26): o cliente e TUDO dele saem do painel —
 * cards em todas as telas, listas de cliente, filtros, alertas — e voltam com
 * "Ativar". Nada é apagado.
 *
 * Não é o `sm_hidden_clients`: aquela lista só soma na sincronização (o ramo do
 * applyRemoteSync faz união), então tirar um nome dela não pega — o próximo
 * aparelho a sincronizar devolve o nome. Aqui cada cliente guarda a ÚLTIMA ação
 * com o horário, e a mais recente vence, nos dois sentidos.
 */
import { clientKey, inactiveClientKeys } from './clientRoster'
import { loadHiddenClients, syncToCloud } from './storage'

export const DESATIVADOS_KEY = 'sm_clientes_desativados'
export const EVENTO_DESATIVADOS = 'ds:clientesDesativados'

export interface Desativacao {
  desativado: boolean
  /** Quando a última ação (desativar ou ativar) foi feita, em ms. */
  em: number
  por?: string
}
export type DesativadosStore = Record<string, Desativacao>

export function carregarDesativados(): DesativadosStore {
  try {
    const v = JSON.parse(localStorage.getItem(DESATIVADOS_KEY) ?? '{}')
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch { return {} }
}

export function salvarDesativados(store: DesativadosStore): void {
  try { localStorage.setItem(DESATIVADOS_KEY, JSON.stringify(store)) } catch { /* sem espaço */ }
  syncToCloud(DESATIVADOS_KEY, store)
}

/** Une dois registros: por cliente, vale a ação mais recente. */
export function mesclarDesativados(a: DesativadosStore, b: DesativadosStore): DesativadosStore {
  const out: DesativadosStore = { ...a }
  for (const [id, d] of Object.entries(b)) {
    if (!d || typeof d.em !== 'number') continue
    if (!out[id] || d.em >= out[id].em) out[id] = d
  }
  return out
}

export function nomesDesativados(store: DesativadosStore): string[] {
  return Object.entries(store).filter(([, d]) => d?.desativado).map(([id]) => id)
}

/** Reativados à mão: vencem a lista de arquivados e os ocultos antigos (lib/clientRoster). */
export function nomesReativados(store: DesativadosStore): string[] {
  return Object.entries(store).filter(([, d]) => d && d.desativado === false).map(([id]) => id)
}

/** Este nome é de um cliente desativado (ou arquivado)? Os cards dele não aparecem em tela nenhuma. */
export function clienteForaDoPainel(nome: string): boolean {
  const d = carregarDesativados()
  return inactiveClientKeys([...loadHiddenClients(), ...nomesDesativados(d)], nomesReativados(d)).has(clientKey(nome))
}

export function marcarDesativado(store: DesativadosStore, ids: readonly string[], desativado: boolean, por: string | undefined, agora: number): DesativadosStore {
  const out = { ...store }
  for (const id of ids) out[id] = { desativado, em: agora, ...(por ? { por } : {}) }
  return out
}
