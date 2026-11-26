/**
 * Clientes desativados no painel (`sm_clientes_desativados`, ver
 * src/lib/clientesDesativados.ts), lidos pelo servidor. Usado pelo drive-scan
 * para não varrer a pasta de quem foi desativado.
 */

/** Mesma comparação do painel (clientKey): sem maiúscula, espaço extra ou apóstrofo curvo. */
export function chaveCliente(nome: string): string {
  return nome.normalize('NFC').replace(/[‘’´`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()
}

export function desativadosDoValor(valor: string | null | undefined): Set<string> {
  try {
    const v = JSON.parse(valor ?? '{}') as Record<string, { desativado?: boolean }>
    if (!v || typeof v !== 'object' || Array.isArray(v)) return new Set()
    return new Set(Object.entries(v).filter(([, d]) => d?.desativado === true).map(([id]) => chaveCliente(id)))
  } catch { return new Set() }
}

/** Falha para "nenhum desativado": um erro aqui não pode parar a varredura de todos. */
export async function clientesDesativados(db: D1Database): Promise<Set<string>> {
  try {
    const r = await db.prepare(`SELECT value FROM app_data WHERE key = 'sm_clientes_desativados'`).first<{ value: string }>()
    return desativadosDoValor(r?.value)
  } catch { return new Set() }
}
