import { syncToCloud } from './storage'
import { AGENCIA_KEY, AGENCIA_VAZIA, CONTRATOS_KEY, type ContratoSalvo, type ContratosStore, type DadosAgencia } from './contrato'

// ── Persistência (só sócio: as duas chaves são escondidas dos outros cargos no servidor) ──

export function carregarAgencia(): DadosAgencia {
  try {
    const raw = JSON.parse(localStorage.getItem(AGENCIA_KEY) ?? 'null') as Partial<DadosAgencia> | null
    return { ...AGENCIA_VAZIA, ...(raw && typeof raw === 'object' ? raw : {}) }
  } catch { return { ...AGENCIA_VAZIA } }
}

export function salvarAgencia(a: DadosAgencia): void {
  try { localStorage.setItem(AGENCIA_KEY, JSON.stringify(a)) } catch { /* sem armazenamento */ }
  syncToCloud(AGENCIA_KEY, a)
}

export function carregarContratos(): ContratosStore {
  try {
    const raw = JSON.parse(localStorage.getItem(CONTRATOS_KEY) ?? '{}') as unknown
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as ContratosStore : {}
  } catch { return {} }
}

export function salvarContrato(cliente: string, c: ContratoSalvo): ContratosStore {
  const store = { ...carregarContratos(), [cliente]: c }
  try { localStorage.setItem(CONTRATOS_KEY, JSON.stringify(store)) } catch { /* sem armazenamento */ }
  syncToCloud(CONTRATOS_KEY, store)
  return store
}

export function excluirContrato(cliente: string): ContratosStore {
  const store = { ...carregarContratos() }
  delete store[cliente]
  try { localStorage.setItem(CONTRATOS_KEY, JSON.stringify(store)) } catch { /* sem armazenamento */ }
  syncToCloud(CONTRATOS_KEY, store)
  return store
}
