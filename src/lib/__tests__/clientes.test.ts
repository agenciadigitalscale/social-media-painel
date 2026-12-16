import { describe, it, expect } from 'vitest'
import { nomeCliente, resolverCliente, clientesNaCarteira, conferirClientes, todosOsClientes, voltarParaCarteira } from '../clientes'
import { buildRoster } from '../clientRoster'
import type { ContentItem } from '../../types'
import type { CarteiraStore } from '../planejamentoMes'

let seq = 0
const card = (c: string, mes: number, dia = 10): ContentItem =>
  ({ i: ++seq, c, dt: new Date(2026, mes, dia, 12), tp: 'Reel', n: 'x', s: 0, custom: true })

// O caso real: saiu em maio, seguiu com conteúdo em set/out, voltou com outro nome.
const carteira: CarteiraStore = {
  Compostela: { tipo: 'mensal', saida: '2026-05' },
  Aventur: { tipo: 'mensal' },
  'Cerise Flores': { tipo: 'mensal', entrada: '2026-10' },
}
const ids = ['Compostela', 'Aventur', 'Cerise Flores', 'Compostela Grill']
const items = [card('Compostela', 8), card('Compostela', 9), card('Compostela', 9), card('Aventur', 9), card('Fazendinha', 9), card('LuzioPan', 3)]

describe('cadastro oficial de clientes', () => {
  it('o nome mostrado vem do cadastro; o id nunca muda', () => {
    const c2: CarteiraStore = { Compostela: { tipo: 'mensal', nome: 'Compostela Grill' } }
    expect(nomeCliente('Compostela', c2)).toBe('Compostela Grill')
    expect(nomeCliente('Aventur', c2)).toBe('Aventur')
  })

  it('id, nome de exibição ou apelido levam ao MESMO id', () => {
    const c2: CarteiraStore = { Compostela: { tipo: 'mensal', nome: 'Compostela Grill', apelidos: ['Compostela Restaurante'] } }
    const so = ['Compostela', 'Aventur']
    expect(resolverCliente('compostela', so, c2)).toBe('Compostela')
    expect(resolverCliente('COMPOSTELA GRILL ', so, c2)).toBe('Compostela')
    expect(resolverCliente('Compostela Restaurante', so, c2)).toBe('Compostela')
    expect(resolverCliente('Outro', so, c2)).toBeUndefined()
  })

  it('conferência aponta órfão, conteúdo fora da carteira e duplicado — sem corrigir', () => {
    const r = conferirClientes({ items, states: {}, ids, arquivados: ['LuzioPan'], carteira })
    expect(r.orfaos).toEqual([{ nome: 'Fazendinha', cards: 1 }])
    expect(r.foraDaCarteira).toEqual([{ id: 'Compostela', nome: 'Compostela', meses: ['2026-09', '2026-10'], cards: 3 }])
    expect(r.duplicados).toContainEqual({ a: 'Compostela', b: 'Compostela Grill', motivo: 'nomes parecidos' })
  })

  it('arquivado de propósito não é órfão', () => {
    const r = conferirClientes({ items, states: {}, ids, arquivados: ['LuzioPan'], carteira })
    expect(r.orfaos.map(o => o.nome)).not.toContain('LuzioPan')
  })

  it('voltar para a carteira tira só a saída — nome, tipo e entrada ficam', () => {
    const c: CarteiraStore = { X: { tipo: 'freelancer', nome: 'Xis', entrada: '2026-03', saida: '2026-08' } }
    expect(voltarParaCarteira(c, 'X').X).toEqual({ tipo: 'freelancer', nome: 'Xis', entrada: '2026-03' })
    expect(voltarParaCarteira(c, 'Y')).toBe(c)
  })
})

describe('carteira ativa e "Todos os clientes"', () => {
  const cli = (name: string) => ({ name, postsPerMonth: 4, reelsPerMonth: 4 })

  it('filtro: quem já saiu fica fora; quem sai ou entra depois continua', () => {
    const c: CarteiraStore = {
      Saiu: { tipo: 'mensal', saida: '2026-12' }, SaiDepois: { tipo: 'mensal', saida: '2027-01' },
      Entra: { tipo: 'mensal', entrada: '2027-01' },
    }
    expect(clientesNaCarteira(['Saiu', 'SaiDepois', 'Entra', 'Sempre'].map(cli), c, '2026-12').map(x => x.name)).toEqual(['SaiDepois', 'Entra', 'Sempre'])
  })

  it('lista todos, sem repetir, com classificação e situação', () => {
    const r = todosOsClientes({
      base: [cli('Aventur'), cli("Frango d'Água")], extras: [cli('Avulso'), cli('Compostela')],
      foraDoPainel: ['Frango d’Água', 'Excluído Antigo'], reativados: [],
      carteira: { Avulso: { tipo: 'freelancer' }, Compostela: { tipo: 'mensal', saida: '2026-05', nome: 'Compostela Grill' } },
      hoje: new Date(2026, 11, 16),
    })
    const de = (id: string) => r.filter(x => x.id === id)
    expect(de('Aventur')).toEqual([{ id: 'Aventur', nome: 'Aventur', tipo: 'mensal', ativo: true }])
    expect(de('Avulso')[0]).toMatchObject({ tipo: 'freelancer', ativo: true })
    expect(de("Frango d'Água")[0].ativo).toBe(false)
    expect(de('Frango d’Água')).toEqual([])
    expect(de('Compostela')[0]).toMatchObject({ nome: 'Compostela Grill', ativo: false, saida: '2026-05' })
    expect(de('Excluído Antigo')[0].ativo).toBe(false)
    expect(de('LuzioPan')[0].ativo).toBe(false) // arquivado no código
    expect(de('teste')).toEqual([])
    expect(r.findIndex(x => !x.ativo)).toBe(r.filter(x => x.ativo).length)
  })

  it('reativar vence o arquivado e o excluído antigo', () => {
    const r = todosOsClientes({ base: [], extras: [cli('LuzioPan')], foraDoPainel: ['Velho'], reativados: ['LuzioPan', 'Velho'], carteira: {}, hoje: new Date(2026, 11, 16) })
    expect(r.find(x => x.id === 'LuzioPan')!.ativo).toBe(true)
    expect(r.find(x => x.id === 'Velho')!.ativo).toBe(true)
    expect(buildRoster([], [cli('LuzioPan')], [], ['LuzioPan']).map(x => x.name)).toEqual(['LuzioPan'])
    expect(buildRoster([], [cli('LuzioPan')], []).map(x => x.name)).toEqual([])
  })
})
