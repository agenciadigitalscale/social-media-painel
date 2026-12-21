import { describe, expect, it } from 'vitest'
import { MODELO_CLAUSULAS, SISTEMA_CONTRATO, pedidoDoContrato } from '../contratoModelo'
import { lerProjeto } from '../../contrato'
import { TOKENS_CONTRATO } from '../../../../src/lib/contrato'

describe('modelo do contrato', () => {
  it('só usa tokens permitidos e não tem mais colchetes do PDF', () => {
    const usados = [...MODELO_CLAUSULAS.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)].map(m => m[1])
    for (const t of usados) expect(TOKENS_CONTRATO).toContain(t)
    expect(MODELO_CLAUSULAS).not.toMatch(/\[[A-ZÀ-Ú ]{3,}\]/)
    expect(MODELO_CLAUSULAS.match(/^## CLÁUSULA/gm)).toHaveLength(35)
  })
  it('não carrega dado pessoal da agência', () => {
    expect(MODELO_CLAUSULAS + SISTEMA_CONTRATO).not.toMatch(/\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|@/)
  })
})

describe('pedido à IA', () => {
  it('lerProjeto limpa e recusa o incompleto', () => {
    expect(lerProjeto({ cliente: '', prazoMeses: 12 })).toBeNull()
    expect(lerProjeto({ cliente: 'X', prazoMeses: 0 })).toBeNull()
    const p = lerProjeto({ cliente: 'Padaria', prazoMeses: '6', videos: -3, trafego: 'sim', cpf: '000.000.000-00' })!
    expect(p.videos).toBe(0)
    expect(p.trafego).toBe(false)
    expect(JSON.stringify(p)).not.toContain('000.000.000-00')
  })
  it('descreve o escopo e leva os detalhes', () => {
    const p = lerProjeto({ cliente: 'Padaria', prazoMeses: 6, videos: 8, landing: true, detalhes: 'Cobertura do aniversário em maio.' })!
    const pedido = pedidoDoContrato(p)
    expect(pedido).toContain('Vídeos por mês: 8')
    expect(pedido).toContain('Landing page: sim')
    expect(pedido).toContain('Gestão de tráfego pago (Meta Ads): não')
    expect(pedido).toContain('Cobertura do aniversário em maio.')
  })
})
