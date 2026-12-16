import { describe, expect, it } from 'vitest'
import { comDataDaFinalidade, soPostagem } from '../finalidade'
import { computeResumo } from '../resumo'
import { getUserPerms, canViewArtesJulio, canViewProducaoDesigners } from '../roles'
import type { ContentItem, ItemState } from '../../types'

const card = (i: number): ContentItem => ({ i, c: 'X', dt: new Date(2026, 11, 1, 12), tp: 'Reel', n: 'x', s: 0, custom: true })
const st = (p: Partial<ItemState>): ItemState => ({ status: 0, title: 'x', link: '', caption: '', notes: '', ...p })

describe('Apenas entrega', () => {
  it('a data do card é a de entrega — e muda junto com ela', () => {
    const e = new Date(2026, 11, 20, 12).getTime()
    expect(comDataDaFinalidade(card(1), st({ apenasEntrega: true, deliveryDate: e })).dt.getTime()).toBe(e)
    const it1 = card(2)
    expect(comDataDaFinalidade(it1, st({ deliveryDate: e }))).toBe(it1)
    expect(comDataDaFinalidade(it1, undefined)).toBe(it1)
  })

  it('não entra nas telas de postagem; card antigo, sem finalidade, entra', () => {
    expect(soPostagem([card(1), card(2), card(3)], { 1: st({ apenasEntrega: true }), 2: st({}) }).map(i => i.i)).toEqual([2, 3])
  })

  it('entregue não conta como publicado no mês', () => {
    const r = computeResumo({
      items: [card(1), card(2)], states: { 1: st({ status: 7, apenasEntrega: true }), 2: st({ status: 7 }) },
      now: new Date(2026, 11, 16), onboarding: { active: 0, late: 0, completedThisMonth: 0 },
      donoDe: () => undefined as never, clientNames: ['X'], recordings: [],
    })
    expect(r.kpis.publishedMonth).toBe(1)
  })
})

describe('Artes Julio (28)', () => {
  const ve = (u: string, aba: number) => !getUserPerms(u).hiddenTabs.includes(aba)
  it('Arthur vê as Artes Julio, e só elas: o Fechamento segue de sócio', () => {
    expect(ve('arthur', 28)).toBe(true)
    expect(canViewArtesJulio('arthur')).toBe(true)
    expect(ve('arthur', 29)).toBe(false)
    expect(canViewProducaoDesigners('arthur')).toBe(false)
  })
  it('os outros cargos não veem', () => {
    for (const u of ['robson', 'kaique', 'jhones', 'julio']) expect(ve(u, 28) || canViewArtesJulio(u), u).toBe(false)
  })
})
