import { describe, expect, it } from 'vitest'
import { marcarDesativado, mesclarDesativados, nomesDesativados } from '../clientesDesativados'
import { buildRoster, inactiveClientKeys, clientKey } from '../clientRoster'

describe('clientes desativados', () => {
  it('desativar e ativar de novo', () => {
    const d = marcarDesativado({}, ['Genitex', 'Pesq'], true, 'pradox', 100)
    expect(nomesDesativados(d).sort()).toEqual(['Genitex', 'Pesq'])
    const a = marcarDesativado(d, ['Pesq'], false, 'pradox', 200)
    expect(nomesDesativados(a)).toEqual(['Genitex'])
  })

  it('reativar num aparelho não volta a desativar quando o outro sincroniza (a ação mais nova vence)', () => {
    const antigo = marcarDesativado({}, ['Genitex'], true, 'a', 100)
    const novo = marcarDesativado(antigo, ['Genitex'], false, 'b', 200)
    expect(nomesDesativados(mesclarDesativados(novo, antigo))).toEqual([])
    expect(nomesDesativados(mesclarDesativados(antigo, novo))).toEqual([])
  })

  it('desativado some da lista de clientes, com qualquer grafia', () => {
    const roster = buildRoster([{ name: "Frango d'Água", postsPerMonth: 8, reelsPerMonth: 8 }, { name: 'Aventur', postsPerMonth: 6, reelsPerMonth: 6 }], [], ['frango d’água'])
    expect(roster.map(c => c.name)).toEqual(['Aventur'])
    expect(inactiveClientKeys(['PESQ']).has(clientKey('Pesq'))).toBe(true)
  })
})
